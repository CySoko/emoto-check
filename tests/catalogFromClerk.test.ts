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
  // Batch E (Nov 29)
  ['Razor MX650 Dirt Rocket', 'Razor MX650 Dirt Rocket'],
  ['Razor MX500 Dirt Rocket', 'Razor MX500 Dirt Rocket'],
  ['Coleman EVB200 electric mini bike', 'Coleman EVB200'],
  ['Aventon Sinch.2', 'Aventon Sinch.2'],
  ['Aventon Aventure.2', 'Aventon Aventure.2'],
  ['Ariel Rider Grizzly (current US model: Grizzly 72V PPB)', 'Ariel Rider Grizzly 72V PPB'],
  ['Ariel Rider Grizzly (earlier model: Grizzly 52V dual-motor AWD, pre-2026)', 'Ariel Rider Grizzly 52V'],
  ['Engwe EP-2 Pro', 'Engwe EP-2 Pro'],
  // Batch C (Nov 29)
  ['Talaria XXX (also sold as Talaria X3); current version is the xXx PRO / XXX Pro', 'Talaria XXX (X3)'],
  ['Sur-Ron Ultra Bee (current US model: Ultra Bee X HP 2026)', 'Sur-Ron Ultra Bee'],
  ['Arctic Leopard XE Pro S', 'Arctic Leopard XE Pro S'],
  ['EBOX 3.0 MX (EBOX 3 MX 72V)', 'EBOX 3 MX'],
  ['Yozma IN 10 Pro', 'Yozma IN 10 Pro'],
  ['Yozma IN 10', 'Yozma IN 10'],
  ['E Ride Pro Mini R (also listed as E Ride Pro Mini)', 'E Ride Pro Mini R'],
  ['Tuttio Soleil01 GB electric dirt bike (Glacier Blue edition of the Soleil01)', 'Tuttio Soleil01 GB'],
  // Batch D (Nov 29)
  ['Ride1Up Revv 1', 'Ride1Up Revv 1'],
  ['Super73-S2 SE', 'Super73-S2 SE'],
  ['Super73-S2 (plain S2 / S2 Core)', 'Super73-S2'],
  ['Super73-S2 Laguna', 'Super73-S2 Laguna'],
  ['Super73-ZX', 'Super73-ZX'],
  ['Lectric XP4 750', 'Lectric XP4 750'],
  ['Lectric XP 3.0', 'Lectric XP 3.0'],
  ['Solé e-24', 'Solé e-24'],
  ['Elby S2', 'Elby S2'],
  ['REI Co-op Cycles Generation e1.1', 'REI Co-op Generation e1.1'],
])('%s → %s', (from, to) => expect(entryFromClerk(clerk(from)).model).toBe(to));

// Names the Clerk listed that belong to a different version (a road version, another trim): not aliases.
test.each([
  ['Talaria XXX (also sold as Talaria X3); current version is the xXx PRO / XXX Pro', ['xXx PRO MX', 'XXX Pro'], ['xXx PRO L1E', 'xXx L1E']],
  ['Sur-Ron Ultra Bee (current US model: Ultra Bee X HP 2026)', ['Ultra Bee X HP 2026', 'Ultra Bee'], ['Ultra Bee R (non-US road version)']],
  ['Arctic Leopard XE Pro S', ['XE PRO S', 'XE PRO S Enduro'], ['XE PRO R', 'XE PRO R L3E', 'XE L1E-B', 'X·E']],
  ['Tuttio Soleil01 GB electric dirt bike (Glacier Blue edition of the Soleil01)', ['Soleil01 GB', 'Soleil01 Glacier Blue'], ['Soleil 01', 'Tuttio Soleil01 Dirt Bike', 'Soleil01 LO', 'Soleil01 GB Pro', 'Soleil01 Pro', 'Soleil01 Plus', 'Soleil01 Electric Mini Bike']],
  ['Ride1Up Revv 1', ['Revv 1', 'Revv1 FS', 'Revv1 HT'], ['Revv1 DRT', 'Revv 1 DRT', 'Revv1 EVO']],
  ['Super73-S2 SE', ['SUPER73-S2 SE', 'Super73-S2 Special Edition'], ['SUPER73-S2', 'SPECIAL EDITION (trim)']],
  ['Super73-S2 (plain S2 / S2 Core)', ['SUPER73-S2', 'SUPER73-S2 CORE'], ['CORE MODEL']],
  ['Super73-S2 Laguna', ['SUPER73-S2 Laguna'], ['LAGUNA']],
  ['Super73-ZX', ['SUPER73-ZX', 'SUPER73-ZX SE'], ['CORE', 'SPECIAL EDITION']],
  ['Lectric XP4 750', ['XP4 750', 'XP4 750 Step-Thru'], ['XP4', 'XP4 750 Limited Edition', 'XP4 LE']],
  ['Elby S2', [], ['S2', 'S2 SPEED', 'S2 User Guide']],
  ['REI Co-op Cycles Generation e1.1', ['Generation e1.1', 'Co-op Cycles Generation e1.1'], ['Generation e']],
])('%s keeps its own names and drops the other versions', (model, kept, dropped) => {
  const e = entryFromClerk({ ...clerk(model), names_the_maker_uses: [...kept, ...dropped] });
  for (const k of kept) expect(e.aliases).toContain(k);
  for (const d of dropped) expect(e.aliases).not.toContain(d);
});

// Ariel Rider calls its 2026 72V PPB just "Grizzly" too, but most used Grizzlys are the older 52V:
// a bare "Grizzly" must not land on either model.
test('a maker name that fits two models is dropped as an alias', () => {
  const e = entryFromClerk({ ...clerk('Ariel Rider Grizzly (current US model: Grizzly 72V PPB)'), names_the_maker_uses: ['Grizzly 72V PPB', 'Grizzly'] });
  expect(e.aliases).toContain('Grizzly 72V PPB');
  expect(e.aliases).not.toContain('Grizzly');
  expect(e.aliases).not.toContain('Ariel Rider Grizzly');
});

// The Clerk sometimes writes "Linked from the product page." without the URL; that page is the entry's own maker page.
test('a maker PDF "linked from the product page" names that page', () => {
  const e = entryFromClerk({
    ...clerk('Coleman EVB200 electric mini bike'),
    maker_sites: ['https://colemanpowersportsusa.com'],
    specs: {
      max_speed_mph: { value: 25, url: 'https://colemanpowersportsusa.com/products/evb200-lithium-minibike', quote: 'Max Speed | 25 mph' },
      off_road_only: { value: true, url: 'https://cdn.shopify.com/s/files/1/x/Owner_Manual_EVB200.pdf', quote: 'it is not allowed to drive on public roads', note: 'Section 7.3. Linked from the product page.', via: 'screenshot' },
    },
  });
  expect(e.specs.off_road_only.quotes?.[0].linked_from).toBe('https://colemanpowersportsusa.com/products/evb200-lithium-minibike');
});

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
