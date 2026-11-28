// The Clerk's model names land on the right catalog entries, and variants merge only when they agree.
import { expect, test } from 'vitest';
import { entryFromClerk, mergeVariants, type ClerkEntry } from '@/scripts/catalog-from-clerk';

const clerk = (model: string, specs: ClerkEntry['specs'] = {}): ClerkEntry => ({ model, maker_sites: ['https://maker.example'], specs });

test.each([
  ['Scott Strike eRide 910', 'Scott Strike eRide'],
  ['Scott Strike 20', 'Scott Strike 20'],
  ['Scott Strike 30', 'Scott Strike 30'],
  ['E Ride Pro SS 2.0', 'E Ride Pro SS 2.0'],
  ['Nireeka Spectrx Plus', 'Nireeka Spectrx'],
  ['SUPER73-Z Adventure Series', 'Super73 Z Adventure Series'],
  ['SUPER73-R Brooklyn SE', 'Super73-R'],
  ['Talaria XXX (X3)', 'Talaria XXX (X3)'],
  ['Talaria Sting R MX4', 'Talaria Sting R MX4'],
  ['Sur-Ron Light Bee X', 'Sur-Ron Light Bee X'],
  ['Sur-Ron Hyper Bee', 'Sur-Ron Hyper Bee'],
  ['Segway Dirt eBike X260', 'Segway Dirt eBike X260'],
  ['Rad Power Bikes RadRover 6 Plus', 'Rad Power Bikes RadRover'],
  ['Trek Allant+ 8S', 'Trek Allant+ 8s'],
])('%s → %s', (from, to) => expect(entryFromClerk(clerk(from)).model).toBe(to));

test('variants that agree on every deciding fact merge, with both names as aliases', () => {
  const w = { motor_watts: { value: 750, url: 'https://maker.example/a', quote: 'Motor | 750w nominal' } };
  const merged = mergeVariants([entryFromClerk(clerk('SUPER73-R Brooklyn SE', w)), entryFromClerk(clerk('SUPER73-R Adventure Series SE', w))], ['SUPER73-R Brooklyn SE', 'SUPER73-R Adventure Series SE']);
  expect(merged).toHaveLength(1);
  expect(merged[0].aliases).toEqual(expect.arrayContaining(['SUPER73-R Brooklyn SE', 'SUPER73-R Adventure Series SE']));
});

test('variants that disagree on a deciding fact stop the merge', () => {
  const a = entryFromClerk(clerk('Nireeka Spectrx Plus', { max_speed_mph: { value: 50, url: 'https://maker.example/p', quote: '50 mph' } }));
  const b = entryFromClerk(clerk('Nireeka Spectrx Fat', { max_speed_mph: { value: 45, url: 'https://maker.example/f', quote: '45 mph' } }));
  expect(() => mergeVariants([a, b], ['Nireeka Spectrx Plus', 'Nireeka Spectrx Fat'])).toThrow(/max_speed_mph/);
});
