// The real catalog (check 12): every model in the test set, maker specs with their exact text.
import { expect, test } from 'vitest';
import { findInCatalog } from '@/lib/catalog';
import catalog from '@/data/catalog.json';
import type { CatalogEntry } from '@/lib/types';

const cat = catalog as unknown as CatalogEntry[];

// Names as sellers and the reader wrote them in data/listings (rows 1–21), each with the model it must find.
test.each([
  ['2020 Sur-Ron Light Bee X', /Light Bee X/],
  ['79bike Falcon Pro', /Falcon Pro/],
  ['E Ride Pro 2.0 SS', /E Ride Pro/],
  ['E Ride Pro SS 2.0', /E Ride Pro/],
  ['Mototec 72v 5000w electric dir… (cut off in the log)', /MotoTec/i],
  ['Segway/Surron X260', /X260/],
  ['Sur-Ron Hyper Bee', /Hyper Bee/],
  ['hyperbee', /Hyper Bee/], // the surron.com link's path, when the page can't be read
  ['Nireeka Spectrx', /Spectrx/i],
  ['Scott Strike eRide', /Strike eRide/i],
  ['Rad Power Bikes RadRover', /RadRover/],
  ['Trek Allant+ 8s', /Allant\+ 8s/],
  ['Mackfox X1S', /X1S/i],
  ['Super73 Z Adventure Series LE', /Z Adventure/],
  ['Yozma IN 10', /IN 10/],
])('"%s" finds its model', (name, model) => {
  expect(findInCatalog(name, cat)?.model).toMatch(model);
});

// Blocked (Nov 27): the Clerk couldn't verify any website as Talaria's own (many lookalike "official"
// shops; no Talaria page names a US distributor). Cy to rule on a source before the X3 goes in (check 12).
test.todo('"Talaria XXX" and "Talaria X3" find the Talaria XXX (X3), from a source Cy rules on');

test('a brand alone finds nothing', () => {
  expect(findInCatalog('Surron', cat)).toBeNull();
  expect(findInCatalog('Sur-Ron (exact model not stated)', cat)).toBeNull();
});

test('every spec with a value keeps the exact text it came from', () => {
  for (const e of cat)
    for (const [k, f] of Object.entries(e.specs)) {
      if (!f || f.value == null) continue;
      expect(f.quotes?.[0]?.text, `${e.model}.${k}`).toBeTruthy();
      expect(f.quotes?.[0]?.url, `${e.model}.${k}`).toMatch(/^https?:\/\//);
    }
});

// The maker's own words: on the maker's site, or in a maker document (a manual) that the maker's site links.
test("off-road status, when known, is quoted from the maker's own site or a document it links", () => {
  for (const e of cat) {
    expect(e.maker_sites?.length, e.model).toBeGreaterThan(0);
    const f = e.specs.off_road_only;
    if (f.value == null) continue;
    const host = (u: string) => new URL(u).hostname.replace(/^www\./, '');
    const onMaker = (u?: string) => !!u && e.maker_sites!.some((s) => host(u).endsWith(s.replace(/^www\./, '')));
    expect(f.quotes!.some((q) => onMaker(q.url) || onMaker(q.linked_from)), e.model).toBe(true);
  }
});
