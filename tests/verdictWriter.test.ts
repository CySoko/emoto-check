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
test('speed question only for power/speed mods; mismatch adds a serial question', () => {
  const s = {
    ...motoSpecs,
    mod_signs: [
      { evidence: 'Listing mentions a "72V controller"', effect: 'More power and speed.', affects_speed_or_power: true },
      { evidence: 'Listing mentions upgraded brake rotors', effect: 'Better stopping.', affects_speed_or_power: false },
    ],
    model_mismatch: 'Says Talaria, looks like Sur-Ron.',
  };
  const q = templateExplanation(input(14, s)).seller_questions.join(' ');
  expect(q).toMatch(/72V controller/);
  expect(q).not.toMatch(/rotors.*how fast/i);
  expect(q).toMatch(/serial/i);
});

test('near-duplicate questions from the AI are dropped', async () => {
  const dup = { ...good, seller_questions: ['Has anything been modified (controller, battery, gearing, speed limiter)?', 'Is the title in your name?'] };
  const r = await explain(input(), async () => dup);
  const mods = r.explanation.seller_questions.filter((q) => /modified/i.test(q));
  expect(mods.length).toBe(1);
  expect(r.explanation.seller_questions).toContain('Is the title in your name?');
});

// Nov 27: the AI gets the law's values and conditions, not the exact sentences (they'd multiply its input).
test('lawForWriter drops the exact sentences and keeps values and conditions', async () => {
  const { lawForWriter } = await import('@/lib/verdictWriter');
  const laws = (await import('@/data/laws.json')).default as unknown as import('@/lib/types').StateLaw[];
  const co = laws.find((l) => l.state === 'CO')!;
  const slim = lawForWriter(co);
  const json = JSON.stringify(slim);
  expect(json).not.toContain('"quotes"');
  expect(json).not.toContain('"definition"');
  expect(slim.where_allowed.off_highway.trails.condition).toBe(co.where_allowed.off_highway.trails.condition);
  expect(slim.ebike_classes[0].max_watts.value).toBe(750);
  expect(json.length).toBeLessThan(JSON.stringify(co).length * 0.4);
});

test('the template keeps the real read short: at most 3 enforcement notes', () => {
  const law = { ...sampleLaw, enforcement_notes: Array.from({ length: 6 }, (_, i) => ({ text: `Note ${i + 1}.`, source: 'https://example.test/n', date: '2026-01-0' + (i + 1) })) };
  const e = templateExplanation({ ...input(), law });
  expect((e.enforcement.match(/Note \d/g) ?? []).length).toBe(3);
});
