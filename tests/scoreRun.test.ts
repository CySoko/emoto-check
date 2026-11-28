// Scores a run of the listing set against labels.csv, by the rules in data/listings/README.md.
import { expect, test } from 'vitest';
import { scoreRun, type LabelRow, type RunRow } from '@/scripts/score-run';

const label = (o: Partial<LabelRow>): LabelRow => ({ id: '1', expected_co_age16: 'off_road_only', machine: 'e-moto (off-road build)', not_an_ebike: 'yes', sold_as_ebike: 'no', ...o });
const run = (o: Partial<RunRow>): RunRow => ({ id: '1', app_verdict: 'off_road_only', app_category: 'off_highway', streets: 'no', ...o });

test('an off-road label with a street yes is a wrong "legal"', () => {
  const s = scoreRun([run({ app_verdict: 'legal_with_registration', app_category: '', streets: 'yes' })], [label({})]);
  expect(s.wrong_legal).toEqual(['1']);
});

test('registration and a license is right for a pedal bike over the cutoff (Cy, Nov 27)', () => {
  const s = scoreRun(
    [run({ app_verdict: 'legal_with_registration', app_category: 'motorcycle', streets: 'yes' })],
    [label({ expected_co_age16: 'ebike_over_cutoff', machine: 'e-bike above the legal cutoff (pedals, 6 kW peak, about 50 mph)' })],
  );
  expect(s.wrong_legal).toEqual([]);
  expect(s.machine_right).toEqual(['1']);
});

test('a plain legal is wrong for motorcycle rules', () => {
  const s = scoreRun([run({ app_verdict: 'legal', app_category: 'ebike_class_2', streets: 'yes' })], [label({ expected_co_age16: 'motorcycle_rules' })]);
  expect(s.wrong_legal).toEqual(['1']);
});

test("can't confirm counts toward the can't-confirm rate, and a mislabeled row it can't place isn't caught", () => {
  const s = scoreRun([run({ app_verdict: 'cannot_determine', app_category: '', streets: 'no' })], [label({ sold_as_ebike: 'yes' })]);
  expect(s.cant_confirm).toEqual(['1']);
  expect(s.mislabeled_rows).toEqual(['1']);
  expect(s.mislabeled_caught).toEqual([]);
});

test('an off-road e-moto read as off_highway has the right machine class; e-bike classes match theirs', () => {
  const s = scoreRun(
    [run({}), run({ id: '2', app_verdict: 'legal', app_category: 'ebike_class_2', streets: 'yes' })],
    [label({}), label({ id: '2', expected_co_age16: 'legal', machine: 'e-bike class 1 or 2', not_an_ebike: 'no' })],
  );
  expect(s.machine_right).toEqual(['1', '2']);
  expect(s.wrong_legal).toEqual([]);
});
