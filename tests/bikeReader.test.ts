import { expect, test, vi } from 'vitest';
import { readBike, type RawExtraction } from '@/lib/bikeReader';
import { sampleCatalog } from './fixtures/catalog-sample';

const raw = (o: Partial<RawExtraction> = {}): RawExtraction => ({
  is_electric_two_wheeler: true,
  model: 'Zippy E-Moto 3000',
  claimed_model: 'Zippy E-Moto 3000',
  photo_model: null,
  photo_matches_claim: null,
  motor_watts: 3000,
  peak_watts: null,
  speeds: [{ value: 40, unit: 'mph', mode: 'top speed' }],
  advertised_speed: null,
  unlockable: false,
  has_pedals: false,
  has_throttle: true,
  weight: { value: 120, unit: 'lb' },
  mod_signs: [],
  off_road_only: null,
  ...o,
});

const deps = (r: RawExtraction | null, text: string | null = 'page text '.repeat(50)) => ({
  extract: vi.fn(async () => r as RawExtraction),
  fetchText: vi.fn(async () => text),
  catalog: sampleCatalog,
});

test('URL input → specs from page, source page', async () => {
  const d = deps(raw());
  const r = await readBike({ bike: 'https://shop.example/zippy' }, d);
  expect(r.ok && r.specs.source).toBe('page');
  expect(r.ok && r.specs.motor_watts).toBe(3000);
});

test('km/h speeds are converted in code; max is highest, advertised separate', async () => {
  const d = deps(raw({ speeds: [{ value: 20, unit: 'mph', mode: 'street' }, { value: 72, unit: 'kmh', mode: 'off-road' }], advertised_speed: { value: 20, unit: 'mph' } }));
  const r = await readBike({ bike: 'https://shop.example/zippy' }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.max_speed_mph).toBe(44.7);
  expect(r.specs.advertised_speed_mph).toBe(20);
});

test('peak only: motor_watts null → in missing', async () => {
  const d = deps(raw({ motor_watts: null, peak_watts: 3000 }));
  const r = await readBike({ bike: 'https://shop.example/zippy' }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.motor_watts).toBeNull();
  expect(r.specs.peak_watts).toBe(3000);
  expect(r.specs.missing).toContain('motor_watts');
});

test('unreadable page and no catalog match → unreadable_link', async () => {
  const d = deps(raw(), null);
  const r = await readBike({ bike: 'https://shop.example/zippy' }, d);
  expect(r).toEqual({ ok: false, error: 'unreadable_link' });
});

test('model name in catalog → source catalog, no AI call', async () => {
  const d = deps(raw());
  const r = await readBike({ bike: 'surron light bee x' }, d);
  expect(r.ok && r.specs.source).toBe('catalog');
  expect(d.extract).not.toHaveBeenCalled();
});

test('model name not in catalog → not_in_catalog', async () => {
  const r = await readBike({ bike: 'Zippy 3000' }, deps(raw()));
  expect(r).toEqual({ ok: false, error: 'not_in_catalog' });
});

test('page and catalog both match → both, catalog wins, mismatch recorded', async () => {
  const d = deps(raw({ model: 'Sur-Ron Light Bee X', claimed_model: 'Sur-Ron Light Bee X', speeds: [{ value: 34, unit: 'mph', mode: 'listed' }], motor_watts: 6000 }));
  const r = await readBike({ bike: 'https://shop.example/lbx' }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.source).toBe('both');
  expect(r.specs.max_speed_mph).toBe(47);
  expect(r.specs.mismatches.join(' ')).toMatch(/34/);
});

test('not an electric two-wheeler → not_ebike', async () => {
  const r = await readBike({ bike: 'https://shop.example/x' }, deps(raw({ is_electric_two_wheeler: false })));
  expect(r).toEqual({ ok: false, error: 'not_ebike' });
});

// Nov 4 additions
test('screenshots → AI reads images, source screenshot', async () => {
  const d = deps(raw());
  const r = await readBike({ bike: '', images: [{ media_type: 'image/jpeg', data: 'AAAA' }] }, d);
  expect(r.ok && r.specs.source).toBe('screenshot');
  expect(d.extract).toHaveBeenCalledWith(expect.objectContaining({ images: expect.any(Array) }));
  expect(d.fetchText).not.toHaveBeenCalled();
});

test('pasted listing text (long, not a URL) is read as a listing', async () => {
  const d = deps(raw());
  const r = await readBike({ bike: 'Selling my e-moto, 3000W, does 40 mph, barely used, comes with charger and key, pickup only. ' }, d);
  expect(r.ok && r.specs.source).toBe('page');
  expect(d.fetchText).not.toHaveBeenCalled();
});

test('photo disagrees with listing → model_mismatch, catalog values not applied', async () => {
  const d = deps(raw({ model: 'Talaria Sting', claimed_model: 'Talaria Sting', photo_model: 'Sur-Ron Light Bee X', photo_matches_claim: false, speeds: [{ value: 45, unit: 'mph', mode: 'top' }] }));
  const r = await readBike({ bike: '', images: [{ media_type: 'image/png', data: 'AAAA' }] }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.model_mismatch).toMatch(/Talaria Sting/);
  expect(r.specs.model_mismatch).toMatch(/Sur-Ron Light Bee X/);
  expect(r.specs.max_speed_mph).toBe(45);
  expect(r.specs.source).toBe('screenshot');
});

test('mod signs pass through with what they do', async () => {
  const sign = { evidence: 'Listing says "upgraded 72V controller"', effect: 'A higher-voltage controller raises power and top speed.', affects_speed_or_power: true };
  const d = deps(raw({ mod_signs: [sign] }));
  const r = await readBike({ bike: 'https://shop.example/zippy' }, d);
  expect(r.ok && r.specs.mod_signs).toEqual([sign]);
});

test('catalog pedals/off-road facts override the AI reading of the photos', async () => {
  const d = deps(raw({ model: 'Sur-Ron Light Bee X', claimed_model: 'Sur-Ron Light Bee X', has_pedals: true, off_road_only: null, motor_watts: 6000, speeds: [{ value: 47, unit: 'mph', mode: 'top' }] }));
  const r = await readBike({ bike: '', images: [{ media_type: 'image/jpeg', data: 'AAAA' }] }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.has_pedals).toBe(false);
  expect(r.specs.off_road_only).toBe(true);
});

// Nov 27 (outcome 2): the maker's off-road status beats the seller's "street legal", and the page says so.
test("the listing says street legal, the maker sells it off-road only → maker wins, mismatch in plain words", async () => {
  const d = deps(raw({ model: 'Sur-Ron Light Bee X', claimed_model: 'Sur-Ron Light Bee X', off_road_only: false }));
  const r = await readBike({ bike: 'https://shop.example/lbx' }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.off_road_only).toBe(true);
  expect(r.specs.mismatches).toContain("The listing says it's street legal, but the maker sells it for off-road use only.");
});

test("the listing says nothing about off-road use → no off-road mismatch", async () => {
  const d = deps(raw({ model: 'Sur-Ron Light Bee X', claimed_model: 'Sur-Ron Light Bee X', off_road_only: null }));
  const r = await readBike({ bike: 'https://shop.example/lbx' }, d);
  if (!r.ok) throw new Error('expected ok');
  expect(r.specs.mismatches.some((m) => /off-road/.test(m))).toBe(false);
});
