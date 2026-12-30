import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isRateLimited, MAX_REQUESTS, WINDOW_MS } from './rate-limit.ts';

test('Limits one visitor without affecting others, then resets', () => {
  const start = Date.now();
  for (let i = 0; i < MAX_REQUESTS; i++) {
    assert.equal(isRateLimited('a', start), false);
  }
  assert.equal(isRateLimited('a', start), true);
  assert.equal(isRateLimited('b', start), false);
  assert.equal(isRateLimited('a', start + WINDOW_MS), false);
});
