import type { GameStatus } from '../../types/chess'

interface GameControlsProps {
  gameStatus: GameStatus
  currentTurn: 'w' | 'b'
  isAiThinking: boolean
  onNewGame: () => void
  onFlipBoard: () => void
  onOpenSettings: () => void
}

const STATUS_LABELS: Record<GameStatus, string> = {
  playing: '',
  check: 'Check!',
  checkmate: 'Checkmate',
  draw: 'Draw',
  stalemate: 'Stalemate',
  threefold: 'Threefold Repetition',
  insufficient: 'Insufficient Material',
}

export function GameControls({
  gameStatus,
  currentTurn,
  isAiThinking,
  onNewGame,
  onFlipBoard,
  onOpenSettings,
}: GameControlsProps) {
  const isGameOver = ['checkmate', 'draw', 'stalemate', 'threefold', 'insufficient'].includes(gameStatus)

  const turnLabel = isGameOver
    ? STATUS_LABELS[gameStatus]
    : isAiThinking
    ? 'AI is thinking...'
    : gameStatus === 'check'
    ? `${currentTurn === 'w' ? 'White' : 'Black'} is in check!`
    : `${currentTurn === 'w' ? 'White' : 'Black'} to move`

  const turnColor = isGameOver
    ? gameStatus === 'checkmate' ? '#e85c5c' : '#f6a623'
    : gameStatus === 'check'
    ? '#f6a623'
    : '#9aaa8a'

  return (
    <div className="flex flex-col gap-3">
      {/* Status bar */}
      <div
        className="rounded-lg px-4 py-3 flex items-center gap-3"
        style={{ backgroundColor: '#272422', border: '1px solid #3a3634' }}
      >
        {!isGameOver && (
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: currentTurn === 'w' ? '#f0d9b5' : '#b58863' }}
          />
        )}
        <span className="text-sm font-medium" style={{ color: turnColor }}>
          {isAiThinking ? (
            <span className="flex items-center gap-2">
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="inline-block w-1.5 h-1.5 rounded-full animate-bounce"
                    style={{ backgroundColor: '#769656', animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
              AI is thinking...
            </span>
          ) : (
            turnLabel
          )}
        </span>
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={onNewGame}
          className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ backgroundColor: '#769656', color: 'white' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5a7a40')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#769656')}
        >
          New Game
        </button>

        <button
          onClick={onFlipBoard}
          className="px-3 py-2 rounded-lg text-sm transition-colors"
          style={{
            backgroundColor: '#2a2826',
            border: '1px solid #3a3634',
            color: '#8a8480',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#353230'
            e.currentTarget.style.color = '#b0a898'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2826'
            e.currentTarget.style.color = '#8a8480'
          }}
          title="Flip board"
        >
          ⇅
        </button>

        <button
          onClick={onOpenSettings}
          className="px-3 py-2 rounded-lg text-sm transition-colors"
          style={{
            backgroundColor: '#2a2826',
            border: '1px solid #3a3634',
            color: '#8a8480',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#353230'
            e.currentTarget.style.color = '#b0a898'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2826'
            e.currentTarget.style.color = '#8a8480'
          }}
          title="API Key Settings"
        >
          ⚙
        </button>
      </div>
    </div>
  )
}
