// Shared data shapes. These mirror docs/spec.md Section 4 — change both together.

export type Fact<T> = { value: T | null; source: string };

export type Category = 'ebike_class_1' | 'ebike_class_2' | 'ebike_class_3' | 'moped' | 'motorcycle';
export type Verdict = 'legal' | 'legal_with_registration' | 'private_land_only' | 'not_legal' | 'cannot_determine';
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
}

export interface StateLaw {
  state: string; // two-letter code, e.g. "CO"
  state_name: string;
  verified: boolean;
  verified_date: string | null; // ISO date
  verified_by: string | null;
  ebike_classes: EbikeClassRule[];
  moped: {
    max_speed_mph: Fact<number | 'none'>; // 'none' = the definition sets no speed cap
    max_watts: Fact<number>;
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    min_age: Fact<number>;
  };
  motorcycle: {
    registration_required: Fact<boolean>;
    license_required: Fact<boolean>;
    insurance_required: Fact<boolean>;
    min_age: Fact<number>;
  };
  where_allowed: Record<Category, Record<Place, Fact<boolean>>>;
  // Bikes sold "for off-road use only" are off-highway vehicles: not registrable for public roads.
  off_road: { street_legal: Fact<boolean> };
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
  unlock_flag: boolean;
  missing_facts: string[]; // missing bike specs and law fact paths
}

export interface CatalogEntry {
  model: string;
  aliases: string[];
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
