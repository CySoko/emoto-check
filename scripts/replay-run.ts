// Replays the "before" run's recorded bike reads through today's reader merge, catalog, law and
// classifier, as a 16-year-old in Colorado. It checks the code and data without the AI or the API,
// so it can't catch a different AI read: the live run does that.
// Usage: npx tsx scripts/replay-run.ts [out.csv]
import fs from 'node:fs';
import { records, toCsv } from './csv';
import { scoreRun, scoreTable, type LabelRow, type RunRow } from './score-run';
import { readBike, type RawExtraction } from '../lib/bikeReader';
import { classify } from '../lib/classifier';
import type { CatalogEntry, StateLaw } from '../lib/types';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const laws = JSON.parse(read('data/laws.json')) as StateLaw[];
const catalog = JSON.parse(read('data/catalog.json')) as CatalogEntry[];
const co = laws.find((l) => l.state === 'CO')!;
const labels = records(read('data/listings/labels.csv')) as unknown as LabelRow[];
const base = records(read('data/listings/runs/2026-11-27-baseline.csv'));
const listings = records(read('data/listings/2026-11-27-denver-boulder.csv'), 2);

const num = (s: string) => {
  const m = (s ?? '').match(/^\s*(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
};
const yn = (s: string) => (s === 'yes' ? true : s === 'no' ? false : null);
const cell = (v: boolean | null) => (v === true ? 'yes' : v === false ? 'no' : 'unknown');

async function main() {
  const out: Record<string, string | number | null>[] = [];
  for (const b of base) {
    const id = b.id;
    const link = listings[Number(id) - 1]?.Link ?? '';
    const speed = num(b.top_speed_read_mph);
    const raw: RawExtraction = {
      is_electric_two_wheeler: true,
      model: b.model_read || null,
      claimed_model: b.model_read || null,
      photo_model: null,
      photo_matches_claim: null,
      motor_watts: num(b.watts_read),
      peak_watts: null,
      speeds: speed ? [{ value: speed, unit: 'mph', mode: 'top speed' }] : [],
      advertised_speed: null,
      unlockable: null,
      has_pedals: yn(b.pedals_read),
      has_throttle: null,
      weight: null,
      mod_signs: [],
      off_road_only: yn(b.off_road_only_read),
    };
    const unreadable = b.app_verdict.startsWith('no answer');
    const input = b.input === 'link' ? { bike: link } : { bike: '', images: [{ media_type: 'image/png' as const, data: 'AA==' }] };
    const r = await readBike(input, { extract: async () => raw, fetchText: async () => (unreadable ? null : 'replayed page text'), catalog });
    if (!r.ok) {
      out.push({ id, expected_co_age16: b.expected_co_age16, app_verdict: `no answer (${r.error})`, app_category: '', streets: '', bike_lanes: '', bike_paths: '', trails: '', private_land: '', model_read: b.model_read, catalog_model: '', off_road_only: '', streets_condition: '' });
      continue;
    }
    const c = classify(r.specs, 16, co);
    out.push({
      id,
      expected_co_age16: b.expected_co_age16,
      app_verdict: c.verdict,
      app_category: c.category ?? '',
      streets: cell(c.where_ride.streets),
      bike_lanes: cell(c.where_ride.bike_lanes),
      bike_paths: cell(c.where_ride.bike_paths),
      trails: cell(c.where_ride.trails),
      private_land: cell(c.where_ride.private_land),
      model_read: b.model_read,
      catalog_model: r.specs.source === 'both' || r.specs.source === 'catalog' || r.specs.model !== (b.model_read || 'Unknown model') ? r.specs.model : '',
      off_road_only: cell(r.specs.off_road_only),
      streets_condition: c.where_conditions.streets ?? '',
    });
  }
  const file = process.argv[2];
  if (file) fs.writeFileSync(file, toCsv(out));
  console.log(scoreTable(scoreRun(out as unknown as RunRow[], labels)));
  for (const o of out) console.log(`${o.id}\t${o.expected_co_age16}\t${o.app_verdict}\t${o.app_category}\tstreets=${o.streets}\t${o.catalog_model || o.model_read}`);
}
main();
