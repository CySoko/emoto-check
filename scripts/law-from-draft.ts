// Builds law entries from the checked drafts in data/law-drafts/ (check 1). Pure functions;
// scripts/build-laws.ts writes data/laws.json. Every fact keeps the exact sentences it came from.
// Short parent-facing conditions are paraphrased from each draft's own notes, never added to them.
import type { EbikeClassRule, Fact, PendingChange, Place, Quote, StateLaw } from '../lib/types';

type Src = { quote: string; url: string; section?: string };
type DraftFact = { value?: unknown; sources?: Src[]; evidence?: Src[]; note?: string };
type Obj = Record<string, unknown>;

const toQuotes = (srcs: Src[] | undefined): Quote[] => (srcs ?? []).map((s) => ({ text: s.quote, url: s.url, section: s.section ?? '' }));

// Every {quote, url} object anywhere in a draft, in document order.
function allQuotes(draft: unknown): Quote[] {
  const out: Quote[] = [];
  const walk = (n: unknown) => {
    if (Array.isArray(n)) n.forEach(walk);
    else if (n && typeof n === 'object') {
      const o = n as Obj;
      if (typeof o.quote === 'string' && typeof o.url === 'string') out.push({ text: o.quote, url: o.url, section: String(o.section ?? '') });
      Object.values(o).forEach(walk);
    }
  };
  walk(draft);
  return out;
}

function finder(draft: unknown) {
  const qs = allQuotes(draft);
  return (pick: (q: Quote) => boolean, what: string): Quote => {
    const q = qs.find(pick);
    if (!q) throw new Error(`The draft has no quote for ${what}`);
    return q;
  };
}

function fact<T>(d: DraftFact | undefined, value: T | null, fallbackUrl: string, condition?: string): Fact<T> {
  const quotes = toQuotes(d?.sources ?? d?.evidence);
  const f: Fact<T> = { value, source: quotes[0]?.url ?? fallbackUrl, quotes };
  if (condition) f.condition = condition;
  return f;
}

function quoted<T>(value: T | null, quotes: Quote[], fallbackUrl: string, condition: string): Fact<T> {
  return { value, source: quotes[0]?.url ?? fallbackUrl, quotes, condition };
}

const num = (v: unknown): number | null => (typeof v === 'number' ? v : typeof v === 'string' && /^\d+(\.\d+)?$/.test(v) ? Number(v) : null);
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : typeof v === 'string' && v.trim() ? true : null);
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);

const NOT_DECIDED = "Not set by state law. It's up to the town or land manager, so check their rules";
const NOT_FOUND = "Frameline hasn't found the state rule yet. Check with the town before riding";

// ---------- Colorado ----------

const CO_DRAFT = 'data/law-drafts/CO-2026-11-27.json';
const CO_PLACE_KEY: Record<Place, string> = {
  streets: 'streets',
  bike_lanes: 'bike_lanes',
  bike_paths: 'bike_paths_multi_use_paths',
  trails: 'trails',
  private_land: 'private_land_with_permission',
};
// Conditions for cells the draft marks "allowed", from its notes. The page shows Yes/No/Not sure
// beside each row, so a condition never repeats it: it says what the answer depends on.
const CO_ALLOWED: Record<string, string> = {
  'ebike.streets': 'Towns can add rules for their own streets',
  'ebike.private_land': "With the owner's permission",
  'moped.streets': 'Not on interstates or limited-access highways',
  'moped.bike_lanes': 'Bike lanes that are part of the road',
  'moped.private_land': "With the owner's permission",
  'motorcycle.streets': "Once it's registered and insured, with a rider who has a motorcycle endorsement or permit",
  'motorcycle.private_land': "With the owner's permission",
};
const CO_SPECIAL: Record<string, string> = {
  'ebike_class_3.bike_paths': 'Unless the path is part of a street or the town allows it',
  'moped.trails': 'Not set by state law. On federal land, only where it is signed for motor vehicles',
  'motorcycle.trails': 'Not set by state law. On federal land, only where it is signed for motor vehicles',
};

function coWhere(cat: string, place: Place, d: DraftFact, notDecided: Set<string>, fallback: string): Fact<boolean> {
  const group = cat.startsWith('ebike') ? 'ebike' : cat;
  const special = CO_SPECIAL[`${cat}.${place}`];
  switch (d.value) {
    case 'allowed':
      return fact(d, true, fallback, special ?? CO_ALLOWED[`${group}.${place}`] ?? 'Allowed by state law');
    case 'allowed_unless_locally_prohibited':
      return fact(d, true, fallback, special ?? 'Unless the town or land manager bans it');
    case 'prohibited_unless_locally_permitted':
      return fact(d, false, fallback, special ?? 'Unless the town allows it');
    case null:
    case undefined:
      return fact<boolean>(d, null, fallback, special ?? (notDecided.has(`${cat}.where_allowed.${place}`) ? NOT_DECIDED : NOT_FOUND));
    default:
      throw new Error(`Unmapped where-to-ride value for ${cat}.${place}: ${String(d.value)}`);
  }
}

export function coloradoFromDraft(draftIn: unknown, loop0: StateLaw): StateLaw {
  const draft = draftIn as Obj;
  const cats = draft.categories as Record<string, Record<string, DraftFact & Obj>>;
  const fallback = String((draft.statute_source as Obj).entry_url);
  const find = finder(draft);
  const sec = (s: string) => find((q) => q.section === s, s);
  const notDecided = new Set(((draft.not_decided_by_state_law as string[]) ?? []).map((p) => p.replace('bike_paths_multi_use_paths', 'bike_paths')));

  const ebike_classes: EbikeClassRule[] = [1, 2, 3].map((n) => {
    const c = cats[`ebike_class_${n}`];
    const w = c.max_motor_watts.value;
    return {
      class: n as 1 | 2 | 3,
      label: str(c.state_name.value) ?? undefined,
      max_watts: fact<number | 'none'>(c.max_motor_watts, w === 'none' ? 'none' : num(w), fallback),
      max_assisted_speed_mph: fact(c.max_assisted_speed_mph, num(c.max_assisted_speed_mph.value), fallback),
      throttle_allowed: fact(c.throttle_allowed, typeof c.throttle_allowed.value === 'boolean' ? c.throttle_allowed.value : null, fallback),
      min_age: fact(c.min_rider_age, num(c.min_rider_age.value), fallback),
      registration_required: fact(c.registration_required, bool(c.registration_required.value), fallback),
      license_required: fact(c.license_required, bool(c.license_required.value), fallback),
      helmet: fact(c.helmet_required_for, str(c.helmet_required_for.value), fallback),
    };
  });

  const m = cats.moped;
  const watts = String(m.power_cap.value ?? '').match(/([\d,]+)\s*watts/);
  const moped: StateLaw['moped'] = {
    max_speed_mph: fact<number | 'none'>(m.top_speed_cap_mph, m.top_speed_cap_mph.value === 'none' ? 'none' : num(m.top_speed_cap_mph.value), fallback),
    max_watts: fact(m.power_cap, watts ? Number(watts[1].replace(/,/g, '')) : null, fallback),
    registration_required: fact(m.registration_required, bool(m.registration_required.value), fallback),
    license_required: fact(m.license_required, bool(m.license_required.value), fallback, str(m.license_required.value) ?? undefined),
    insurance_required: fact(m.insurance_required, bool(m.insurance_required.value), fallback),
    min_age: fact(m.min_rider_age, num(m.min_rider_age.value), fallback),
    helmet: fact(m.helmet_required_for, str(m.helmet_required_for.value), fallback),
  };

  const mc = cats.motorcycle;
  const motorcycle: StateLaw['motorcycle'] = {
    registration_required: fact(mc.registration_required, bool(mc.registration_required.value), fallback),
    license_required: fact(mc.license_required, bool(mc.license_required.value), fallback, str(mc.license_required.value) ?? undefined),
    insurance_required: fact(mc.insurance_required, bool(mc.insurance_required.value), fallback),
    min_age: fact(mc.min_age_license, num(mc.min_age_license.value), fallback),
    permit_min_age: fact(mc.min_age_learner_permit, num(mc.min_age_learner_permit.value), fallback),
    helmet: fact(mc.helmet_required_for, str(mc.helmet_required_for.value), fallback),
  };

  const rowFor = (cat: string): Record<Place, Fact<boolean>> => {
    const wa = cats[cat].where_allowed as unknown as Record<string, DraftFact>;
    const row = {} as Record<Place, Fact<boolean>>;
    for (const [place, key] of Object.entries(CO_PLACE_KEY) as [Place, string][]) row[place] = coWhere(cat, place, wa[key] ?? {}, notDecided, fallback);
    return row;
  };

  // Off-highway vehicle, C.R.S. 33-14.5 (check 3). Sentences from the draft's e-moto notes.
  const off_highway_row: Record<Place, Fact<boolean>> = {
    streets: quoted(false, [sec('C.R.S. 33-14.5-108(1)')], fallback, 'The law allows only a few narrow exceptions'),
    bike_lanes: quoted(false, [sec('C.R.S. 33-14.5-108(1)'), sec('C.R.S. 42-1-102(10.3)')], fallback, 'Bike lanes are part of the street'),
    bike_paths: quoted<boolean>(null, [], fallback, "Not set by state law. Paths are run by towns, so don't assume yes"),
    trails: quoted(true, [sec('C.R.S. 33-14.5-102(1)(a)'), sec('C.R.S. 33-14.5-108(3)(a)')], fallback, 'Only on trails and land open to off-highway vehicles, with an OHV registration'),
    private_land: quoted(true, [sec('C.R.S. 33-14.5-102(6)'), sec('C.R.S. 33-14.5-102(6)(d)')], fallback, "With the owner's permission. No OHV registration needed if it's only ridden on private land"),
  };

  const pending_changes: PendingChange[] = ((draft.pending_changes as Obj[]) ?? []).map((p) => ({
    what: String(p.change),
    starts: String(p.start_date),
    affects: (p.affects as string[]) ?? [],
    quotes: toQuotes(p.sources as Src[]),
  }));

  // Constitution, "What verified means": only Cy's sign-off, recorded in the draft, marks a state verified.
  const v = (draft.verification ?? {}) as Obj;
  const signedOff = v.verified === true && typeof v.date === 'string' && typeof v.by === 'string' && v.by.trim() !== '';

  return {
    state: 'CO',
    state_name: 'Colorado',
    verified: signedOff,
    verified_date: signedOff ? String(v.date) : null,
    verified_by: signedOff ? String(v.by) : null,
    drafted_from: CO_DRAFT,
    law_as_of: String(draft.law_as_of),
    ebike_classes,
    moped,
    motorcycle,
    where_allowed: {
      ebike_class_1: rowFor('ebike_class_1'),
      ebike_class_2: rowFor('ebike_class_2'),
      ebike_class_3: rowFor('ebike_class_3'),
      moped: rowFor('moped'),
      motorcycle: rowFor('motorcycle'),
      off_highway: off_highway_row,
    },
    off_highway: {
      label: 'off-highway vehicle',
      definition: [sec('C.R.S. 33-14.5-101(3)'), sec('C.R.S. 33-14.5-101(3)(g)')],
      registration_required: quoted(true, [sec('C.R.S. 33-14.5-102(1)(a)')], fallback, 'For public land and trails'),
      registration_name: 'a Colorado off-highway vehicle (OHV) registration',
      min_age: quoted<number>(null, [], fallback, "Frameline hasn't checked Colorado's age rules for off-highway riding yet"),
    },
    pending_changes,
    enforcement_notes: loop0.enforcement_notes,
  };
}

// ---------- California (off-highway part only, until the law step) ----------

export function withCaliforniaOffHighway(ca: StateLaw, draft: unknown): StateLaw {
  const find = finder(draft);
  const bySection = (s: string) => find((q) => q.section.startsWith(s), s);
  const byText = (t: string) => find((q) => q.text.includes(t), `the sentence "${t}"`);
  const emotoDef = bySection('Cal. Veh. Code § 436.1');
  const dmvEmoto = byText('(eMotos) are off-highway electric vehicles');
  const dmvOhv = byText('must display an ID plate or placard');
  const fallback = dmvOhv.url;
  const rest = { ...(ca as StateLaw & { off_road?: unknown }) };
  delete rest.off_road;
  return {
    ...rest,
    where_allowed: {
      ...rest.where_allowed,
      off_highway: {
        streets: quoted(false, [bySection('Cal. Veh. Code § 4000(a)(1)'), dmvEmoto], fallback, "An eMoto with only an off-highway ID can't be ridden on public roads"),
        bike_lanes: quoted(false, [bySection('Cal. Veh. Code § 21209(a)')], fallback, "Motor vehicles can't use bike lanes"),
        bike_paths: quoted<boolean>(null, [], fallback, "Not covered by what Frameline has checked. Don't assume yes"),
        trails: quoted(true, [bySection('Cal. Veh. Code § 38001(a)'), dmvOhv], fallback, 'Only on land open to off-highway vehicles, with the DMV off-highway ID'),
        private_land: quoted(true, [bySection('Cal. Veh. Code § 38001(a)')], fallback, "With the owner's permission"),
      },
    },
    off_highway: {
      label: 'off-highway electric motorcycle (eMoto)',
      definition: [emotoDef, dmvEmoto],
      registration_required: quoted(true, [bySection('Cal. Veh. Code § 38010(a)'), dmvOhv], fallback, 'For land open to the public'),
      registration_name: 'a DMV off-highway vehicle ID plate or sticker',
      min_age: quoted<number>(null, [], fallback, "Frameline hasn't checked California's off-highway age rules yet"),
    },
  };
}
