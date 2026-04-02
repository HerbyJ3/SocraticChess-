import { useEffect, useRef, useState, useCallback } from 'react'
import type { PendingMove } from '../../types/chess'
import { streamCoaching } from '../../services/claude'

interface ThoughtModalProps {
  pendingMove: PendingMove
  apiKey: string
  onSubmit: (thought: string | null, coaching: string | null) => void
}

type ModalPhase = 'input' | 'loading' | 'coaching' | 'error'

export function ThoughtModal({ pendingMove, apiKey, onSubmit }: ThoughtModalProps) {
  const { moveRecord } = pendingMove
  const [thought, setThought] = useState('')
  const [phase, setPhase] = useState<ModalPhase>('input')
  const [coachingText, setCoachingText] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const coachingRef = useRef<HTMLDivElement>(null)
  const fullCoachingRef = useRef<string>('')

  // Auto-focus textarea on open
  useEffect(() => {
    const timer = setTimeout(() => {
      textareaRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Scroll coaching into view as it streams
  useEffect(() => {
    if (phase === 'coaching' || phase === 'loading') {
      coachingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [coachingText, phase])

  const requestCoaching = useCallback(
    (submittedThought: string | null) => {
      setPhase('loading')
      setCoachingText('')
      fullCoachingRef.current = ''

      streamCoaching(
        moveRecord.fenBefore,
        moveRecord.san,
        submittedThought,
        apiKey,
        (delta) => {
          fullCoachingRef.current += delta
          setCoachingText((prev) => prev + delta)
          setPhase('coaching')
        },
        (_fullText) => {
          setPhase('coaching')
        },
        (err) => {
          setErrorMsg(err)
          setPhase('error')
        }
      )
    },
    [moveRecord.fenBefore, moveRecord.san, apiKey]
  )

  const handleSubmitThought = useCallback(() => {
    const trimmed = thought.trim()
    requestCoaching(trimmed.length > 0 ? trimmed : null)
  }, [thought, requestCoaching])

  const handleSkip = useCallback(() => {
    requestCoaching(null)
  }, [requestCoaching])

  const handleContinue = useCallback(() => {
    const t = thought.trim() || null
    const c = fullCoachingRef.current || null
    onSubmit(t, c)
  }, [thought, onSubmit])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        if (phase === 'input') handleSubmitThought()
      }
    },
    [phase, handleSubmitThought]
  )

  const pieceColor = moveRecord.color === 'w' ? 'White' : 'Black'
  const isGameEnd =
    moveRecord.san.includes('#') ||
    moveRecord.san === '--'

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
    >
      <div
        className="modal-card w-full max-w-lg rounded-xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#1e1c1a', border: '1px solid #3a3634' }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 flex items-center gap-3"
          style={{ backgroundColor: '#272422', borderBottom: '1px solid #3a3634' }}
        >
          <div
            className="w-8 h-8 rounded flex items-center justify-center text-sm font-bold"
            style={{
              backgroundColor: moveRecord.color === 'w' ? '#f0d9b5' : '#b58863',
              color: moveRecord.color === 'w' ? '#1a1a1a' : '#f0f0f0',
            }}
          >
            {pieceColor[0]}
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#8a8480' }}>
              {pieceColor} played
            </div>
            <div className="text-xl font-bold" style={{ color: '#e8e0d8', fontFamily: 'monospace' }}>
              {moveRecord.san}
              {moveRecord.san.includes('+') && !moveRecord.san.includes('#') && (
                <span className="ml-1 text-sm" style={{ color: '#f6a623' }}>Check!</span>
              )}
              {moveRecord.san.includes('#') && (
                <span className="ml-1 text-sm" style={{ color: '#e85c5c' }}>Checkmate!</span>
              )}
            </div>
          </div>
          <div className="ml-auto text-xs" style={{ color: '#5a5450' }}>
            Move {moveRecord.moveNumber}
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {/* Input phase */}
          {phase === 'input' && (
            <>
              <label className="block text-sm font-medium mb-2" style={{ color: '#b0a898' }}>
                What was your thinking behind this move?
              </label>
              <textarea
                ref={textareaRef}
                value={thought}
                onChange={(e) => setThought(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. I wanted to control the center and develop my pieces quickly..."
                rows={4}
                className="w-full rounded-lg px-4 py-3 text-sm resize-none outline-none transition-colors"
                style={{
                  backgroundColor: '#2a2826',
                  border: '1px solid #3a3634',
                  color: '#e8e0d8',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#769656'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#3a3634'
                }}
              />
              <p className="mt-1 text-xs" style={{ color: '#5a5450' }}>
                ⌘/Ctrl + Enter to submit
              </p>
            </>
          )}

          {/* Loading phase */}
          {phase === 'loading' && (
            <div className="flex items-center gap-3 py-4">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full animate-bounce"
                    style={{
                      backgroundColor: '#769656',
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                ))}
              </div>
              <span className="text-sm" style={{ color: '#8a8480' }}>
                Coach is thinking...
              </span>
            </div>
          )}

          {/* Coaching phase */}
          {(phase === 'coaching' || phase === 'loading') && coachingText && (
            <div ref={coachingRef} className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                  style={{ backgroundColor: '#769656', color: 'white' }}
                >
                  C
                </div>
                <span className="text-xs font-medium uppercase tracking-wider" style={{ color: '#769656' }}>
                  Coach
                </span>
              </div>
              <div
                className="rounded-lg px-4 py-3 text-sm leading-relaxed"
                style={{
                  backgroundColor: '#1a2a1a',
                  border: '1px solid #2a4a2a',
                  color: '#c8d8c0',
                }}
              >
                <span className={phase === 'loading' ? 'typing-cursor' : ''}>
                  {coachingText}
                </span>
              </div>

              {/* Show user's thought if they entered one */}
              {thought.trim() && (
                <div className="mt-3 text-xs italic" style={{ color: '#6a6460' }}>
                  Your thought: "{thought.trim()}"
                </div>
              )}
            </div>
          )}

          {/* Error phase */}
          {phase === 'error' && (
            <div
              className="rounded-lg px-4 py-3 text-sm"
              style={{ backgroundColor: '#2a1a1a', border: '1px solid #4a2a2a', color: '#e85c5c' }}
            >
              <p className="font-medium mb-1">Coaching unavailable</p>
              <p style={{ color: '#b07070' }}>{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 flex gap-3 justify-end"
          style={{ borderTop: '1px solid #3a3634', backgroundColor: '#272422' }}
        >
          {phase === 'input' && (
            <>
              <button
                onClick={handleSkip}
                className="px-4 py-2 rounded-lg text-sm transition-colors"
                style={{ color: '#8a8480', border: '1px solid #3a3634', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#2a2826'
                  e.currentTarget.style.color = '#b0a898'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#8a8480'
                }}
              >
                Skip reflection
              </button>
              <button
                onClick={handleSubmitThought}
                className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ backgroundColor: '#769656', color: 'white' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5a7a40')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#769656')}
              >
                Get coaching
              </button>
            </>
          )}

          {(phase === 'coaching' || phase === 'error') && (
            <button
              onClick={handleContinue}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ backgroundColor: '#769656', color: 'white' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#5a7a40')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#769656')}
            >
              {isGameEnd ? 'View result' : 'Continue game'}
            </button>
          )}

          {phase === 'loading' && (
            <button
              disabled
              className="px-5 py-2 rounded-lg text-sm font-medium opacity-50 cursor-not-allowed"
              style={{ backgroundColor: '#769656', color: 'white' }}
            >
              Loading...
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
