import { BaseLlm, type LlmRequest, type LlmResponse } from '@google/adk';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

/** Free models without mandatory reasoning. OpenRouter tries the next one on an error. */
const MODELS = [
  'nvidia/nemotron-3.5-lightning:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-super-vl:free',
];

// Replies are a few sentences long; this only stops a runaway one.
const MAX_TOKENS = 1000;

interface Chunk {
  choices?: { delta?: { content?: string | null } }[];
  error?: { message?: string };
}

const reply = (text: string, partial: boolean): LlmResponse => ({
  content: { role: 'model', parts: [{ text }] },
  partial,
});

/** Lets ADK agents run on OpenRouter. Text only: tools are not passed on. */
export class OpenRouterLlm extends BaseLlm {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    super({ model: MODELS[0] });
    this.apiKey = apiKey;
  }

  async *generateContentAsync(
    { contents, config }: LlmRequest,
    _stream?: boolean,
    signal?: AbortSignal,
  ): AsyncGenerator<LlmResponse, void> {
    const messages = contents.map(({ role, parts }) => ({
      role: role === 'model' ? 'assistant' : 'user',
      content: (parts ?? []).map((part) => part.text ?? '').join(''),
    }));
    // ADK always builds the instruction as a string.
    if (typeof config?.systemInstruction === 'string') {
      messages.unshift({ role: 'system', content: config.systemInstruction });
    }

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        models: MODELS,
        messages,
        stream: true,
        max_tokens: MAX_TOKENS,
        reasoning: { enabled: false },
      }),
      signal,
    });
    if (!response.ok || !response.body) {
      throw new Error(`OpenRouter answered with status ${response.status}.`);
    }

    let text = '';
    let buffer = '';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        // Other lines are blank or keep-alive comments.
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;
        const chunk = JSON.parse(data) as Chunk;
        if (chunk.error) {
          throw new Error(`OpenRouter failed: ${chunk.error.message}`);
        }
        const delta = chunk.choices?.[0]?.delta?.content;
        if (!delta) continue;
        text += delta;
        yield reply(delta, true);
      }
    }
    if (!text) throw new Error('OpenRouter sent an empty reply.');
    yield reply(text, false);
  }

  connect(): Promise<never> {
    return Promise.reject(new Error('Live connections are not supported.'));
  }
}
