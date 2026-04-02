import { useState, useEffect, useCallback } from 'react'
import { BoardPanel } from './components/Board/BoardPanel'
import { GameControls } from './components/Board/GameControls'
import { ThoughtModal } from './components/ThoughtModal/ThoughtModal'
import { MoveLog } from './components/MoveLog/MoveLog'
import { ApiKeySetup } from './components/ApiKeySetup'
import { useChessGame } from './hooks/useChessGame'
import { useStockfish } from './hooks/useStockfish'

const API_KEY_STORAGE = 'socratic-chess-api-key'

function App() {
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem(API_KEY_STORAGE) ?? ''
  })
  const [showApiKeySetup, setShowApiKeySetup] = useState<boolean>(false)
  const [isAiMovePending, setIsAiMovePending] = useState(false)

  const {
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
    currentTurn,
  } = useChessGame()

  const { status: sfStatus, getMove } = useStockfish()

  // Show API key setup if no key set
  const needsApiKey = !apiKey

  const handleSaveApiKey = useCallback((key: string) => {
    localStorage.setItem(API_KEY_STORAGE, key)
    setApiKey(key)
    setShowApiKeySetup(false)
  }, [])

  const handleThoughtSubmit = useCallback(
    (thought: string | null, coaching: string | null) => {
      submitThought(thought, coaching)
    },
    [submitThought]
  )

  // Trigger AI move after thought modal closes (pendingMove becomes null and it's black's turn)
  useEffect(() => {
    if (pendingMove !== null) return
    if (session.isComplete) return
    if (currentTurn !== 'b') return

    setIsAiMovePending(true)

    const timer = setTimeout(async () => {
      const move = await getMove(fen)
      if (move) {
        applyAiMove(move)
      }
      setIsAiMovePending(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [pendingMove, currentTurn, session.isComplete, fen, getMove, applyAiMove])

  const isThinking = sfStatus === 'thinking' || isAiMovePending
  const isInteractive =
    !pendingMove &&
    !isThinking &&
    !session.isComplete &&
    currentTurn === 'w'

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#312e2b' }}
    >
      {/* Header */}
      <header
        className="flex-shrink-0 px-6 py-3 flex items-center gap-3"
        style={{ backgroundColor: '#272422', borderBottom: '1px solid #1a1816' }}
      >
        <div
          className="w-8 h-8 rounded flex items-center justify-center text-lg font-bold"
          style={{ backgroundColor: '#769656', color: 'white' }}
        >
          ♟
        </div>
        <div>
          <h1 className="text-lg font-bold leading-none" style={{ color: '#e8e0d8' }}>
            SocraticChess
          </h1>
          <p className="text-xs" style={{ color: '#6a6460' }}>
            Think before you move
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {sfStatus === 'loading' && (
            <span className="text-xs" style={{ color: '#6a6460' }}>
              Loading engine...
            </span>
          )}
          {sfStatus === 'error' && (
            <span className="text-xs" style={{ color: '#e85c5c' }}>
              Engine error
            </span>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-start justify-center p-4 md:p-6 gap-6">
        {/* Left column: board + controls */}
        <div className="flex flex-col gap-4" style={{ width: 'min(100vw - 2rem, 560px)' }}>
          <BoardPanel
            fen={fen}
            orientation={boardOrientation}
            lastMove={lastMove}
            isInteractive={isInteractive}
            onPieceDrop={onPieceDrop}
          />
          <GameControls
            gameStatus={gameStatus}
            currentTurn={currentTurn}
            isAiThinking={isThinking}
            onNewGame={newGame}
            onFlipBoard={flipBoard}
            onOpenSettings={() => setShowApiKeySetup(true)}
          />
        </div>

        {/* Right column: move log */}
        <div
          className="hidden md:flex flex-col"
          style={{ width: '300px', height: 'min(100vw - 2rem, 560px)' }}
        >
          <MoveLog session={session} />
        </div>
      </main>

      {/* Mobile move log */}
      <div
        className="md:hidden mx-4 mb-4 rounded-xl overflow-hidden"
        style={{
          maxHeight: '300px',
          backgroundColor: '#1e1c1a',
          border: '1px solid #3a3634',
        }}
      >
        <MoveLog session={session} />
      </div>

      {/* Modals */}
      {(needsApiKey || showApiKeySetup) && (
        <ApiKeySetup
          currentKey={apiKey}
          onSave={handleSaveApiKey}
          onClose={showApiKeySetup && !needsApiKey ? () => setShowApiKeySetup(false) : undefined}
          isRequired={needsApiKey}
        />
      )}

      {pendingMove && !needsApiKey && (
        <ThoughtModal
          pendingMove={pendingMove}
          apiKey={apiKey}
          onSubmit={handleThoughtSubmit}
        />
      )}
    </div>
  )
}

export default App
