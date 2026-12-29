export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

// Contract: POST { messages } and receive a plain-text, streamed reply.
const CHAT_ENDPOINT = '/api/chat';

/** The route rejects longer messages, so the inputs stop here too. */
export const MAX_MESSAGE_LENGTH = 2000;

const BUSY_MESSAGE =
  'Bloop is getting a lot of questions right now. Please try again in a moment.';
const DEFAULT_MESSAGE =
  'Something went wrong. Please try again, or reach Uneeb through the contact section.';

/** Turns a failed request into a sentence that is safe to show a visitor. */
export function describeError(error: unknown): string {
  const code = error instanceof Error ? error.message : '';
  return code === '429' || code === '503' ? BUSY_MESSAGE : DEFAULT_MESSAGE;
}

/** Streams Bloop's reply. `onText` receives the whole reply so far. */
export async function askBloop(
  messages: ChatTurn[],
  signal: AbortSignal,
  onText: (reply: string) => void,
): Promise<string> {
  const response = await fetch(CHAT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Bloop's own earlier replies can be over the limit as well.
    body: JSON.stringify({
      messages: messages.map(({ role, content }) => ({
        role,
        content: content.slice(0, MAX_MESSAGE_LENGTH),
      })),
    }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error(String(response.status));

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let reply = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return reply;
    reply += decoder.decode(value, { stream: true });
    onText(reply);
  }
}
