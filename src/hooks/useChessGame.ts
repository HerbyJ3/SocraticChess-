import { useState, useRef, useCallback } from 'react'
import { Chess } from 'chess.js'
import type { MoveRecord, GameSession, GameStatus, PendingMove } from '../types/chess'

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function newSession(): GameSession {
  return {
    id: generateId(),
    startedAt: Date.now(),
    moves: [],
    isComplete: false,
    result: null,
  }
}

function getGameStatus(chess: Chess): GameStatus {
  if (chess.isCheckmate()) return 'checkmate'
  if (chess.isStalemate()) return 'stalemate'
  if (chess.isInsufficientMaterial()) return 'insufficient'
  if (chess.isThreefoldRepetition()) return 'threefold'
  if (chess.isDraw()) return 'draw'
  if (chess.inCheck()) return 'check'
  return 'playing'
}

const STORAGE_KEY = 'socratic-chess-session'

function loadSession(): GameSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GameSession
  } catch {
    return null
  }
}

function saveSession(session: GameSession): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // ignore storage errors
  }
}

export function useChessGame() {
  const chess = useRef<Chess>(new Chess())

  // Restore FEN from saved session if exists, otherwise start position
  const savedSession = loadSession()
  const initialFen = (() => {
    if (savedSession && !savedSession.isComplete && savedSession.moves.length > 0) {
      const lastMove = savedSession.moves[savedSession.moves.length - 1]
      return lastMove.fenAfter
    }
    return chess.current.fen()
  })()

  if (savedSession && !savedSession.isComplete && savedSession.moves.length > 0) {
    const lastMove = savedSession.moves[savedSession.moves.length - 1]
    try {
      chess.current.load(lastMove.fenAfter)
    } catch {
      // ignore
    }
  }

  const [fen, setFen] = useState<string>(initialFen)
  const [session, setSession] = useState<GameSession>(savedSession ?? newSession())
  const [gameStatus, setGameStatus] = useState<GameStatus>(getGameStatus(chess.current))
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null)
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null)
  const [boardOrientation, setBoardOrientation] = useState<'white' | 'black'>('white')

  const updateSession = useCallback((updater: (s: GameSession) => GameSession) => {
    setSession((prev) => {
      const next = updater(prev)
      saveSession(next)
      return next
    })
  }, [])

  /**
   * Called when the human player drops a piece.
   * Returns true if the move is legal (react-chessboard requires sync bool).
   */
  const onPieceDrop = useCallback(
    (sourceSquare: string, targetSquare: string, piece?: string): boolean => {
      if (pendingMove !== null) return false
      if (gameStatus === 'checkmate' || gameStatus === 'draw' ||
          gameStatus === 'stalemate' || gameStatus === 'insufficient' ||
          gameStatus === 'threefold') return false

      const fenBefore = chess.current.fen()

      // Detect promotion
      const promotion =
        piece?.toLowerCase().endsWith('q') &&
        (targetSquare[1] === '8' || targetSquare[1] === '1')
          ? 'q'
          : undefined

      let moveResult
      try {
        moveResult = chess.current.move({
          from: sourceSquare,
          to: targetSquare,
          promotion: promotion ?? 'q',
        })
      } catch {
        return false
      }

      if (!moveResult) return false

      const fenAfter = chess.current.fen()
      const status = getGameStatus(chess.current)
      setFen(fenAfter)
      setGameStatus(status)
      setLastMove({ from: sourceSquare, to: targetSquare })

      const moveNumber = Math.ceil(chess.current.history().length / 2)

      const record: MoveRecord = {
        id: generateId(),
        moveNumber,
        color: moveResult.color,
        san: moveResult.san,
        from: sourceSquare,
        to: targetSquare,
        promotion: moveResult.promotion,
        fenBefore,
        fenAfter,
        thought: null,
        coaching: null,
        timestamp: Date.now(),
      }

      // Check game over immediately after move
      if (status === 'checkmate' || status === 'stalemate' ||
          status === 'insufficient' || status === 'threefold' || status === 'draw') {
        const result =
          status === 'checkmate'
            ? moveResult.color === 'w' ? 'white' : 'black'
            : 'draw'
        updateSession((s) => ({
          ...s,
          moves: [...s.moves, record],
          isComplete: true,
          result,
        }))
        // Still open thought modal for game-ending moves
        setPendingMove({ moveRecord: record })
      } else {
        // Normal move — open thought modal
        setPendingMove({ moveRecord: record })
      }

      return true
    },
    [pendingMove, gameStatus, updateSession]
  )

  /**
   * Called after the player submits/skips their thought.
   * Updates the move record with thought + coaching, then triggers AI move.
   */
  const submitThought = useCallback(
    (thought: string | null, coaching: string | null) => {
      if (!pendingMove) return

      const updatedRecord: MoveRecord = {
        ...pendingMove.moveRecord,
        thought,
        coaching,
      }

      updateSession((s) => ({
        ...s,
        moves: [...s.moves, updatedRecord],
      }))

      setPendingMove(null)
    },
    [pendingMove, updateSession]
  )

  /**
   * Apply an AI move (from Stockfish, in UCI format like "e2e4" or "e7e8q").
   */
  const applyAiMove = useCallback(
    (uciMove: string) => {
      const from = uciMove.slice(0, 2)
      const to = uciMove.slice(2, 4)
      const promotion = uciMove.length === 5 ? uciMove[4] : undefined

      const fenBefore = chess.current.fen()

      let moveResult
      try {
        moveResult = chess.current.move({ from, to, promotion })
      } catch {
        return
      }

      if (!moveResult) return

      const fenAfter = chess.current.fen()
      const status = getGameStatus(chess.current)
      setFen(fenAfter)
      setGameStatus(status)
      setLastMove({ from, to })

      const moveNumber = Math.ceil(chess.current.history().length / 2)

      const record: MoveRecord = {
        id: generateId(),
        moveNumber,
        color: moveResult.color,
        san: moveResult.san,
        from,
        to,
        promotion: moveResult.promotion,
        fenBefore,
        fenAfter,
        thought: null,
        coaching: null,
        timestamp: Date.now(),
      }

      const result =
        status === 'checkmate'
          ? moveResult.color === 'w' ? 'white' : 'black'
          : status === 'stalemate' || status === 'insufficient' ||
            status === 'threefold' || status === 'draw'
          ? 'draw'
          : null

      updateSession((s) => ({
        ...s,
        moves: [...s.moves, record],
        isComplete: result !== null,
        result,
      }))
    },
    [updateSession]
  )

  const newGame = useCallback(() => {
    chess.current = new Chess()
    const s = newSession()
    setFen(chess.current.fen())
    setGameStatus('playing')
    setPendingMove(null)
    setLastMove(null)
    setSession(s)
    saveSession(s)
  }, [])

  const flipBoard = useCallback(() => {
    setBoardOrientation((prev) => (prev === 'white' ? 'black' : 'white'))
  }, [])

  return {
    fen,
    session,
    gameStatus,
    pendingMove,
    lastMove,
    boardOrientation,
    onPieceDrop,
    submitThought,
    applyAiMove,
    newGame,
    flipBoard,
    currentTurn: chess.current.turn(),
  }
}
