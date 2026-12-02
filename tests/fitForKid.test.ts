// The fit-for-a-kid line (Cy, Dec 1): when a bike's specs are past every e-bike class the state
// has, the answer opens with a plain read that it's a poor choice for a kid, before the legal
// detail. Written by plain code from the specs and the state's e-bike limits, never by the AI.
import { expect, test } from 'vitest';
import { fitForKid } from '@/lib/fitForKid';
import { makeSampleLaw, sampleLaw } from './fixtures/law-co-sample';
import { makeSpecs } from './fixtures/specs';

test('a real class 1 or 2 e-bike gets no line', () => {
  expect(fitForKid(makeSpecs(), sampleLaw)).toBeNull();
});

test('a class 3 at exactly 28 mph and 750 W gets no line', () => {
  expect(fitForKid(makeSpecs({ max_speed_mph: 28, motor_watts: 750 }), sampleLaw)).toBeNull();
});

test('row 10, the Nireeka Spectrx: pedals, 4,000 W, 50 mph → a poor choice, by its speed', () => {
  const f = fitForKid(makeSpecs({ model: 'Nireeka Spectrx', has_pedals: true, motor_watts: 4000, max_speed_mph: 50 }), sampleLaw)!;
  expect(f.title).toBe('A poor choice for a kid');
  expect(f.text).toBe(
    "It can reach 50 mph. The fastest e-bike Testland allows tops out at 28 mph, so whatever the listing calls it, this is closer to a motorcycle than a bicycle.",
  );
});

test('a pedal-less e-moto gets the line too', () => {
  const f = fitForKid(makeSpecs({ has_pedals: false, motor_watts: 6000, max_speed_mph: 50, off_road_only: true }), sampleLaw);
  expect(f?.title).toBe('A poor choice for a kid');
});

test('the highest speed in any mode decides, not the advertised one', () => {
  const f = fitForKid(makeSpecs({ advertised_speed_mph: 20, max_speed_mph: 35, unlockable: true }), sampleLaw)!;
  expect(f.text).toMatch(/^It can reach 35 mph\./);
});

test('speed unknown but motor over every cap → the line by its motor', () => {
  const f = fitForKid(makeSpecs({ max_speed_mph: null, motor_watts: 3000 }), sampleLaw)!;
  expect(f.text).toBe(
    "Its motor is rated at 3,000 watts. E-bikes in Testland top out at 750, so whatever the listing calls it, this is closer to a motorcycle than a bicycle.",
  );
});

test('only peak watts over the cap → no line (the cap is on the rated motor)', () => {
  expect(fitForKid(makeSpecs({ motor_watts: 750, peak_watts: 1500 }), sampleLaw)).toBeNull();
});

test('speed and motor both unknown → no line, never a guess', () => {
  expect(fitForKid(makeSpecs({ max_speed_mph: null, motor_watts: null }), sampleLaw)).toBeNull();
});

test('a state with no wattage cap on a class → the motor alone never triggers it', () => {
  const law = makeSampleLaw();
  law.ebike_classes[2].max_watts.value = 'none';
  expect(fitForKid(makeSpecs({ max_speed_mph: null, motor_watts: 3000 }), law)).toBeNull();
});

test('a state with no e-bike speed limits on file → no line', () => {
  const law = makeSampleLaw();
  law.ebike_classes = [];
  expect(fitForKid(makeSpecs({ max_speed_mph: 50 }), law)).toBeNull();
});
