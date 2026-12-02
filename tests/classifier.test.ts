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
  off_road_only: null,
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
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false, off_road_only: false }), 14, sampleLaw);
  expect(r.verdict).toBe('private_land_only');
  expect(r.where_ride.private_land).toBe(true);
  expect(r.where_ride.streets).toBe(false);
});

test('motorcycle, 17-year-old → legal_with_registration', () => {
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false, off_road_only: false }), 17, sampleLaw);
  expect(r.verdict).toBe('legal_with_registration');
});

test('moped: 1500W, 28 mph, no pedals → moped', () => {
  const r = classify(makeSpecs({ max_speed_mph: 28, motor_watts: 1500, has_pedals: false, off_road_only: false }), 17, sampleLaw);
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
  const r = classify(makeSpecs({ max_speed_mph: 50, motor_watts: 6000, has_pedals: false, off_road_only: false }), 14, law);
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

// Nov 4: decide without nominal watts when the answer is the same either way
test('no pedals, watts unknown, 14-year-old → private_land_only (moped or motorcycle, same answer)', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: null, peak_watts: 6000, max_speed_mph: 25, off_road_only: false }), 14, sampleLaw);
  expect(r.verdict).toBe('private_land_only');
  expect(r.category).toBeNull();
  expect(r.where_ride.streets).toBe(false);
  expect(r.where_ride.private_land).toBe(true);
});

test('no pedals, watts unknown, answers differ → cannot_determine with motor_watts', () => {
  const law = makeSampleLaw();
  law.moped.registration_required.value = false;
  law.moped.license_required.value = false;
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: null, max_speed_mph: 25, off_road_only: false }), 17, law);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('motor_watts');
});

test('over every e-bike speed limit → not an e-bike even with unknown watts', () => {
  const r = classify(makeSpecs({ motor_watts: null, max_speed_mph: 50, has_pedals: true }), 14, sampleLaw);
  expect(r.verdict).toBe('private_land_only');
});

test('moped with no speed cap in the definition ("none")', () => {
  const law = makeSampleLaw();
  law.moped.max_speed_mph.value = 'none';
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 45, off_road_only: false }), 17, law);
  expect(r.category).toBe('moped');
});

test('where_ride for an undecided category is allowed only where both allow', () => {
  const law = makeSampleLaw();
  law.where_allowed.moped.bike_lanes.value = true; // motorcycle bike_lanes stays false
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: null, max_speed_mph: 25, off_road_only: false }), 17, law);
  expect(r.verdict).toBe('legal_with_registration');
  expect(r.where_ride.bike_lanes).toBe(false);
  expect(r.where_ride.streets).toBe(true);
});

// Schema extension for states like NJ where e-bikes need registration/license
test('e-bike class that requires registration → legal_with_registration when age ok', () => {
  const law = makeSampleLaw();
  law.ebike_classes[1].registration_required = { value: true, source: 'https://example.test/reg' };
  law.ebike_classes[1].license_required = { value: true, source: 'https://example.test/lic' };
  law.ebike_classes[1].label = 'motorized bicycle';
  const r = classify(makeSpecs(), 16, law);
  expect(r.verdict).toBe('legal_with_registration');
  expect(r.reasons[0].text).toMatch(/motorized bicycle/);
});

test('e-bike class with no wattage cap ("none")', () => {
  const law = makeSampleLaw();
  law.ebike_classes.forEach((c) => (c.max_watts.value = 'none'));
  const r = classify(makeSpecs({ motor_watts: 1500 }), 12, law);
  expect(r.category).toBe('ebike_class_2');
});

// Nov 27 (check 3): a pedal-less e-moto built for off-road use gets the state's off-highway answer.
const offRoadMoto = makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: true });

test('off-road e-moto → off_road_only, off_highway category, no streets, trails only with the OHV registration', () => {
  const r = classify(offRoadMoto, 17, sampleLaw);
  expect(r.verdict).toBe('off_road_only');
  expect(r.category).toBe('off_highway');
  expect(r.where_ride).toEqual({ streets: false, bike_lanes: false, bike_paths: false, trails: true, private_land: true });
  expect(r.where_conditions.trails).toMatch(/a Testland OHV sticker/);
  expect(r.reasons.some((x) => x.law_source === sampleLaw.where_allowed.off_highway.streets.source)).toBe(true);
  expect(r.reasons.some((x) => x.law_source === sampleLaw.off_highway.registration_required.source)).toBe(true);
});

test('off-road e-moto gets the same answer at 12 and 17 when the state sets no off-highway age', () => {
  expect(classify(offRoadMoto, 12, sampleLaw).where_ride).toEqual(classify(offRoadMoto, 17, sampleLaw).where_ride);
});

test("off-road e-moto, kid under the state's off-highway minimum age → trails no, \"Not until they're 14\"", () => {
  const law = makeSampleLaw();
  law.off_highway.min_age.value = 14;
  const r = classify(offRoadMoto, 12, law);
  expect(r.verdict).toBe('off_road_only');
  expect(r.where_ride.trails).toBe(false);
  expect(r.where_conditions.trails).toMatch(/Not until they're 14/);
});

test('pedals unknown but sold off-road only, too fast for an e-bike → off_road_only', () => {
  const r = classify(makeSpecs({ has_pedals: null, motor_watts: null, max_speed_mph: 50, off_road_only: true }), 16, sampleLaw);
  expect(r.verdict).toBe('off_road_only');
});

test('pedal-less e-moto, off-road status unknown → cannot_determine, never a street Yes', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: null }), 16, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('off_road_only');
  expect(r.where_ride.streets).toBe(false);
  expect(r.where_ride.bike_lanes).toBe(false);
  expect(r.where_ride.private_land).toBe(true);
  expect(r.where_conditions.streets).toMatch(/built it for the road/);
  expect(r.where_conditions.trails).toMatch(/^If it's an off-highway vehicle: [a-z]/);
});

// Dec 1 (Cy): a pedal-less e-moto nobody calls "off-road only" gets the off-road answer when the listing's
// photos or title show a dirt-bike build. "They would be illegal unless off-road."
test('pedal-less e-moto built like a dirt bike, off-road status unstated → off_road_only (Cy, Dec 1)', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: null, dirt_bike_build: true, build_evidence: 'Knobby tires, motocross bodywork, no headlight, mirrors or plate.' }), 16, sampleLaw);
  expect(r.verdict).toBe('off_road_only');
  expect(r.category).toBe('off_highway');
  expect(r.where_ride.streets).toBe(false);
  expect(r.missing_facts).toEqual([]);
  expect(r.reasons[0].text).toMatch(/built like a dirt bike/);
  expect(r.reasons[0].text).toMatch(/Knobby tires/);
});

test('pedal-less e-moto with road equipment, off-road status unstated → still cannot_determine', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: null, dirt_bike_build: false }), 16, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.where_ride.streets).toBe(false);
});

test('dirt-bike build never overrides a maker or seller who says street legal', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 6000, max_speed_mph: 50, off_road_only: false, dirt_bike_build: true }), 17, sampleLaw);
  expect(r.verdict).toBe('legal_with_registration');
});

test('dirt-bike build does not touch a pedal e-bike', () => {
  const r = classify(makeSpecs({ dirt_bike_build: true }), 12, sampleLaw);
  expect(r.verdict).toBe('legal');
});

test('pedals and off-road status both unknown at 50 mph → cannot_determine, streets not true', () => {
  const r = classify(makeSpecs({ has_pedals: null, motor_watts: null, max_speed_mph: 50, off_road_only: null }), 16, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.where_ride.streets).not.toBe(true);
});

test('no pedals, street legal per the seller or maker, 17 → legal_with_registration with the condition on streets', () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 6000, max_speed_mph: 50, off_road_only: false }), 17, sampleLaw);
  expect(r.verdict).toBe('legal_with_registration');
  expect(r.where_ride.streets).toBe(true);
  expect(r.where_conditions.streets).toMatch(/registered/);
  expect(r.where_conditions.streets).toMatch(/licensed/);
});

test('pedal bike over the cutoff, 16 → registration and a license, shown as the street condition (Cy, Nov 27)', () => {
  const r = classify(makeSpecs({ has_pedals: true, motor_watts: null, max_speed_mph: 50, off_road_only: null }), 16, sampleLaw);
  expect(r.verdict).toBe('legal_with_registration');
  expect(r.where_conditions.streets).toMatch(/registered/);
  expect(r.where_conditions.streets).toMatch(/licensed/);
});

test('state without off-highway facts → cannot_determine for an off-road e-moto', () => {
  const law = makeSampleLaw();
  law.where_allowed.off_highway.streets.value = null;
  const r = classify(offRoadMoto, 17, law);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('where_allowed.off_highway.streets');
});

test("class 3 for a 15-year-old: public places no, \"Not until they're 16\"", () => {
  const r = classify(makeSpecs({ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false }), 15, sampleLaw);
  expect(r.where_conditions.streets).toMatch(/Not until they're 16/);
});

test('off-road-only flag does not affect a real e-bike', () => {
  const r = classify(makeSpecs({ off_road_only: true }), 12, sampleLaw);
  expect(r.verdict).toBe('legal');
});

test('no where-to-ride cell is Yes or unknown without its condition (check 7)', () => {
  const cases: [Partial<BikeSpecs>, number][] = [
    [{}, 12],
    [{ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false }, 16],
    [{ max_speed_mph: 50, motor_watts: 6000, has_pedals: false, off_road_only: false }, 14],
    [{ max_speed_mph: 50, motor_watts: 6000, has_pedals: false, off_road_only: false }, 17],
    [{ has_pedals: false, motor_watts: null, max_speed_mph: 25, off_road_only: false }, 17],
    [{ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: true }, 12],
    [{ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: null }, 16],
    [{ has_pedals: true, motor_watts: null, max_speed_mph: 50 }, 16],
  ];
  for (const [o, age] of cases) {
    const r = classify(makeSpecs(o), age, sampleLaw);
    for (const p of ['streets', 'bike_lanes', 'bike_paths', 'trails', 'private_land'] as const)
      if (r.where_ride[p] !== false) expect(r.where_conditions[p], `${JSON.stringify(o)} @${age}: ${p}`).toBeTruthy();
  }
});

// Nov 27 (rule 1, the beautiful edge case): mods are signs, not proof, but a sign that can raise speed
// or power means a stock e-bike spec can't settle a plain "legal" (C.R.S. 42-1-102(28.5)(b)(I)).
const controllerSwap = { evidence: 'BAC 720 controller', effect: 'A new controller can raise power and top speed.', affects_speed_or_power: true };
test('e-bike by its stock specs, but a change that can raise speed or power → cannot_determine, never legal', () => {
  const r = classify(makeSpecs({ mod_signs: [controllerSwap] }), 12, sampleLaw);
  expect(r.verdict).toBe('cannot_determine');
  expect(r.missing_facts).toContain('modified');
  expect(r.where_ride.streets).not.toBe(true);
  expect(r.where_conditions.streets).toMatch(/still stock/);
  expect(r.reasons.some((x) => /BAC 720 controller/.test(x.text))).toBe(true);
});

test("a change that can't affect speed (new grips) leaves a legal e-bike legal", () => {
  const grips = { evidence: 'new grips', effect: 'Comfort only.', affects_speed_or_power: false };
  expect(classify(makeSpecs({ mod_signs: [grips] }), 12, sampleLaw).verdict).toBe('legal');
});

test("speed mods don't change an off-road e-moto's answer", () => {
  const r = classify(makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: true, mod_signs: [controllerSwap] }), 16, sampleLaw);
  expect(r.verdict).toBe('off_road_only');
});

// Nov 29 (Cy): bolt-on pedals don't make an off-road-only e-moto an e-bike. Talaria's US distributor:
// "fitting pedals does not make this vehicle a bicycle or an e-bike, and does not make it street legal."
test('an off-road-only e-moto with bolt-on pedals still gets the off-highway answer', () => {
  const r = classify(makeSpecs({ has_pedals: true, off_road_only: true, max_speed_mph: 46.6, advertised_speed_mph: 20, motor_watts: 2500, has_throttle: null }), 16, sampleLaw);
  expect(r.verdict).toBe('off_road_only');
  expect(r.category).toBe('off_highway');
  expect(r.where_ride.streets).toBe(false);
  expect(r.reasons[0].text).toMatch(/pedals don't change that/);
});

test('a pedal bike within the e-bike limits stays an e-bike even if its maker calls it off-road only', () => {
  const r = classify(makeSpecs({ has_pedals: true, off_road_only: true, max_speed_mph: 20, motor_watts: 250, has_throttle: false }), 16, sampleLaw);
  expect(r.category).toBe('ebike_class_1');
  expect(r.verdict).toBe('legal');
});

// Nov 29 (Cy): a 28 mph setting that keeps the throttle on fits no class (Class 3 is pedal-assist only), so it
// isn't an e-bike: registration and a license, with the reason in plain words.
test('a throttle bike with a 28 mph mode fits no class, and the reason says why', () => {
  const r = classify(makeSpecs({ has_pedals: true, has_throttle: true, max_speed_mph: 28, advertised_speed_mph: 20, unlockable: true, motor_watts: 750 }), 16, sampleLaw);
  expect(r.category).not.toMatch(/^ebike/);
  expect(r.reasons[0].text).toMatch(/throttle/);
  expect(r.reasons[0].text).toMatch(/only while the rider pedals/);
});
