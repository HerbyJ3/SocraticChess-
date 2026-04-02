import { useState, useRef, useEffect } from 'react'

interface ApiKeySetupProps {
  currentKey: string
  onSave: (key: string) => void
  onClose?: () => void
  isRequired?: boolean
}

export function ApiKeySetup({ currentKey, onSave, onClose, isRequired = false }: ApiKeySetupProps) {
  const [key, setKey] = useState(currentKey)
  const [showKey, setShowKey] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100)
  }, [])

  const handleSave = () => {
    const trimmed = key.trim()
    if (trimmed.length === 0) return
    onSave(trimmed)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape' && !isRequired && onClose) onClose()
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
    >
      <div
        className="modal-card w-full max-w-md rounded-xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#1e1c1a', border: '1px solid #3a3634' }}
      >
        {/* Header */}
        <div
          className="px-6 py-4"
          style={{ backgroundColor: '#272422', borderBottom: '1px solid #3a3634' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
              style={{ backgroundColor: '#769656' }}
            >
              🔑
            </div>
            <div>
              <h2 className="font-semibold" style={{ color: '#e8e0d8' }}>
                Anthropic API Key
              </h2>
              <p className="text-xs" style={{ color: '#8a8480' }}>
                Required for Socratic coaching
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-sm leading-relaxed" style={{ color: '#9a9088' }}>
            SocraticChess uses Claude to analyze your move reasoning and provide personalized coaching.
            Your API key is stored locally in your browser and never sent to any server other than Anthropic.
          </p>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#b0a898' }}>
              API Key
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="sk-ant-..."
                className="w-full rounded-lg px-4 py-3 text-sm pr-12 outline-none transition-colors font-mono"
                style={{
                  backgroundColor: '#2a2826',
                  border: '1px solid #3a3634',
                  color: '#e8e0d8',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#769656')}
                onBlur={(e) => (e.currentTarget.style.borderColor = '#3a3634')}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
                style={{ color: '#6a6460' }}
              >
                {showKey ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <div
            className="rounded-lg px-4 py-3 text-xs"
            style={{ backgroundColor: '#1a2a1a', border: '1px solid #2a3a2a', color: '#8a9880' }}
          >
            <p className="font-medium mb-1" style={{ color: '#769656' }}>How to get an API key</p>
            <p>
              Visit <span style={{ color: '#9aaa8a' }}>console.anthropic.com</span> → API Keys → Create Key.
              You'll need an Anthropic account and some API credits.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 flex gap-3 justify-end"
          style={{ borderTop: '1px solid #3a3634', backgroundColor: '#272422' }}
        >
          {!isRequired && onClose && (
            <button
              onClick={onClose}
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
              Cancel
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={key.trim().length === 0}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#769656', color: 'white' }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#5a7a40'
            }}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#769656')}
          >
            Save & Start Playing
          </button>
        </div>
      </div>
    </div>
  )
}
