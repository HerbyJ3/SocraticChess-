import { Chessboard } from 'react-chessboard'
import type { BoardOrientation } from '../../types/chess'

type PieceDropHandlerArgs = {
  piece: { pieceType: string }
  sourceSquare: string
  targetSquare: string | null
}

interface BoardPanelProps {
  fen: string
  orientation: BoardOrientation
  lastMove: { from: string; to: string } | null
  isInteractive: boolean
  onPieceDrop: (sourceSquare: string, targetSquare: string, piece?: string) => boolean
}

export function BoardPanel({
  fen,
  orientation,
  lastMove,
  isInteractive,
  onPieceDrop,
}: BoardPanelProps) {
  const squareStyles: Record<string, React.CSSProperties> = {}

  if (lastMove) {
    squareStyles[lastMove.from] = { backgroundColor: 'rgba(255, 255, 0, 0.35)' }
    squareStyles[lastMove.to] = { backgroundColor: 'rgba(255, 255, 0, 0.45)' }
  }

  const handlePieceDrop = ({ sourceSquare, targetSquare, piece }: PieceDropHandlerArgs): boolean => {
    if (!targetSquare) return false
    return onPieceDrop(sourceSquare, targetSquare, piece.pieceType)
  }

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        opacity: isInteractive ? 1 : 0.85,
        pointerEvents: isInteractive ? 'auto' : 'none',
        transition: 'opacity 0.2s',
      }}
    >
      <Chessboard
        options={{
          position: fen,
          boardOrientation: orientation,
          squareStyles,
          animationDurationInMs: 200,
          boardStyle: { borderRadius: '4px' },
          darkSquareStyle: { backgroundColor: '#769656' },
          lightSquareStyle: { backgroundColor: '#eeeed2' },
          dropSquareStyle: { boxShadow: 'inset 0 0 1px 4px rgba(118, 150, 86, 0.9)' },
          allowDragging: isInteractive,
          onPieceDrop: handlePieceDrop,
        }}
      />
    </div>
  )
}
