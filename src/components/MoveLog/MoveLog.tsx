import { useEffect, useRef } from 'react'
import type { GameSession } from '../../types/chess'
import { MoveEntry } from './MoveEntry'

interface MoveLogProps {
  session: GameSession
}

export function MoveLog({ session }: MoveLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new moves
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session.moves.length])

  return (
    <div
      className="rounded-xl flex flex-col"
      style={{
        backgroundColor: '#1e1c1a',
        border: '1px solid #3a3634',
        height: '100%',
        minHeight: 0,
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #3a3634' }}
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#8a8480' }}>
          Move History
        </h2>
        <p className="text-xs mt-0.5" style={{ color: '#5a5450' }}>
          Click any move to see your reflection &amp; coaching
        </p>
      </div>

      {/* Move list */}
      <div className="flex-1 overflow-y-auto move-log-scroll px-3 py-3 space-y-1">
        {session.moves.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <div className="text-4xl mb-3">♟</div>
            <p className="text-sm" style={{ color: '#5a5450' }}>
              Make your first move to begin
            </p>
            <p className="text-xs mt-1" style={{ color: '#3a3430' }}>
              After each move, you'll be prompted<br />to share your thinking
            </p>
          </div>
        ) : (
          session.moves.map((move, index) => (
            <MoveEntry
              key={move.id}
              move={move}
              isLatest={index === session.moves.length - 1}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Session summary if game over */}
      {session.isComplete && (
        <div
          className="px-4 py-3 flex-shrink-0 text-center"
          style={{ borderTop: '1px solid #3a3634' }}
        >
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
            style={{
              backgroundColor:
                session.result === 'white'
                  ? 'rgba(240,217,181,0.15)'
                  : session.result === 'black'
                  ? 'rgba(181,136,99,0.15)'
                  : 'rgba(100,100,100,0.15)',
              color:
                session.result === 'white'
                  ? '#f0d9b5'
                  : session.result === 'black'
                  ? '#b58863'
                  : '#9a9088',
            }}
          >
            {session.result === 'white'
              ? '★ White wins'
              : session.result === 'black'
              ? '★ Black wins'
              : '½ Draw'}
          </div>
          <p className="text-xs mt-1" style={{ color: '#5a5450' }}>
            {session.moves.filter((m) => m.color === 'w' && m.thought).length} reflections recorded
          </p>
        </div>
      )}
    </div>
  )
}
