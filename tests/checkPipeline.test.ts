import { expect, test, vi } from 'vitest';
import { runCheck, type PipelineDeps } from '@/lib/checkPipeline';
import { makeSampleLaw } from './fixtures/law-co-sample';
import { makeSpecs } from './fixtures/specs';
import type { Explanation } from '@/lib/types';

const exp: Explanation = { why: 'Fine.', what_it_is: 'A Class 2 e-bike.', enforcement: 'No reports.', risks: 'Usual.', alternative: null, seller_questions: [] };

const deps = (o: Partial<PipelineDeps> = {}): PipelineDeps => ({
  read: vi.fn(async () => ({ ok: true as const, specs: makeSpecs() })),
  write: vi.fn(async () => exp),
  laws: [makeSampleLaw()],
  ...o,
});

test('happy path returns 200 with all parts', async () => {
  const r = await runCheck({ bike: 'Test Bike', age: 12, state: 'ZZ' }, deps());
  expect(r.status).toBe(200);
  if (r.status !== 200) return;
  expect(r.body.result.verdict).toBe('legal');
  expect(r.body.specs.model).toBe('Test Bike');
  expect(r.body.explanation.why).toBe('Fine.');
  expect(r.body.law.state_name).toBe('Testland');
});

test.each(['14.5', -3, 26, '', undefined])('age %s → 400', async (age) => {
  const r = await runCheck({ bike: 'x', age, state: 'ZZ' }, deps());
  expect(r.status).toBe(400);
  if (r.status === 400) expect(r.body.error.code).toBe('bad_input');
});

test('age "14" string accepted', async () => {
  expect((await runCheck({ bike: 'x', age: '14', state: 'ZZ' }, deps())).status).toBe(200);
});

test('bike blank (and no images) or too long → 400', async () => {
  expect((await runCheck({ bike: '  ', age: 12, state: 'ZZ' }, deps())).status).toBe(400);
  expect((await runCheck({ bike: 'x'.repeat(5001), age: 12, state: 'ZZ' }, deps())).status).toBe(400);
});

test('bike blank but screenshots given → ok', async () => {
  const r = await runCheck({ bike: '', age: 12, state: 'ZZ', images: [{ media_type: 'image/jpeg', data: 'AAAA' }] }, deps());
  expect(r.status).toBe(200);
});

test('bad images → 400', async () => {
  const eleven = Array(11).fill({ media_type: 'image/jpeg', data: 'AAAA' });
  expect((await runCheck({ bike: '', age: 12, state: 'ZZ', images: eleven }, deps())).status).toBe(400);
  expect((await runCheck({ bike: '', age: 12, state: 'ZZ', images: [{ media_type: 'text/html', data: 'AAAA' }] }, deps())).status).toBe(400);
});

test('unknown state → 400 unknown_state', async () => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'QQ' }, deps());
  expect(r.status === 400 && r.body.error.code).toBe('unknown_state');
});

test.each(['unreadable_link', 'not_in_catalog', 'not_ebike'] as const)('reader %s → 422', async (error) => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'ZZ' }, deps({ read: async () => ({ ok: false, error }) }));
  expect(r.status).toBe(422);
  if (r.status === 422) {
    expect(r.body.error.code).toBe(error);
    expect(r.body.error.message.length).toBeGreaterThan(10);
  }
});

test('writer throws → 503 with no partial verdict', async () => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'ZZ' }, deps({ write: async () => { throw new Error('down'); } }));
  expect(r.status).toBe(503);
  expect(JSON.stringify(r.body)).not.toContain('verdict');
});

test('reader throws → 503', async () => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'ZZ' }, deps({ read: async () => { throw new Error('down'); } }));
  expect(r.status).toBe(503);
});

test('cannot_determine still returns 200', async () => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'ZZ' }, deps({ read: async () => ({ ok: true, specs: makeSpecs({ max_speed_mph: null }) }) }));
  expect(r.status).toBe(200);
  if (r.status === 200) expect(r.body.result.verdict).toBe('cannot_determine');
});

test('sources lists every unique law source used in reasons', async () => {
  const r = await runCheck({ bike: 'x', age: 12, state: 'ZZ' }, deps());
  if (r.status !== 200) throw new Error();
  const used = [...new Set(r.body.result.reasons.map((x) => x.law_source).filter(Boolean))];
  expect(r.body.law.sources.map((s) => s.url).sort()).toEqual((used as string[]).sort());
});

// Nov 27 (check 5): the response carries the code-written next step.
test('a legal answer has no next step', async () => {
  const r = await runCheck({ bike: 'Test Bike', age: 12, state: 'ZZ' }, deps());
  expect(r.status === 200 && r.body.next_step).toBeNull();
});

test('an off-road e-moto answer ends with its next step', async () => {
  const offRoad = makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: true });
  const r = await runCheck({ bike: 'x', age: 16, state: 'ZZ' }, deps({ read: async () => ({ ok: true as const, specs: offRoad }) }));
  expect(r.status).toBe(200);
  if (r.status !== 200) return;
  expect(r.body.result.verdict).toBe('off_road_only');
  expect(r.body.next_step?.make_it_legal).toMatch(/a Testland OHV sticker/);
  expect(r.body.next_step?.search_words).toContain('Class 2 e-bike');
});

// Nov 27 (outcomes 6 and 11): sources are named by statute section, and the law's date shows.
test('sources carry a readable label, and a drafted entry says so with its date', async () => {
  const law = makeSampleLaw();
  law.drafted_from = 'data/law-drafts/ZZ-test.json';
  law.law_as_of = '2026-11-26';
  law.ebike_classes[1].max_watts.quotes = [{ text: 'An e-bike motor may not exceed 750 watts.', url: law.ebike_classes[1].max_watts.source, section: 'T.S. 1-2(3)(a)' }];
  const r = await runCheck({ bike: 'Test Bike', age: 12, state: 'ZZ' }, deps({ laws: [law] }));
  expect(r.status).toBe(200);
  if (r.status !== 200) return;
  expect(r.body.law.checked_draft).toBe(true);
  expect(r.body.law.law_as_of).toBe('2026-11-26');
  const s = r.body.law.sources.find((x) => x.url === law.ebike_classes[1].max_watts.source);
  expect(s?.label).toBe('T.S. 1-2');
});

// Dec 1 (checks 16 and 17): reported specs and the best read ride along with the answer, from their own data.
test('the answer carries reported specs for the model, and the best read for a pedal bike over the cutoff', async () => {
  const reported = [{ model: 'Test Bike', reports: [{ summary: '40 mph once unlocked', top_mph: 40, quote: 'q q q q q q', url: 'https://example.com', source: 'Mag', kind: 'review' as const, date: null, checked: '2026-12-01' }] }];
  const bestReads = { ZZ: { over_cutoff: { text: 'Best read here.', sources: [] } } };
  const over = deps({ read: vi.fn(async () => ({ ok: true as const, specs: makeSpecs({ has_pedals: true, motor_watts: 1500, max_speed_mph: 35 }) })), reported, bestReads });
  const r = await runCheck({ bike: 'Test Bike', age: 16, state: 'ZZ' }, over);
  expect(r.status).toBe(200);
  if (r.status !== 200) return;
  expect(r.body.reported).toHaveLength(1);
  expect(['moped', 'motorcycle']).toContain(r.body.result.category);
  expect(r.body.best_read?.text).toBe('Best read here.');
});

test('a legal e-bike gets no best read, and no data means empty reporting', async () => {
  const r = await runCheck({ bike: 'Test Bike', age: 12, state: 'ZZ' }, deps());
  if (r.status !== 200) throw new Error('expected 200');
  expect(r.body.reported).toEqual([]);
  expect(r.body.best_read).toBeNull();
});

// Dec 1 (Cy; check 8): the response carries the code-written fit-for-a-kid line.
test('a real e-bike answer has no fit-for-a-kid line', async () => {
  const r = await runCheck({ bike: 'Test Bike', age: 12, state: 'ZZ' }, deps());
  expect(r.status === 200 && r.body.fit_note).toBeNull();
});

test('a bike past every e-bike class opens with the fit-for-a-kid line', async () => {
  const spectrx = makeSpecs({ model: 'Nireeka Spectrx', has_pedals: true, motor_watts: 4000, max_speed_mph: 50 });
  const r = await runCheck({ bike: 'x', age: 16, state: 'ZZ' }, deps({ read: async () => ({ ok: true as const, specs: spectrx }) }));
  expect(r.status).toBe(200);
  if (r.status !== 200) return;
  expect(r.body.fit_note?.title).toBe('A poor choice for a kid');
  expect(r.body.fit_note?.text).toMatch(/^It can reach 50 mph\./);
});
