export interface MoveRecord {
  id: string
  moveNumber: number        // full move number (1, 2, 3…)
  color: 'w' | 'b'
  san: string               // Standard Algebraic Notation e.g. "e4", "Nf3"
  from: string
  to: string
  promotion?: string
  fenBefore: string         // board position BEFORE this move
  fenAfter: string          // board position AFTER this move
  thought: string | null    // player's reflection text, null if skipped
  coaching: string | null   // Claude's Socratic coaching response
  timestamp: number
}

export interface PendingMove {
  moveRecord: MoveRecord
}

export interface GameSession {
  id: string
  startedAt: number
  moves: MoveRecord[]
  isComplete: boolean
  result: 'white' | 'black' | 'draw' | null
}

export type GameStatus =
  | 'playing'
  | 'check'
  | 'checkmate'
  | 'draw'
  | 'stalemate'
  | 'threefold'
  | 'insufficient'

export type BoardOrientation = 'white' | 'black'
