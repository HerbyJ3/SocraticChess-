/**
 * Stockfish UCI wrapper using the lite single-threaded WASM build.
 * The .js and .wasm files are served from /public and loaded in a Web Worker.
 */

type MessageHandler = (msg: string) => void

let worker: Worker | null = null
let messageHandlers: MessageHandler[] = []
let ready = false
let readyPromise: Promise<void> | null = null

function createWorker(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Create an inline worker that loads the stockfish engine
    const workerCode = `
      let engine = null;

      self.onmessage = function(e) {
        const data = e.data;

        if (data === 'init') {
          importScripts('/stockfish-18-lite-single.js');

          Stockfish().then(function(sf) {
            engine = sf;

            engine.addMessageListener(function(msg) {
              self.postMessage(msg);
            });

            engine.postMessage('uci');
          }).catch(function(err) {
            self.postMessage('error:' + err.message);
          });

          return;
        }

        if (engine) {
          engine.postMessage(data);
        }
      };
    `

    const blob = new Blob([workerCode], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    worker = new Worker(url)
    URL.revokeObjectURL(url)

    const initTimeout = setTimeout(() => {
      reject(new Error('Stockfish worker init timeout'))
    }, 10000)

    worker.onmessage = (e: MessageEvent<string>) => {
      const msg = e.data as string

      if (msg.startsWith('error:')) {
        clearTimeout(initTimeout)
        reject(new Error(msg.slice(6)))
        return
      }

      if (msg === 'uciok') {
        clearTimeout(initTimeout)
        ready = true
        resolve()
      }

      for (const handler of messageHandlers) {
        handler(msg)
      }
    }

    worker.onerror = (err) => {
      clearTimeout(initTimeout)
      reject(err)
    }

    worker.postMessage('init')
  })
}

export async function initStockfish(): Promise<void> {
  if (ready) return
  if (readyPromise) return readyPromise

  readyPromise = createWorker()
  return readyPromise
}

function sendCommand(cmd: string): void {
  if (!worker) throw new Error('Stockfish worker not initialized')
  worker.postMessage(cmd)
}

/**
 * Get the best move for a given position.
 * Returns UCI move string like "e2e4" or "e7e8q" (promotion).
 */
export function getBestMove(
  fen: string,
  skillLevel: number = 10,
  movetime: number = 1500
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ready || !worker) {
      reject(new Error('Stockfish not ready'))
      return
    }

    const timeout = setTimeout(() => {
      reject(new Error('Stockfish move timeout'))
    }, 15000)

    const handler: MessageHandler = (msg: string) => {
      if (msg.startsWith('bestmove')) {
        clearTimeout(timeout)
        messageHandlers = messageHandlers.filter((h) => h !== handler)

        const parts = msg.split(' ')
        const move = parts[1]
        if (!move || move === '(none)') {
          reject(new Error('No move found'))
        } else {
          resolve(move)
        }
      }
    }

    messageHandlers.push(handler)

    sendCommand('setoption name Skill Level value ' + skillLevel)
    sendCommand('position fen ' + fen)
    sendCommand('go movetime ' + movetime)
  })
}

export function terminateStockfish(): void {
  if (worker) {
    worker.terminate()
    worker = null
    ready = false
    readyPromise = null
    messageHandlers = []
  }
}
