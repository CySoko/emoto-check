import { expect, test } from 'vitest';
import { createRateLimiter, clientKey } from '@/lib/rateLimit';

test('allows 20 per hour per visitor, blocks the 21st', () => {
  const now = 0;
  const rl = createRateLimiter({ limit: 20, windowMs: 3_600_000, now: () => now });
  for (let i = 0; i < 20; i++) expect(rl.check('a').ok).toBe(true);
  const blocked = rl.check('a');
  expect(blocked.ok).toBe(false);
  expect(blocked.retryAfterSec).toBeGreaterThan(0);
  expect(rl.check('b').ok).toBe(true); // other visitors unaffected
});

test('sliding window: a slot frees up an hour after the oldest check', () => {
  let now = 0;
  const rl = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now });
  rl.check('a'); now = 500; rl.check('a');
  expect(rl.check('a').ok).toBe(false);
  now = 1001;
  expect(rl.check('a').ok).toBe(true);
});

test('blocked attempts do not extend the wait', () => {
  let now = 0;
  const rl = createRateLimiter({ limit: 1, windowMs: 1000, now: () => now });
  rl.check('a');
  now = 900; rl.check('a'); rl.check('a');
  now = 1001;
  expect(rl.check('a').ok).toBe(true);
});

test('clientKey uses the first x-forwarded-for address, then x-real-ip', () => {
  expect(clientKey(new Headers({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' }))).toBe('1.2.3.4');
  expect(clientKey(new Headers({ 'x-real-ip': '5.6.7.8' }))).toBe('5.6.7.8');
  expect(clientKey(new Headers())).toBe('unknown');
});
