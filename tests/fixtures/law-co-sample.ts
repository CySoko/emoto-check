// FAKE TEST DATA. "ZZ / Testland" is a made-up state. Never real law, never shipped.
import type { StateLaw, Fact, Place } from '@/lib/types';

const f = <T,>(value: T, path: string): Fact<T> => ({ value, source: `https://example.test/${path}` });
const places = (streets: boolean, lanes: boolean, paths: boolean, trails: boolean, priv: boolean): Record<Place, Fact<boolean>> => ({
  streets: f(streets, 'streets'),
  bike_lanes: f(lanes, 'lanes'),
  bike_paths: f(paths, 'paths'),
  trails: f(trails, 'trails'),
  private_land: f(priv, 'private'),
});

export function makeSampleLaw(): StateLaw {
  return {
    state: 'ZZ',
    state_name: 'Testland',
    verified: false,
    verified_date: null,
    verified_by: null,
    ebike_classes: [
      { class: 1, max_watts: f(750, 'c1w'), max_assisted_speed_mph: f(20, 'c1s'), throttle_allowed: f(false, 'c1t'), min_age: f(0, 'c1a') },
      { class: 2, max_watts: f(750, 'c2w'), max_assisted_speed_mph: f(20, 'c2s'), throttle_allowed: f(true, 'c2t'), min_age: f(0, 'c2a') },
      { class: 3, max_watts: f(750, 'c3w'), max_assisted_speed_mph: f(28, 'c3s'), throttle_allowed: f(false, 'c3t'), min_age: f(16, 'c3a') },
    ],
    moped: {
      max_speed_mph: f(30, 'mps'),
      max_watts: f(4476, 'mpw'),
      registration_required: f(true, 'mpr'),
      license_required: f(true, 'mpl'),
      min_age: f(16, 'mpa'),
    },
    motorcycle: {
      registration_required: f(true, 'mcr'),
      license_required: f(true, 'mcl'),
      insurance_required: f(true, 'mci'),
      min_age: f(16, 'mca'),
    },
    where_allowed: {
      ebike_class_1: places(true, true, true, true, true),
      ebike_class_2: places(true, true, true, true, true),
      ebike_class_3: places(true, true, true, true, true),
      moped: places(true, false, false, false, true),
      motorcycle: places(true, false, false, false, true),
      off_highway: places(false, false, false, true, true),
    },
    off_highway: {
      label: 'off-highway vehicle',
      registration_required: f(true, 'ohvreg'),
      registration_name: 'a Testland OHV sticker',
      min_age: { value: null, source: 'https://example.test/ohvage' },
    },
    enforcement_notes: [{ text: 'Testland police ticketed riders on paths.', source: 'https://example.test/news', date: '2026-01-01' }],
  };
}

export const sampleLaw: StateLaw = makeSampleLaw();
