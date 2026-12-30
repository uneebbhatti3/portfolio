import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import type { LlmRequest } from '@google/adk';
import { OpenRouterLlm } from './openrouter-llm.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const request: LlmRequest = {
  contents: [
    { role: 'user', parts: [{ text: 'Hi' }] },
    { role: 'model', parts: [{ text: 'Hello' }] },
    { role: 'user', parts: [{ text: 'Who?' }] },
  ],
  config: { systemInstruction: 'Rules' },
  liveConnectConfig: {},
  toolsDict: {},
};

async function collect(body: string, status = 200) {
  let sent: { messages: unknown } | undefined;
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(String(init?.body));
    // One byte per read, so lines and characters are split across reads.
    const bytes = new TextEncoder().encode(body);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    return new Response(stream, { status });
  };
  const replies: [string | undefined, boolean | undefined][] = [];
  for await (const { content, partial } of new OpenRouterLlm(
    'key',
  ).generateContentAsync(request)) {
    replies.push([content?.parts?.[0].text, partial]);
  }
  return { sent, replies };
}

const line = (content: string) =>
  `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;

test('Streams chunks, then the whole reply', async () => {
  const { sent, replies } = await collect(
    `: OPENROUTER PROCESSING\n\n${line('')}${line('Uneeb ')}${line('اردو')}data: [DONE]\n\n`,
  );
  assert.deepEqual(replies, [
    ['Uneeb ', true],
    ['اردو', true],
    ['Uneeb اردو', false],
  ]);
  assert.deepEqual(sent?.messages, [
    { role: 'system', content: 'Rules' },
    { role: 'user', content: 'Hi' },
    { role: 'assistant', content: 'Hello' },
    { role: 'user', content: 'Who?' },
  ]);
});

test('Fails on a bad status, a stream error or an empty reply', async () => {
  await assert.rejects(collect('', 429), /status 429/);
  await assert.rejects(
    collect('data: {"error":{"message":"overloaded"}}\n\n'),
    /overloaded/,
  );
  await assert.rejects(collect('data: [DONE]\n\n'), /empty/);
});
