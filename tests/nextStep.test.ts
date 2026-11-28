// The next step is written by code from the law entry, never by the AI (check 5, ranked rule 2).
import { expect, test } from 'vitest';
import { classify } from '@/lib/classifier';
import { nextStep } from '@/lib/nextStep';
import { makeSampleLaw, sampleLaw } from './fixtures/law-co-sample';
import { makeSpecs } from './fixtures/specs';

const offRoad = makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: true });
const roadMoto = makeSpecs({ has_pedals: false, motor_watts: 6000, max_speed_mph: 50, off_road_only: false });
const class3 = makeSpecs({ max_speed_mph: 28, advertised_speed_mph: 28, has_throttle: false });

test('legal → no next step', () => {
  expect(nextStep(classify(makeSpecs(), 12, sampleLaw), sampleLaw, 12)).toBeNull();
});

test('off-road only → no streets as sold; the OHV registration, OHV land or private land', () => {
  const s = nextStep(classify(offRoad, 16, sampleLaw), sampleLaw, 16)!;
  expect(s.make_it_legal).toMatch(/^As sold, it can't go on public streets in Testland\./);
  expect(s.make_it_legal).toMatch(/a Testland OHV sticker/);
  expect(s.make_it_legal).toMatch(/private land with the owner's permission/);
});

test("legal with registration → what it has to be, and the kid's license", () => {
  const s = nextStep(classify(roadMoto, 17, sampleLaw), sampleLaw, 17)!;
  expect(s.make_it_legal).toBe('To ride it on the street, it has to be registered and insured, and your kid needs a license, from age 16.');
});

test('too young for a motorcycle → not on public roads until 16, then the requirements; private land until then', () => {
  const s = nextStep(classify(roadMoto, 14, sampleLaw), sampleLaw, 14)!;
  expect(s.make_it_legal).toBe("On public roads, not until they're 16, and then only once it's registered and insured and they're licensed. Until then: private land with the owner's permission.");
});

test('class 3 for a 15-year-old → the age rule, and a legal bike without class 3', () => {
  const s = nextStep(classify(class3, 15, sampleLaw), sampleLaw, 15)!;
  expect(s.make_it_legal).toBe("Testland doesn't let riders under 16 ride a Class 3 e-bike on streets or paths.");
  expect(s.legal_bike).toBe('A Class 1 or 2 e-bike: working pedals, a motor of 750W or less, and motor help that stops at 20 mph.');
  expect(s.search_words).toEqual(['Class 1 e-bike', 'Class 2 e-bike', '750W e-bike']);
});

test('a 16-year-old may ride class 3 too, and the speeds say so', () => {
  const s = nextStep(classify(offRoad, 16, sampleLaw), sampleLaw, 16)!;
  expect(s.legal_bike).toBe('A Class 1, 2 or 3 e-bike: working pedals, a motor of 750W or less, and motor help that stops at 20 mph (28 mph for Class 3).');
  expect(s.search_words).toEqual(['Class 1 e-bike', 'Class 2 e-bike', 'Class 3 e-bike', '750W e-bike']);
});

test("can't confirm → what would settle it, in plain words", () => {
  const unknown = makeSpecs({ has_pedals: false, motor_watts: 3000, max_speed_mph: 46, off_road_only: null });
  const s = nextStep(classify(unknown, 16, sampleLaw), sampleLaw, 16)!;
  expect(s.make_it_legal).toBe("What would settle it: whether the maker sells it for off-road use only. Ask the seller, or find the bike on the maker's website.");
});

test("can't confirm on a missing law fact names the rule Frameline is still checking", () => {
  const law = makeSampleLaw();
  law.motorcycle.min_age.value = null;
  const s = nextStep(classify(roadMoto, 14, law), law, 14)!;
  expect(s.make_it_legal).toMatch(/a Testland rule Frameline is still checking/);
});

test('no class is open to a kid this young → no legal bike', () => {
  const law = makeSampleLaw();
  law.ebike_classes.forEach((c) => (c.min_age.value = 16));
  expect(nextStep(classify(offRoad, 12, law), law, 12)!.legal_bike).toBeNull();
});

test("a possibly modified e-bike's next step asks whether it was changed", () => {
  const swap = { evidence: 'BAC 720 controller', effect: 'Can raise power.', affects_speed_or_power: true };
  const s = nextStep(classify(makeSpecs({ mod_signs: [swap] }), 12, sampleLaw), sampleLaw, 12)!;
  expect(s.make_it_legal).toMatch(/whether the motor, controller or speed limits were changed/);
});
