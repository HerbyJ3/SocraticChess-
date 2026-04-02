import Anthropic from '@anthropic-ai/sdk'

const SYSTEM_PROMPT = `You are a Socratic chess coach. Your purpose is to guide players toward deeper understanding through questions and gentle reflection — not by giving away answers.

After each move, you will receive:
- The position (in FEN notation) before the move
- The move played (in Standard Algebraic Notation)
- The player's stated reasoning (if they shared it)

Your response style:
- Be concise: 2–4 sentences maximum
- Be encouraging but honest
- If reasoning was shared: acknowledge what's correct, gently surface what might have been missed, then ask ONE Socratic follow-up question
- If no reasoning was shared: give brief positional feedback on the move and ask ONE question to spark reflection
- Focus on: candidate moves considered, opponent's threats, piece activity, pawn structure, king safety
- Never just give "the right answer" — guide the player to find it themselves`

function buildUserMessage(fen: string, san: string, thought: string | null): string {
  if (thought && thought.trim().length > 0) {
    return `Position before my move (FEN): ${fen}
I just played: ${san}
My reasoning: "${thought.trim()}"

Please respond as my Socratic chess coach.`
  } else {
    return `Position before my move (FEN): ${fen}
I just played: ${san}
I didn't share my reasoning this time.

Please give me brief feedback on this move and ask one question to spark reflection.`
  }
}

export async function streamCoaching(
  fen: string,
  san: string,
  thought: string | null,
  apiKey: string,
  onDelta: (text: string) => void,
  onDone: (fullText: string) => void,
  onError: (error: string) => void
): Promise<void> {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })

  let fullText = ''

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: buildUserMessage(fen, san, thought),
        },
      ],
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        fullText += event.delta.text
        onDelta(event.delta.text)
      }
    }

    onDone(fullText)
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      onError('Invalid API key. Please check your Anthropic API key in settings.')
    } else if (err instanceof Anthropic.RateLimitError) {
      onError('Rate limited. Please wait a moment and try again.')
    } else if (err instanceof Anthropic.APIError) {
      onError(`API error (${err.status}): ${err.message}`)
    } else {
      onError('An unexpected error occurred. Please try again.')
    }
  }
}
