// Shared data shapes. These mirror docs/spec.md Section 4 — change both together.

// The exact sentence a fact comes from (check 1). `section` is the statute section or page name.
// linked_from: the maker's (or official) page that links a document hosted elsewhere, e.g. a manual on a CDN.
export type Quote = { text: string; url: string; section: string; linked_from?: string };

// `source` is the primary URL. Facts built from a checked draft or the Clerk also keep `quotes`.
// `condition` is short parent-facing words shown with the value, e.g. "unless the town bans it" (check 7).
export type Fact<T> = { value: T | null; source: string; quotes?: Quote[]; condition?: string };

// off_highway: the state's off-highway category (CO off-highway vehicle, CA eMoto), where
// pedal-less e-motos built for off-road use land (check 3).
export type Category = 'ebike_class_1' | 'ebike_class_2' | 'ebike_class_3' | 'moped' | 'motorcycle' | 'off_highway';
export type Verdict = 'legal' | 'legal_with_registration' | 'off_road_only' | 'private_land_only' | 'not_legal' | 'cannot_determine';
export type Place = 'streets' | 'bike_lanes' | 'bike_paths' | 'trails' | 'private_land';
export const PLACES: Place[] = ['streets', 'bike_lanes', 'bike_paths', 'trails', 'private_land'];

export interface EbikeClassRule {
  class: 1 | 2 | 3;
  label?: string; // the state's own name for this tier, e.g. "low-speed electric bicycle" (NJ)
  max_watts: Fact<number | 'none'>; // 'none' = the definition sets no wattage cap
  max_assisted_speed_mph: Fact<number>;
  throttle_allowed: Fact<boolean>;
  min_age: Fact<number>; // 0 = no minimum
  registration_required?: Fact<boolean>; // absent = not required (e.g. NJ requires it)
  license_required?: Fact<boolean>;
  helmet?: Fact<string>; // who must wear one: "everyone", "under 18", "not required"
}

export interface PendingChange {
  what: string; // plain words
  starts: string; // ISO date
  affects: string[]; // law entry paths it changes
  quotes: Quote[];
}

export interface StateLaw {
  state: string; // two-letter code, e.g. "CO"
  state_name: string;
  verified: boolean;
  verified_date: string | null; // ISO date
  verified_by: string | null;
  drafted_from?: string; // the checked draft this entry was built from; then every fact needs its quotes
  law_as_of?: string; // ISO date the draft gives the law for
  ebike_classes: EbikeClassRule[];
  moped: {
    max_speed_mph: Fact<number | 'none'>; // 'none' = the definition sets no speed cap
    max_watts: Fact<number>;
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    min_age: Fact<number>;
    insurance_required?: Fact<boolean>;
    helmet?: Fact<string>;
  };
  motorcycle: {
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    insurance_required: Fact<boolean>;
    min_age: Fact<number>;
    permit_min_age?: Fact<number>;
    helmet?: Fact<string>;
  };
  where_allowed: Record<Category, Record<Place, Fact<boolean>>>;
  // Where a pedal-less e-moto built for off-road use lands. Its where-to-ride row is where_allowed.off_highway.
  off_highway: {
    label: string; // the state's name, e.g. "off-highway vehicle"
    definition?: Quote[]; // the sentences that define the category
    registration_required: Fact<boolean>; // to ride on public land and trails
    registration_name: string | null; // plain words, e.g. "a Colorado off-highway vehicle (OHV) registration"
    min_age: Fact<number>; // null where the checked law gives none
  };
  pending_changes?: PendingChange[]; // passed but not started (check 4)
  enforcement_notes: { text: string; source: string; date: string }[];
}

export interface BikeSpecs {
  model: string;
  source: 'page' | 'catalog' | 'both' | 'screenshot';
  is_electric_two_wheeler: boolean;
  motor_watts: number | null; // nominal only
  peak_watts: number | null;
  max_speed_mph: number | null; // highest across all modes
  advertised_speed_mph: number | null;
  unlockable: boolean | null;
  has_pedals: boolean | null;
  has_throttle: boolean | null;
  weight_lbs: number | null;
  missing: string[]; // spec field names not found
  mismatches: string[]; // page vs catalog disagreements, plain text
  // Added Nov 4
  claimed_model: string | null; // what the listing text says it is
  photo_model: string | null; // what the photos look like (screenshots only)
  model_mismatch: string | null; // plain-text warning when the two disagree
  mod_signs: ModSign[]; // signs of modification, never proof
  off_road_only: boolean | null; // sold/marked "off-road use only" / "not street legal" (added Nov 4)
  // Added Dec 1 (Cy): what the photos and title show it's built as. true = dirt-bike build (knobbies, MX bodywork,
  // no road lights, mirrors or plate); false = road equipment. Read by the AI; the classifier decides what it means.
  dirt_bike_build?: boolean | null;
  build_evidence?: string | null;
}

export interface ModSign {
  evidence: string; // what the listing says or shows
  effect: string; // what this kind of change usually does (general info, not a spec)
  affects_speed_or_power: boolean;
}

export interface Reason {
  text: string;
  spec: string;
  law_source: string | null;
}

export interface ClassifierResult {
  category: Category | null;
  verdict: Verdict;
  reasons: Reason[];
  age_ok: boolean | null;
  where_ride: Record<Place, boolean | null>;
  where_conditions: Record<Place, string | null>; // what a yes depends on, or what an unknown means (check 7)
  unlock_flag: boolean;
  missing_facts: string[]; // missing bike specs and law fact paths
}

export interface CatalogEntry {
  model: string;
  aliases: string[];
  maker_sites?: string[]; // the maker's own domains; off-road status must be quoted from one (check 12)
  model_years?: string;
  specs: {
    motor_watts: Fact<number>;
    peak_watts: Fact<number>;
    max_speed_mph: Fact<number>;
    advertised_speed_mph: Fact<number>;
    unlockable: Fact<boolean>;
    has_pedals: Fact<boolean>;
    has_throttle: Fact<boolean>;
    weight_lbs: Fact<number>;
    off_road_only: Fact<boolean>;
    class_stated?: Fact<number>; // e-bike class the maker says (pedal bikes only)
  };
}

export interface Explanation {
  why: string; // one plain sentence under the headline
  what_it_is: string;
  enforcement: string;
  risks: string;
  alternative: string | null; // only when verdict is not 'legal'
  seller_questions: string[]; // added Nov 4
}
