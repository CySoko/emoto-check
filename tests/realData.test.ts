// Classifier runs against the REAL (still unverified) law + catalog data.
// Expected verdicts written from reading the cited sources, before running.
import { expect, test } from 'vitest';
import { classify } from '@/lib/classifier';
import { validateLaws } from '@/lib/validateLaws';
import laws from '@/data/laws.json';
import catalog from '@/data/catalog.json';
import type { CatalogEntry, StateLaw } from '@/lib/types';
import { readBike } from '@/lib/bikeReader';

const law = (s: string) => (laws as StateLaw[]).find((l) => l.state === s)!;
const specsFor = async (name: string) => {
  const r = await readBike({ bike: name }, { extract: async () => { throw new Error('no AI'); }, fetchText: async () => null, catalog: catalog as CatalogEntry[] });
  if (!r.ok) throw new Error(r.error);
  return r.specs;
};

test('law table is valid', () => expect(validateLaws(laws).errors).toEqual([]));

test('every catalog fact has a source', () => {
  for (const e of catalog as CatalogEntry[]) for (const f of Object.values(e.specs)) expect(f.source).toMatch(/^http/);
});

test('CO: Talaria Sting R MX4 for a 14-year-old → private land only, flags the 20 mph limiter', async () => {
  const r = classify(await specsFor('Talaria Sting R MX4'), 14, law('CO'));
  expect(r.verdict).toBe('private_land_only');
  expect(r.category).toBe('motorcycle'); // sold off-road only → off-highway vehicle, not a low-power scooter
  expect(r.unlock_flag).toBe(true);
});

test('CO: Sur-Ron Light Bee X for a 17-year-old → still private land only (off-road only, no road registration)', async () => {
  expect(classify(await specsFor('surron light bee x'), 17, law('CO')).verdict).toBe('private_land_only');
});

test('CA: Sur-Ron Light Bee X for a 15-year-old → private land only (over 30 mph moped cap → motorcycle)', async () => {
  const r = classify(await specsFor('Sur-Ron Light Bee X'), 15, law('CA'));
  expect(r.category).toBe('motorcycle');
  expect(r.verdict).toBe('private_land_only');
});

test('CO: Super73-R with Off-Road mode is not an e-bike by capability (1200W)', async () => {
  const r = classify(await specsFor('Super73 R'), 14, law('CO'));
  expect(r.category).toBe('moped');
  expect(r.verdict).toBe('private_land_only');
});
