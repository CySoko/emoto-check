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
  ['E Ride Pro 2.0 SS', /^E Ride Pro SS 2\.0$/],
  ['E Ride Pro SS 2.0', /^E Ride Pro SS 2\.0$/],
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
  ['Yozma IN 10', /^Yozma IN 10$/],
  // Listing batch 2 (rows 22–40) and common models, Nov 29
  ['Razor MX650 Dirt Rocket Electric Dirt Bike', /MX650/],
  ['Dirt Rocket MX650', /MX650/],
  ['2026 Colman evb200', /EVB200/],
  ['Aventon Sinch 2', /Sinch\.2/],
  ['Aventon Aventure.2 Step-Through', /Aventure\.2/],
  ['Ariel Rider Grizzly 52V AWD', /Grizzly 52V/],
  ['Engwe EP-2 Pro folding fat tire', /EP-2 Pro/],
  ['2023 Surron Ultra Bee electric dirt bike', /Ultra Bee/],
  ['2025 Arctic Leopard XE Pro S (20kW) - 58 Miles', /XE Pro S/],
  ['EBOX 3.0 MX (ebike)', /EBOX 3 MX/],
  ['Yozma in 10 pro', /^Yozma IN 10 Pro$/],
  ['Like new-E Ride Pro mini Electric Dirt Bike', /Mini R/],
  ['ERIDE MINI R (Luna Cycle)', /Mini R/],
  ['Tuttio soleil 01 GB Electric Dirt bike', /Soleil01 GB/],
  ['2024 Talaria MX4 Sting R', /Sting R MX4/],
  ['Talaria XXX', /XXX \(X3\)/],
  ['Talaria X3', /XXX \(X3\)/],
  ['Talaria XXX (X3), claims 50 mph', /XXX \(X3\)/],
  ['Elby S2 class 1 ebike', /^Elby S2$/],
  ['REI Co-op Generation e1.1', /Generation e1\.1/],
  ['Super 73 s2', /^Super73-S2$/],
  ['SUPER73-S2 SE (official page)', /^Super73-S2 SE$/],
  ['Super73 S2 Laguna', /Laguna/],
  ['Super73 ZX', /^Super73-ZX$/],
  ['Lectric XP4 750W Electric Bike LOW MILES', /^Lectric XP4 750$/],
  ['Lectric XP 3.0 Long-Range', /^Lectric XP 3\.0$/],
  ['Solé e-24 Electric Bike, 750W, 28 mph, Great Condition', /^Solé e-24$/],
  ['Ride1Up Revv 1 FS', /Revv 1/],
])('"%s" finds its model', (name, model) => {
  expect(findInCatalog(name, cat)?.model).toMatch(model);
});

test('a plain "Ariel Rider Grizzly" finds neither Grizzly (the maker reused the name)', () => {
  expect(findInCatalog('Ariel Rider Grizzly', cat)).toBeNull();
});

// Ride1Up sells several bikes (Revv 1, Revv1 DRT, Revv1 EVO and more); the brand alone isn't a model.
test('a brand-only "Ride1up Ebike" finds nothing', () => {
  expect(findInCatalog('Ride1up Ebike', cat)).toBeNull();
});

// Talaria (Nov 29): talaria.cn calls itself Talaria's only official site and names Luna Cycles as its US
// distributor, so the X3 is in (check 12). Its off-road status is quoted from that distributor's page.
test('the Talaria XXX (X3) is sourced from Talaria or the US distributor it names', () => {
  const x3 = findInCatalog('Talaria X3', cat)!;
  expect(x3.maker_sites).toEqual(expect.arrayContaining(['talaria.cn', 'lunacycle.com']));
  expect(x3.specs.off_road_only.value).toBe(true);
});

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
