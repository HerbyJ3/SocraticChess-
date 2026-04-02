import { useState } from 'react'
import type { MoveRecord } from '../../types/chess'

interface MoveEntryProps {
  move: MoveRecord
  isLatest: boolean
}

export function MoveEntry({ move, isLatest }: MoveEntryProps) {
  const [expanded, setExpanded] = useState(false)
  const hasThought = move.thought && move.thought.length > 0
  const hasCoaching = move.coaching && move.coaching.length > 0
  const isHuman = move.color === 'w' // white = human

  return (
    <div
      className="rounded-lg overflow-hidden transition-all"
      style={{
        border: isLatest ? '1px solid #4a5a3a' : '1px solid transparent',
        backgroundColor: isLatest ? '#1e2a1a' : 'transparent',
      }}
    >
      {/* Move row */}
      <div
        className="flex items-center gap-2 px-3 py-2"
        style={{
          backgroundColor: move.color === 'w' ? 'rgba(240,217,181,0.05)' : 'rgba(181,136,99,0.05)',
        }}
      >
        {/* Move number badge (only for white moves) */}
        {move.color === 'w' && (
          <span className="text-xs w-6 text-right flex-shrink-0" style={{ color: '#5a5450' }}>
            {move.moveNumber}.
          </span>
        )}
        {move.color === 'b' && <span className="w-6 flex-shrink-0" />}

        {/* Color indicator */}
        <div
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: move.color === 'w' ? '#f0d9b5' : '#b58863' }}
        />

        {/* SAN notation */}
        <span
          className="font-mono text-sm font-semibold flex-1"
          style={{ color: '#e8e0d8' }}
        >
          {move.san}
        </span>

        {/* Player label */}
        <span className="text-xs flex-shrink-0" style={{ color: '#5a5450' }}>
          {isHuman ? 'You' : 'AI'}
        </span>

        {/* Expand button if has content */}
        {isHuman && (hasThought || hasCoaching) && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs flex-shrink-0 rounded px-1.5 py-0.5 transition-colors"
            style={{
              color: '#769656',
              border: '1px solid #3a4a2a',
              backgroundColor: expanded ? '#1a2a1a' : 'transparent',
            }}
          >
            {expanded ? '▲' : '▼'}
          </button>
        )}
      </div>

      {/* Expanded content */}
      {expanded && isHuman && (
        <div
          className="px-4 py-3 space-y-3"
          style={{ borderTop: '1px solid #2a2826' }}
        >
          {/* Thought */}
          {hasThought ? (
            <div>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: '#5a5450' }}>
                Your reasoning
              </div>
              <p className="text-sm italic leading-relaxed" style={{ color: '#9a9088' }}>
                "{move.thought}"
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs italic" style={{ color: '#5a5450' }}>
                No reasoning shared for this move.
              </p>
            </div>
          )}

          {/* Coaching */}
          {hasCoaching && (
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <div
                  className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
                  style={{ backgroundColor: '#769656', color: 'white' }}
                >
                  C
                </div>
                <span className="text-xs uppercase tracking-wider" style={{ color: '#769656' }}>
                  Coach
                </span>
              </div>
              <p
                className="text-sm leading-relaxed rounded-md px-3 py-2"
                style={{
                  backgroundColor: '#1a2a1a',
                  border: '1px solid #2a4a2a',
                  color: '#c8d8c0',
                }}
              >
                {move.coaching}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
