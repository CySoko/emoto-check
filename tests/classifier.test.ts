import { expect, test } from 'vitest';
import { classify } from '@/lib/classifier';
import { makeSampleLaw, sampleLaw } from './fixtures/law-co-sample';
import type { BikeSpecs } from '@/lib/types';

const makeSpecs = (o: Partial<BikeSpecs> = {}): BikeSpecs => ({
  model: 'Test Bike',
  source: 'page',
  is_electric_two_wheeler: true,
  motor_watts: 750,
  peak_watts: null,
  max_speed_mph: 20,
  advertised_speed_mph: 20,
  unlockable: false,
  has_pedals: true,
  has_throttle: true,
  weight_lbs: 60,
  missing: [],
  mismatches: [],
  claimed_model: null,
  photo_model: null,
  model_mismatch: null,
  mod_signs: [],
  ...o,
});

test('class 2 e-bike, 12-year-old → legal, ebike_class_2', () => {
  const r = classify(makeSpecs(), 12, sampleLaw);
  expect(r.category).toBe('ebike_class_2');
  expect(r.verdict).toBe('legal');
});

test('class 3, 15-year-old → not_legal, public places false', () => {
  const r = classify(makeSpecs({ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false }), 15, sampleLaw);
  expect(r.category).toBe('ebike_class_3');
  expect(r.verdict).toBe('not_legal');
  expect(r.where_ride.streets).toBe(false);
  expect(r.where_ride.bike_lanes).toBe(false);
  expect(r.where_ride.bike_paths).toBe(false);
  expect(r.where_ride.trails).toBe(false);
});

test('class 3, 16-year-old → legal', () => {
  const r = classify(makeSpecs({ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false }), 16, sampleLaw);
  expect(r.verdict).toBe('legal');
});

test('unlockable bike classifies by max speed', () => {
  const r = classify(makeSpecs({ advertised_speed_mph: 20, max_speed_mph: 47, motor_watts: 2000, unlockable: true }), 16, sampleLaw);
  expect(r.category).toBe('motorcycle');
  expect(r.unlock_flag).toBe(true);
});

test('motorcycle, 14-year-old → private_land_only', () => {
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false }), 14, sampleLaw);
  expect(r.verdict).toBe('private_land_only');
  expect(r.where_ride.private_land).toBe(true);
  expect(r.where_ride.streets).toBe(false);
});

test('motorcycle, 17-year-old → legal_with_registration', () => {
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false }), 17, sampleLaw);
  expect(r.verdict).toBe('legal_with_registration');
});

test('moped: 1500W, 28 mph, no pedals → moped', () => {
  const r = classify(makeSpecs({ max_speed_mph: 28, motor_watts: 1500, has_pedals: false }), 17, sampleLaw);
  expect(r.category).toBe('moped');
});

test('missing max speed → cannot_determine', () => {
  const r = classify(makeSpecs({ max_speed_mph: null }), 14, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('max_speed_mph');
});

test('pedals unknown on a would-be e-bike → cannot_determine', () => {
  const r = classify(makeSpecs({ has_pedals: null }), 14, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('has_pedals');
});

test('null law fact → cannot_determine', () => {
  const law = makeSampleLaw();
  law.motorcycle.min_age.value = null;
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false }), 14, law);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('motorcycle.min_age');
});

test('same input twice gives deep-equal output', () => {
  const s = makeSpecs({ max_speed_mph: 47, motor_watts: 2000 });
  expect(classify(s, 15, sampleLaw)).toEqual(classify(s, 15, sampleLaw));
});

test('every reason on a legal result has a law_source', () => {
  const r = classify(makeSpecs(), 12, sampleLaw);
  expect(r.reasons.length).toBeGreaterThan(0);
  r.reasons.forEach((x) => expect(x.law_source).toMatch(/^http/));
});
