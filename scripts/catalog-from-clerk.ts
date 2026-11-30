// Turns the Clerk's maker-spec batches (prompt 4 in docs/chrome-prompts.md) into data/catalog.json
// entries. Values and their exact text come only from the Clerk; this script adds canonical model
// names and the spellings sellers use (matching hints, not facts). Values the Clerk left null stay null.
// Usage: npx tsx scripts/catalog-from-clerk.ts <batch.json> [<batch.json> ...]
import fs from 'node:fs';
import type { CatalogEntry, Fact } from '../lib/types';

export type ClerkF = { value: unknown; url?: string; quote?: string; note?: string; via?: string };
export interface ClerkEntry {
  model: string;
  maker?: string;
  maker_sites?: string[];
  model_years?: string;
  names_the_maker_uses?: string[];
  specs: Record<string, ClerkF | undefined>;
  missing?: string[];
  questions_for_cy?: string[];
}

// Specific first: each Clerk model matches one row. `drop` removes maker names that fit more than one model.
const NAMES: { match: RegExp; model: string; aliases: string[]; drop?: RegExp }[] = [
  // Batch E (Nov 29)
  { match: /mx\s*-?\s*650/i, model: 'Razor MX650 Dirt Rocket', aliases: ['Razor MX650', 'Razor Dirt Rocket MX650', 'Dirt Rocket MX650'] },
  { match: /mx\s*-?\s*500/i, model: 'Razor MX500 Dirt Rocket', aliases: ['Razor MX500', 'Razor Dirt Rocket MX500', 'Dirt Rocket MX500'] },
  { match: /evb\s*-?\s*200/i, model: 'Coleman EVB200', aliases: ['Coleman EVB200', 'Colman EVB200', 'Coleman EVB200 Electric Mini Bike'] },
  { match: /sinch/i, model: 'Aventon Sinch.2', aliases: ['Aventon Sinch.2', 'Aventon Sinch 2'] },
  { match: /aventure/i, model: 'Aventon Aventure.2', aliases: ['Aventon Aventure.2', 'Aventon Aventure 2'] },
  { match: /grizzly.*72\s*v|72\s*v\s*ppb/i, model: 'Ariel Rider Grizzly 72V PPB', aliases: ['Ariel Rider Grizzly 72V', 'Ariel Rider Grizzly 72V PPB', 'Grizzly 72V PPB'], drop: /^(ariel\s*rider\s*)?grizzly$/i },
  { match: /grizzly.*52\s*v/i, model: 'Ariel Rider Grizzly 52V', aliases: ['Ariel Rider Grizzly 52V', 'Grizzly 52V', 'Ariel Rider Grizzly 52V AWD'], drop: /^(ariel\s*rider\s*)?grizzly$/i },
  { match: /ep\s*-?\s*2/i, model: 'Engwe EP-2 Pro', aliases: ['Engwe EP-2 Pro', 'Engwe EP2 Pro'] },
  // Batch C (Nov 29); the more specific names come before batch A's E Ride Pro SS and Yozma IN 10
  { match: /ultra\s*bee/i, model: 'Sur-Ron Ultra Bee', aliases: ['Sur-Ron Ultra Bee', 'Surron Ultra Bee', 'Sur Ron Ultra Bee'], drop: /ultra\s*bee\s*r\b/i },
  { match: /arctic\s*leopard|xe\s*pro\s*s/i, model: 'Arctic Leopard XE Pro S', aliases: ['Arctic Leopard XE Pro S', 'Artic Leopard XE Pro S', 'Arctic Leopard XE-Pro S'], drop: /xe\s*pro\s*r|l[13]e|^x\W?e$/i },
  { match: /e\s*box/i, model: 'EBOX 3 MX', aliases: ['EBOX 3.0 MX', 'EBOX 3 MX', 'EBOX3 MX', 'EBOX 3.0'] },
  { match: /in\s*10\s*pro/i, model: 'Yozma IN 10 Pro', aliases: ['Yozma IN10 Pro', 'Yozma IN 10 Pro'] },
  { match: /e[\s-]?ride.*mini|\bmini\s*r\b/i, model: 'E Ride Pro Mini R', aliases: ['E Ride Pro Mini R', 'E Ride Pro Mini', 'E-Ride Pro Mini', 'ERide Mini R', 'E-Ride Mini R', 'E Ride Mini R'] },
  { match: /soleil/i, model: 'Tuttio Soleil01 GB', aliases: ['Tuttio Soleil01 GB', 'Tuttio Soleil 01 GB', 'Soleil 01 GB'], drop: /\blo\b|pro|plus|mini\s*bike|^soleil\s*01$|dirt\s*bike$/i },
  // Batch D (Nov 29). Super73's trim words (CORE, SPECIAL EDITION, LAGUNA) fit several models, so they're never aliases,
  // and the S2 SE and Laguna come before the plain S2.
  { match: /revv/i, model: 'Ride1Up Revv 1', aliases: ['Ride1Up Revv 1', 'Ride1Up Revv1', 'Ride 1 Up Revv 1', 'Ride1Up Revv 1 FS'], drop: /drt|evo/i },
  { match: /super\s*73.?s2\s*se/i, model: 'Super73-S2 SE', aliases: ['Super73 S2 SE', 'Super 73 S2 SE', 'Super73-S2 Special Edition'], drop: /^super\s*73.?s2$|^special edition|^core|^laguna$/i },
  { match: /super\s*73.?s2\s*laguna/i, model: 'Super73-S2 Laguna', aliases: ['Super73 S2 Laguna', 'Super 73 S2 Laguna'], drop: /^laguna$/i },
  { match: /super\s*73.?s2/i, model: 'Super73-S2', aliases: ['Super73 S2', 'Super 73 S2', 'Super73 S2 Core'], drop: /^core|special edition|^laguna$/i },
  { match: /super\s*73.?zx/i, model: 'Super73-ZX', aliases: ['Super73 ZX', 'Super 73 ZX'], drop: /^core$|^special edition$/i },
  { match: /xp\s*-?\s*4/i, model: 'Lectric XP4 750', aliases: ['Lectric XP4 750', 'Lectric XP 4 750'], drop: /^xp4$|limited|\ble$/i },
  { match: /xp\s*-?\s*3/i, model: 'Lectric XP 3.0', aliases: ['Lectric XP 3.0', 'Lectric XP3.0', 'Lectric XP 3'] },
  { match: /sol[eé]/i, model: 'Solé e-24', aliases: ['Solé e-24', 'Sole e-24', 'Sole E24', 'Solé e24', 'Sole Bicycles e-24'] },
  { match: /elby/i, model: 'Elby S2', aliases: ['Elby S2', 'Elby S2 Speed'], drop: /^s2( speed| user guide)?$/i },
  { match: /generation\s*e/i, model: 'REI Co-op Generation e1.1', aliases: ['REI Co-op Generation e1.1', 'REI Generation e1.1', 'Co-op Cycles Generation e1.1'], drop: /^generation e$/i },
  // Batches A and B (Nov 27). Talaria now also comes from batch C (talaria.cn and its named US distributor).
  { match: /sting|mx4/i, model: 'Talaria Sting R MX4', aliases: ['Talaria Sting R', 'Talaria MX4', 'Talaria Sting MX4', 'Talaria Sting', 'Talaria TL4000'] },
  { match: /\bx3\b|xxx/i, model: 'Talaria XXX (X3)', aliases: ['Talaria XXX', 'Talaria X3', 'Talaria TL3000'], drop: /l1e/i },
  { match: /hyper\s*bee/i, model: 'Sur-Ron Hyper Bee', aliases: ['Surron Hyper Bee', 'Sur Ron Hyper Bee', 'Hyper Bee'] },
  { match: /x260/i, model: 'Segway Dirt eBike X260', aliases: ['Segway X260', 'Segway Dirt eBike X260', 'Sur-Ron X260', 'Surron X260'] },
  { match: /light\s*bee/i, model: 'Sur-Ron Light Bee X', aliases: ['Surron Light Bee X', 'Sur Ron Light Bee X', 'Sur-Ron LBX', 'Surron LBX', 'Sur Ron LBX', 'Light Bee X', 'Sur-Ron X', 'Surron X', 'Sur-Ron Light Bee', 'Surron Light Bee'] },
  { match: /falcon/i, model: '79Bike Falcon Pro', aliases: ['79 bike Falcon Pro', '79bike Falcon Pro', '79 Bike Falcon Pro'] },
  { match: /\be[\s-]?ride\s*pro/i, model: 'E Ride Pro SS 2.0', aliases: ['E Ride Pro SS 2.0', 'E Ride Pro 2.0 SS', 'E-Ride Pro SS', 'ERide Pro SS'] },
  { match: /mototec/i, model: 'MotoTec 72v Pro Electric Dirt Bike', aliases: ['Mototec 72v 5000w', 'MotoTec 72v Pro', 'Mototec 72v electric dirt bike'] },
  { match: /in\s*10/i, model: 'Yozma IN 10', aliases: ['Yozma IN10', 'Yozma IN 10'] },
  { match: /spectr/i, model: 'Nireeka Spectrx', aliases: ['Nireeka Spectrx', 'Nireeka SpectrX', 'Nireeka Spectr X'] },
  { match: /strike\s*e-?ride/i, model: 'Scott Strike eRide', aliases: ['Scott Strike eRide', 'Scott Strike eRIDE', 'Scott Strike eRide 910', 'Scott Strike eRIDE 910'] },
  { match: /strike\s*20/i, model: 'Scott Strike 20', aliases: ['Scott Strike 20'] },
  { match: /strike\s*30/i, model: 'Scott Strike 30', aliases: ['Scott Strike 30'] },
  { match: /radrover/i, model: 'Rad Power Bikes RadRover', aliases: ['RadRover', 'Rad Power RadRover', 'RadRover 6 Plus', 'Rad Power Bikes RadRover'] },
  { match: /allant/i, model: 'Trek Allant+ 8s', aliases: ['Trek Allant+ 8s', 'Trek Allant 8s', 'Allant+ 8s'] },
  { match: /x1\s*s/i, model: 'Macfox X1S', aliases: ['Macfox X1S', 'Mackfox X1S', 'Macfox X1 S'] },
  { match: /z\s*adventure/i, model: 'Super73 Z Adventure Series', aliases: ['Super73 Z Adventure', 'Super73-Z Adventure', 'Super 73 Z Adventure', 'Super73 Z Adventure Series'] },
  { match: /super\s*73.?r\b/i, model: 'Super73-R', aliases: ['Super73 R', 'Super 73 R', 'Super73-R Adventure', 'Super73 R Adventure', 'Super73 R Brooklyn', 'Super73-R Brooklyn'] },
];

const num = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(v)) return Number(v);
  return null;
};
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : v === 'true' ? true : v === 'false' ? false : null);

function factOf<T>(f: ClerkF | undefined, fallback: string, coerce: (v: unknown) => T | null, productPage?: string): Fact<T> {
  const value = f ? coerce(f.value) : null;
  const url = f?.url && /^https?:\/\//.test(f.url) ? f.url : fallback;
  // A maker document hosted elsewhere (a manual on a CDN) names the maker page that links it, in the Clerk's note.
  // "Linked from the product page" without a URL means the entry's own maker page.
  const linked =
    f?.note?.match(/linked (?:from|on) (https?:\/\/[^\s'"),;]+?)[.]?(?=[\s'"),;]|$)/)?.[1] ??
    (f?.note && /linked (?:from|on) the product page/i.test(f.note) ? productPage : undefined);
  const quotes =
    value != null && f?.quote
      ? [
          {
            text: f.quote,
            url,
            section: f.via === 'webfetch' ? 'maker page (read through WebFetch; not yet checked word for word)' : f.via ? `maker page (${f.via})` : 'maker page',
            ...(linked ? { linked_from: linked } : {}),
          },
        ]
      : [];
  return { value, source: url, quotes };
}

export function entryFromClerk(c: ClerkEntry): CatalogEntry {
  const name = NAMES.find((n) => n.match.test(c.model));
  if (!name) throw new Error(`No canonical name for the Clerk's model "${c.model}"`);
  const sites = (c.maker_sites ?? []).map((s) => s.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '')).filter(Boolean);
  const fallback = sites.length ? `https://${sites[0]}` : 'https://example.invalid';
  const s = c.specs ?? {};
  // The entry's own product page: the first value read from a maker-site page that isn't a PDF.
  const onSite = (u: string) => {
    try {
      const host = new URL(u).hostname.replace(/^www\./, '');
      return sites.some((site) => host.endsWith(site));
    } catch {
      return false;
    }
  };
  const productPage = Object.values(s).map((f) => f?.url ?? '').find((u) => /^https?:\/\//.test(u) && !/\.pdf(\?|$)/i.test(u) && onSite(u));
  const aliases =[...new Set([...(c.names_the_maker_uses ?? []), ...name.aliases].filter((a) => a && a !== name.model && !name.drop?.test(a.trim())))];
  return {
    model: name.model,
    aliases,
    maker_sites: sites,
    model_years: c.model_years || undefined,
    specs: {
      motor_watts: factOf(s.motor_watts, fallback, num, productPage),
      peak_watts: factOf(s.peak_watts, fallback, num, productPage),
      max_speed_mph: factOf(s.max_speed_mph, fallback, num, productPage),
      advertised_speed_mph: factOf(s.advertised_speed_mph, fallback, num, productPage),
      unlockable: factOf(s.unlockable, fallback, bool, productPage),
      has_pedals: factOf(s.has_pedals, fallback, bool, productPage),
      has_throttle: factOf(s.has_throttle, fallback, bool, productPage),
      weight_lbs: factOf(s.weight_lbs, fallback, num, productPage),
      off_road_only: factOf(s.off_road_only, fallback, bool, productPage),
      class_stated: factOf(s.class_stated, fallback, num, productPage),
    },
  };
}

// The fields the classifier decides from. Two Clerk entries that map to one model (variants the
// maker sells separately) merge only when every one of these agrees; otherwise it's a question.
const DECIDING = ['motor_watts', 'max_speed_mph', 'advertised_speed_mph', 'unlockable', 'has_pedals', 'has_throttle', 'off_road_only'] as const;

export function mergeVariants(entries: CatalogEntry[], clerkModels: string[]): CatalogEntry[] {
  const out: CatalogEntry[] = [];
  entries.forEach((e, i) => {
    const same = out.find((o) => o.model === e.model);
    if (!same) return void out.push({ ...e, aliases: [...e.aliases, clerkModels[i]].filter((a, k, all) => a !== e.model && all.indexOf(a) === k) });
    const differ = DECIDING.filter((k) => same.specs[k].value !== e.specs[k].value);
    if (differ.length) throw new Error(`"${clerkModels[i]}" and the earlier ${e.model} variant disagree on ${differ.join(', ')}: decide by hand`);
    same.aliases = [...new Set([...same.aliases, clerkModels[i], ...e.aliases])].filter((a) => a !== same.model);
    same.maker_sites = [...new Set([...(same.maker_sites ?? []), ...(e.maker_sites ?? [])])];
  });
  return out;
}

if (process.argv[1]?.endsWith('catalog-from-clerk.ts')) {
  const files = process.argv.slice(2);
  if (!files.length) throw new Error('Pass the Clerk batch JSON files');
  const all = files.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as ClerkEntry[]);
  // A model whose maker the Clerk couldn't find has nothing to record (check 12: the maker's own words).
  const clerk = all.filter((c) => (c.maker_sites ?? []).some(Boolean));
  for (const c of all) if (!clerk.includes(c)) console.log(`Skipped (no maker site the Clerk could verify): ${c.model}`);
  const entries = mergeVariants(clerk.map(entryFromClerk), clerk.map((c) => c.model));
  // Older entries stay only if they meet the same bar: maker sites and exact text on every value.
  const old = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8')) as CatalogEntry[];
  const sourced = (o: CatalogEntry) => !!o.maker_sites?.length && Object.values(o.specs).every((f) => !f || f.value == null || !!f.quotes?.length);
  const kept = old.filter((o) => !entries.some((e) => e.model === o.model) && sourced(o));
  for (const o of old) if (!kept.includes(o) && !entries.some((e) => e.model === o.model)) console.log(`Dropped (not maker-sourced): ${o.model}`);
  fs.writeFileSync('data/catalog.json', JSON.stringify([...entries, ...kept], null, 2) + '\n');
  console.log(`Catalog: ${entries.length} from the Clerk, ${kept.length} kept: ${[...entries, ...kept].map((e) => e.model).join('; ')}`);
  for (const c of clerk) for (const q of c.questions_for_cy ?? []) console.log(`Question (${c.model}): ${q}`);
}
