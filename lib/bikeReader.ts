// Turns a link, model name, pasted listing text or screenshots into BikeSpecs.
// The AI only reads; unit conversion and catalog merging happen here in code.
// Never fills a missing value with a guess.
import { findInCatalog } from './catalog';
import { kgToLbs, kmhToMph } from './units';
import type { BikeSpecs, CatalogEntry, ModSign } from './types';

export type ImageInput = { media_type: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'; data: string };

export interface RawExtraction {
  is_electric_two_wheeler: boolean;
  model: string | null; // best name for the bike
  claimed_model: string | null; // what the listing text says
  photo_model: string | null; // what the photos look like (images only)
  photo_matches_claim: boolean | null; // null when there are no photos or it can't tell
  motor_watts: number | null; // nominal only
  peak_watts: number | null;
  speeds: { value: number; unit: 'mph' | 'kmh'; mode: string }[];
  advertised_speed: { value: number; unit: 'mph' | 'kmh' } | null;
  unlockable: boolean | null;
  has_pedals: boolean | null;
  has_throttle: boolean | null;
  weight: { value: number; unit: 'lb' | 'kg' } | null;
  mod_signs: ModSign[];
  off_road_only: boolean | null;
  dirt_bike_build?: boolean | null;
  build_evidence?: string | null;
}

export type AiExtract = (input: { pageText?: string; images?: ImageInput[]; hint?: string }) => Promise<RawExtraction>;

export interface ReaderInput {
  bike: string;
  images?: ImageInput[];
}

export type ReadResult =
  | { ok: true; specs: BikeSpecs }
  | { ok: false; error: 'unreadable_link' | 'not_in_catalog' | 'not_ebike' };

interface Deps {
  extract: AiExtract;
  fetchText: (url: string) => Promise<string | null>;
  catalog: CatalogEntry[];
}

const toMph = (s: { value: number; unit: 'mph' | 'kmh' }) => (s.unit === 'kmh' ? kmhToMph(s.value) : s.value);

function isUrl(s: string): boolean {
  if (!/^https?:\/\//i.test(s)) return false;
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

const SPEC_KEYS = ['motor_watts', 'max_speed_mph', 'advertised_speed_mph', 'unlockable', 'has_pedals', 'has_throttle', 'weight_lbs'] as const;
const MERGE_KEYS = [...SPEC_KEYS, 'off_road_only'] as const;

function fromCatalog(entry: CatalogEntry): BikeSpecs {
  const s = entry.specs;
  const specs: BikeSpecs = {
    model: entry.model,
    source: 'catalog',
    is_electric_two_wheeler: true,
    motor_watts: s.motor_watts.value,
    peak_watts: s.peak_watts.value,
    max_speed_mph: s.max_speed_mph.value,
    advertised_speed_mph: s.advertised_speed_mph.value,
    unlockable: s.unlockable.value,
    has_pedals: s.has_pedals.value,
    has_throttle: s.has_throttle.value,
    weight_lbs: s.weight_lbs.value,
    missing: [],
    mismatches: [],
    claimed_model: null,
    photo_model: null,
    model_mismatch: null,
    mod_signs: [],
    off_road_only: s.off_road_only?.value ?? null,
  };
  specs.missing = SPEC_KEYS.filter((k) => specs[k] == null);
  return specs;
}

function fromRaw(raw: RawExtraction, source: BikeSpecs['source']): BikeSpecs {
  const speeds = raw.speeds.filter((s) => typeof s.value === 'number' && s.value > 0).map(toMph);
  const specs: BikeSpecs = {
    model: raw.model || raw.claimed_model || 'Unknown model',
    source,
    is_electric_two_wheeler: raw.is_electric_two_wheeler,
    motor_watts: raw.motor_watts,
    peak_watts: raw.peak_watts,
    max_speed_mph: speeds.length ? Math.max(...speeds) : null,
    advertised_speed_mph: raw.advertised_speed ? toMph(raw.advertised_speed) : null,
    unlockable: raw.unlockable,
    has_pedals: raw.has_pedals,
    has_throttle: raw.has_throttle,
    weight_lbs: raw.weight ? (raw.weight.unit === 'kg' ? kgToLbs(raw.weight.value) : raw.weight.value) : null,
    missing: [],
    mismatches: [],
    claimed_model: raw.claimed_model,
    photo_model: raw.photo_model,
    model_mismatch: null,
    mod_signs: (raw.mod_signs ?? []).filter((m) => m && typeof m.evidence === 'string'),
    off_road_only: raw.off_road_only ?? null,
    dirt_bike_build: raw.dirt_bike_build ?? null,
    build_evidence: raw.build_evidence ?? null,
  };
  specs.missing = SPEC_KEYS.filter((k) => specs[k] == null);
  return specs;
}

// Catalog values win; disagreements are recorded in plain words.
function mergeWithCatalog(page: BikeSpecs, entry: CatalogEntry): BikeSpecs {
  const cat = fromCatalog(entry);
  const merged: BikeSpecs = { ...page, model: entry.model, source: page.source === 'screenshot' ? 'screenshot' : 'both' };
  const labels: Record<string, string> = {
    motor_watts: 'motor power (W)',
    max_speed_mph: 'top speed (mph)',
    advertised_speed_mph: 'advertised speed (mph)',
    weight_lbs: 'weight (lbs)',
  };
  for (const k of MERGE_KEYS) {
    const cv = cat[k];
    const pv = page[k];
    if (cv == null) continue;
    if (k === 'off_road_only' && pv != null && pv !== cv)
      merged.mismatches.push(
        cv ? "The listing says it's street legal, but the maker sells it for off-road use only." : 'The listing says off-road use only, but the maker says it is street legal.',
      );
    else if (pv != null && pv !== cv && labels[k]) merged.mismatches.push(`The listing says ${labels[k]} ${pv}; the manufacturer spec is ${cv}.`);
    (merged as unknown as Record<string, unknown>)[k] = cv;
  }
  if (cat.peak_watts != null) merged.peak_watts = cat.peak_watts;
  merged.missing = SPEC_KEYS.filter((k) => merged[k] == null);
  return merged;
}

function finish(raw: RawExtraction, source: BikeSpecs['source'], catalog: CatalogEntry[]): ReadResult {
  if (!raw.is_electric_two_wheeler) return { ok: false, error: 'not_ebike' };
  let specs = fromRaw(raw, source);

  if (raw.photo_matches_claim === false && raw.photo_model) {
    const claimed = raw.claimed_model || raw.model || 'one model';
    specs.model_mismatch = `The listing says this is a ${claimed}, but the photos look like a ${raw.photo_model}. Don't rely on the listing's specs until you've checked the frame serial number.`;
    return { ok: true, specs }; // don't apply catalog values to an uncertain model
  }

  const entry = findInCatalog(raw.claimed_model || raw.model || '', catalog) ?? findInCatalog(raw.model || '', catalog);
  if (entry) specs = mergeWithCatalog(specs, entry);
  return { ok: true, specs };
}

export async function readBike(input: ReaderInput, deps: Deps): Promise<ReadResult> {
  const bike = (input.bike || '').trim();
  const images = input.images ?? [];

  if (images.length) {
    const raw = await deps.extract({ images, hint: bike || undefined });
    return finish(raw, 'screenshot', deps.catalog);
  }

  if (isUrl(bike)) {
    const text = await deps.fetchText(bike);
    if (text == null) {
      const entry = findInCatalog(bike.replace(/^https?:\/\/[^/]+/i, '').replace(/[/_-]+/g, ' '), deps.catalog);
      if (entry) return { ok: true, specs: fromCatalog(entry) };
      return { ok: false, error: 'unreadable_link' };
    }
    const raw = await deps.extract({ pageText: text });
    return finish(raw, 'page', deps.catalog);
  }

  const entry = findInCatalog(bike, deps.catalog);
  if (entry && bike.length <= 80) return { ok: true, specs: fromCatalog(entry) };

  // Long pasted text that isn't a URL: treat it as the listing itself.
  if (bike.length > 80) {
    const raw = await deps.extract({ pageText: bike });
    return finish(raw, 'page', deps.catalog);
  }

  return { ok: false, error: 'not_in_catalog' };
}
