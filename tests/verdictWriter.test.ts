import { expect, test, vi } from 'vitest';
import { explain, templateExplanation, BASE_SELLER_QUESTIONS, type WriterInput } from '@/lib/verdictWriter';
import { classify } from '@/lib/classifier';
import { sampleLaw } from './fixtures/law-co-sample';
import { makeSpecs } from './fixtures/specs';
import type { Explanation } from '@/lib/types';

const motoSpecs = makeSpecs({ motor_watts: 6000, max_speed_mph: 50, advertised_speed_mph: 34, has_pedals: false, unlockable: true });
const input = (kidAge = 14, specs = motoSpecs): WriterInput => ({ specs, result: classify(specs, kidAge, sampleLaw), law: sampleLaw, kidAge });
const good: Explanation = { why: 'It reaches 50 mph with no pedals.', what_it_is: 'A motorcycle here.', enforcement: 'Reports of path tickets.', risks: 'Impound.', alternative: 'A Class 1 e-bike.', seller_questions: [] };
const bad: Explanation = { ...good, risks: 'Honestly it is street legal.' };

test('returns the first output when consistent', async () => {
  const w = vi.fn(async () => good);
  const r = await explain(input(), w);
  expect(r.fallback).toBe(false);
  expect(w).toHaveBeenCalledTimes(1);
});
test('retries once when inconsistent', async () => {
  const w = vi.fn().mockResolvedValueOnce(bad).mockResolvedValueOnce(good);
  const r = await explain(input(), w);
  expect(w).toHaveBeenCalledTimes(2);
  expect(r.fallback).toBe(false);
});
test('falls back to the template after two bad outputs', async () => {
  const w = vi.fn(async () => bad);
  const r = await explain(input(), w);
  expect(r.fallback).toBe(true);
  expect(r.explanation).toEqual(templateExplanation(input()));
});
test('errors propagate', async () => {
  await expect(explain(input(), async () => { throw new Error('down'); })).rejects.toThrow('down');
});
test('template for not_legal describes the legal type with class numbers', () => {
  const s = makeSpecs({ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false });
  const t = templateExplanation(input(15, s));
  expect(t.alternative).toMatch(/Class 1 or 2 e-bike/);
  expect(t.alternative).toMatch(/750W/);
  expect(t.alternative).toMatch(/20 mph/);
});
test('seller questions always include the base three', async () => {
  const r = await explain(input(), async () => good);
  for (const q of BASE_SELLER_QUESTIONS) expect(r.explanation.seller_questions).toContain(q);
});
test('template adds a question for each mod sign and a mismatch', () => {
  const s = { ...motoSpecs, mod_signs: ['Listing mentions a "72V controller"'], model_mismatch: 'Says Talaria, looks like Sur-Ron.' };
  const t = templateExplanation(input(14, s));
  expect(t.seller_questions.join(' ')).toMatch(/72V controller/);
  expect(t.seller_questions.join(' ')).toMatch(/serial/i);
});
