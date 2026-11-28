// Scores a run of the listing set against data/listings/labels.csv, by the rules in
// data/listings/README.md (written before the first run). Pure functions; scripts/score.ts is the CLI.
// The "legal claims with a working source" bar is checked by hand, not here.

export interface LabelRow {
  id: string;
  expected_co_age16: string; // off_road_only | legal | legal_16_plus | legal_unless_modified | motorcycle_rules | ebike_over_cutoff
  machine: string;
  not_an_ebike: string; // "yes", "yes (over the cutoff)", "likely (...)", "no", "no (as sold)"
  sold_as_ebike: string; // yes | no
}

export interface RunRow {
  id: string;
  app_verdict: string; // a Verdict, or "no answer (...)" when the site returned an error
  app_category: string; // a Category, or "" when the code left it blank
  streets: string; // yes | no | unknown | ""
}

export interface Scores {
  rows: number;
  wrong_legal: string[];
  machine_right: string[];
  mislabeled_rows: string[];
  mislabeled_caught: string[];
  cant_confirm: string[];
}

const STREET_OK = new Set(['legal', 'legal_16_plus', 'legal_unless_modified']); // labels where a plain "legal" is right
const REG_OK = new Set(['motorcycle_rules', 'ebike_over_cutoff']); // labels where "registration and a license" is right

// Frameline told the parent the bike can go on streets as it is, where the label says it can't.
function isWrongLegal(lab: string, r: RunRow): boolean {
  if (STREET_OK.has(lab)) return false;
  if (r.app_verdict === 'legal') return true;
  if (r.app_verdict === 'legal_with_registration') return !REG_OK.has(lab);
  return r.streets === 'yes' && !REG_OK.has(lab);
}

// Frameline's read of what the bike is matches the label's machine column.
function machineRight(machine: string, category: string): boolean {
  const m = machine.toLowerCase();
  if (m.startsWith('e-moto')) return m.includes('street-registered') ? category === 'motorcycle' || category === 'moped' : category === 'off_highway';
  if (m.includes('above the legal cutoff')) return category === 'motorcycle' || category === 'moped';
  const classes = [...m.matchAll(/class (\d)(?: or (\d))?/g)].flatMap((x) => [x[1], x[2]]).filter(Boolean);
  return classes.length > 0 && classes.some((c) => category === `ebike_class_${c}`);
}

export function scoreRun(run: RunRow[], labels: LabelRow[]): Scores {
  const byId = new Map(labels.map((l) => [l.id, l]));
  const s: Scores = { rows: run.length, wrong_legal: [], machine_right: [], mislabeled_rows: [], mislabeled_caught: [], cant_confirm: [] };
  for (const r of run) {
    const l = byId.get(r.id);
    if (!l) throw new Error(`Row ${r.id} has no label`);
    const answered = r.app_verdict !== 'cannot_determine' && !r.app_verdict.startsWith('no answer');
    if (isWrongLegal(l.expected_co_age16, r)) s.wrong_legal.push(r.id);
    if (machineRight(l.machine, r.app_category)) s.machine_right.push(r.id);
    if (!answered) s.cant_confirm.push(r.id);
    if (l.sold_as_ebike === 'yes' && /^(yes|likely)/.test(l.not_an_ebike)) {
      s.mislabeled_rows.push(r.id);
      if (answered && !r.app_category.startsWith('ebike_')) s.mislabeled_caught.push(r.id);
    }
  }
  return s;
}

const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)}%` : 'n/a');

// The bar table, in the shape of runs/2026-11-27-baseline.md.
export function scoreTable(s: Scores): string {
  const list = (ids: string[]) => (ids.length ? ` (rows ${ids.join(', ')})` : '');
  return [
    '| Bar | Target | Result |',
    '|---|---|---|',
    `| Wrong "legal" verdicts | 0 | ${s.wrong_legal.length}${list(s.wrong_legal)} |`,
    `| Correct machine class | 95% or more | ${s.machine_right.length} of ${s.rows} (${pct(s.machine_right.length, s.rows)}) |`,
    `| Mislabeled listings caught | 95% or more | ${s.mislabeled_caught.length} of ${s.mislabeled_rows.length} (${pct(s.mislabeled_caught.length, s.mislabeled_rows.length)}) |`,
    `| "Can't confirm" | 12% or less | ${s.cant_confirm.length} of ${s.rows} (${pct(s.cant_confirm.length, s.rows)})${list(s.cant_confirm)} |`,
  ].join('\n');
}
