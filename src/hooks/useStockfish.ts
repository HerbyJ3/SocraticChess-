import { useState, useEffect, useCallback, useRef } from 'react'
import { initStockfish, getBestMove } from '../services/stockfish'

type StockfishStatus = 'idle' | 'loading' | 'ready' | 'thinking' | 'error'

export function useStockfish() {
  const [status, setStatus] = useState<StockfishStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    setStatus('loading')
    initStockfish()
      .then(() => setStatus('ready'))
      .catch((err) => {
        setError(err.message)
        setStatus('error')
      })
  }, [])

  const getMove = useCallback(
    async (fen: string, skillLevel = 10): Promise<string | null> => {
      if (status !== 'ready') return null

      setStatus('thinking')
      try {
        const move = await getBestMove(fen, skillLevel, 1500)
        setStatus('ready')
        return move
      } catch (err) {
        setStatus('error')
        setError(err instanceof Error ? err.message : 'Stockfish error')
        return null
      }
    },
    [status]
  )

  return { status, error, getMove }
}
