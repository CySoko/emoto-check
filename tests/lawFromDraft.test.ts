// Colorado's entry is built from its checked draft; California gets its off-highway part.
import { expect, test } from 'vitest';
import { coloradoFromDraft, withCaliforniaOffHighway } from '@/scripts/law-from-draft';
import { validateLaws } from '@/lib/validateLaws';
import coDraft from '@/data/law-drafts/CO-2026-11-27.json';
import caDraft from '@/data/law-drafts/CA-2026-11-27.json';
import laws from '@/data/laws.json';
import { PLACES, type Fact, type StateLaw } from '@/lib/types';

const loop0 = (s: string) => (laws as unknown as StateLaw[]).find((l) => l.state === s)!;
const co = coloradoFromDraft(coDraft, loop0('CO'));
const OFFICIAL_CO = /^https:\/\/(advance\.lexis\.com|leg\.colorado\.gov|content\.leg\.colorado\.gov|dmv\.colorado\.gov)\//;

const allFacts = (law: StateLaw): [string, Fact<unknown>][] => {
  const out: [string, Fact<unknown>][] = [];
  const walk = (n: unknown, path: string) => {
    if (Array.isArray(n)) n.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (n && typeof n === 'object') {
      const o = n as Record<string, unknown>;
      if ('value' in o && 'source' in o) out.push([path, o as Fact<unknown>]);
      else for (const [k, v] of Object.entries(o)) walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk({ ebike_classes: law.ebike_classes, moped: law.moped, motorcycle: law.motorcycle, where_allowed: law.where_allowed, off_highway: law.off_highway }, '');
  return out;
};

test('Colorado: e-bike motor cap 750 W, quoted from C.R.S. 42-1-102(28.5)(a)', () => {
  const c1 = co.ebike_classes.find((c) => c.class === 1)!;
  expect(c1.max_watts.value).toBe(750);
  expect(c1.max_watts.quotes?.some((q) => q.section === 'C.R.S. 42-1-102(28.5)(a)' && q.text.includes('seven hundred fifty watts'))).toBe(true);
});

test('Colorado: class 3 minimum age 16, from C.R.S. 42-4-1412(15)(a)', () => {
  const c3 = co.ebike_classes.find((c) => c.class === 3)!;
  expect(c3.min_age.value).toBe(16);
  expect(c3.min_age.quotes?.[0].section).toBe('C.R.S. 42-4-1412(15)(a)');
});

test('Colorado: low-power scooter cap is 4,476 W with no speed cap', () => {
  expect(co.moped.max_watts.value).toBe(4476);
  expect(co.moped.max_speed_mph.value).toBe('none');
});

test('Colorado: motorcycle license at 16, permit at 15, helmet under 18', () => {
  expect(co.motorcycle.min_age.value).toBe(16);
  expect(co.motorcycle.permit_min_age?.value).toBe(15);
  expect(co.motorcycle.helmet?.value).toBe('under 18');
  expect(co.motorcycle.license_required.value).toBe(true);
});

test('Colorado off-highway: no streets (33-14.5-108(1)), trails with an OHV registration, private land without one', () => {
  const row = co.where_allowed.off_highway;
  expect(row.streets.value).toBe(false);
  expect(row.streets.quotes?.some((q) => q.section === 'C.R.S. 33-14.5-108(1)')).toBe(true);
  expect(row.bike_lanes.value).toBe(false);
  expect(row.trails.value).toBe(true);
  expect(row.trails.condition).toMatch(/OHV registration/);
  expect(row.private_land.value).toBe(true);
  expect(row.private_land.quotes?.some((q) => q.section === 'C.R.S. 33-14.5-102(6)(d)')).toBe(true);
  expect(co.off_highway.registration_required.value).toBe(true);
  expect(co.off_highway.min_age.value).toBeNull();
});

test('Colorado: every fact with a value is quoted from the statute, legislature or DMV', () => {
  for (const [path, f] of allFacts(co)) {
    if (f.value == null) continue;
    expect(f.quotes?.length, path).toBeGreaterThan(0);
    for (const q of f.quotes!) expect(q.url, path).toMatch(OFFICIAL_CO);
  }
});

test('Colorado: no law fact cites a city, sheriff, news or blog page', () => {
  for (const [path, f] of allFacts(co)) expect(f.source, path).toMatch(OFFICIAL_CO);
});

test('Colorado: every true or unknown where-to-ride cell carries a condition', () => {
  for (const [cat, row] of Object.entries(co.where_allowed))
    for (const p of PLACES) if (row[p].value !== false) expect(row[p].condition, `${cat}.${p}`).toBeTruthy();
});

test('Colorado: built from its draft, passes the validator, keeps loop 0 reporting', () => {
  expect(co.drafted_from).toBe('data/law-drafts/CO-2026-11-27.json');
  expect(validateLaws([co]).errors).toEqual([]);
  expect(co.enforcement_notes.length).toBe(loop0('CO').enforcement_notes.length);
  expect(co.pending_changes?.some((c) => c.starts === '2027-01-01')).toBe(true);
});

// Constitution, "What verified means": verified only once the draft records Cy's sign-off.
test('Colorado: verified comes only from the sign-off recorded in its draft', () => {
  expect(co.verified).toBe(true);
  expect(co.verified_by).toBe('Cy');
  expect(co.verified_date).toBe('2026-12-02');
  const unsigned = structuredClone(coDraft) as Record<string, unknown>;
  delete unsigned.verification;
  const u = coloradoFromDraft(unsigned, loop0('CO'));
  expect([u.verified, u.verified_date, u.verified_by]).toEqual([false, null, null]);
  const partial = structuredClone(coDraft) as Record<string, unknown>;
  partial.verification = { verified: true, date: '2026-12-02' }; // no "by": not a sign-off
  expect(coloradoFromDraft(partial, loop0('CO')).verified).toBe(false);
});

test('California off-highway slice: eMoto from Veh. Code § 436.1, no streets, OHV ID for public land', () => {
  const ca = withCaliforniaOffHighway(loop0('CA'), caDraft);
  expect(ca.off_highway.label).toMatch(/eMoto/);
  expect(ca.where_allowed.off_highway.streets.value).toBe(false);
  expect(ca.where_allowed.off_highway.trails.value).toBe(true);
  expect(ca.off_highway.registration_required.quotes?.some((q) => q.section === 'Cal. Veh. Code § 38010(a)')).toBe(true);
  expect(ca.off_highway.min_age.value).toBeNull();
  expect('off_road' in ca).toBe(false);
  expect(validateLaws([ca]).errors).toEqual([]);
});
