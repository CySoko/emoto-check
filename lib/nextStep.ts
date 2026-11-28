// The answer's next step (check 5): what it would take to make this bike legal, and the type of
// bike that would be legal for this kid, with words to search for. Written by code from the law
// entry, never by the AI (ranked rule 2). Plain code: same inputs, same words.
import type { ClassifierResult, Fact, StateLaw } from './types';

export interface NextStep {
  make_it_legal: string;
  legal_bike: string | null;
  search_words: string[];
}

type Rules = { registration_required?: Fact<boolean>; license_required?: Fact<boolean>; insurance_required?: Fact<boolean>; min_age: Fact<number> };

const listOf = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const orList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}`);

const PLAIN: Record<string, string> = {
  off_road_only: 'whether the maker sells it for off-road use only',
  has_pedals: 'whether it has working pedals',
  has_throttle: 'whether it has a throttle',
  motor_watts: 'its rated motor power in watts',
  max_speed_mph: 'its top speed in its fastest mode',
  modified: 'whether the motor, controller or speed limits were changed',
};

function rulesFor(result: ClassifierResult, law: StateLaw): Rules {
  const c = result.category;
  if (c === 'moped') return law.moped;
  if (c && c.startsWith('ebike_class_')) return law.ebike_classes.find((k) => `ebike_class_${k.class}` === c)!;
  return law.motorcycle; // motorcycle, or a moped-or-motorcycle answer: the stricter rules
}

const needsOf = (r: Rules) => [r.registration_required?.value && 'registered', r.insurance_required?.value && 'insured'].filter(Boolean) as string[];

function makeItLegal(result: ClassifierResult, law: StateLaw): string {
  const st = law.state_name;
  switch (result.verdict) {
    case 'off_road_only': {
      const oh = law.off_highway;
      const permit = oh.registration_required.value === false ? '' : `get ${oh.registration_name ?? `${st}'s off-highway registration`} and `;
      return `As sold, it can't go on public streets in ${st}. To ride it legally, ${permit}ride only on trails and land open to off-highway vehicles, or ride on private land with the owner's permission.`;
    }
    case 'legal_with_registration': {
      const r = rulesFor(result, law);
      const needs = needsOf(r);
      const lic = r.license_required?.value ? `a ${r.license_required.condition ?? 'license'}` : null;
      const age = r.min_age.value ? `, from age ${r.min_age.value}` : '';
      const it = needs.length ? `it has to be ${listOf(needs)}` : '';
      const kid = lic ? `your kid needs ${lic}${age}` : '';
      return `To ride it on the street, ${[it, kid].filter(Boolean).join(', and ')}.`;
    }
    case 'private_land_only': {
      const r = rulesFor(result, law);
      const needs = needsOf(r);
      const then = [needs.length && `it's ${listOf(needs)}`, r.license_required?.value && "they're licensed"].filter(Boolean).join(' and ');
      return `On public roads, not until they're ${r.min_age.value}${then ? `, and then only once ${then}` : ''}. Until then: private land with the owner's permission.`;
    }
    case 'not_legal': {
      const r = rulesFor(result, law) as Rules & { class?: number };
      return `${st} doesn't let riders under ${r.min_age.value} ride a Class ${r.class} e-bike on streets or paths.`;
    }
    default: {
      const gaps = [...new Set(result.missing_facts.map((m) => PLAIN[m] ?? `a ${st} rule Frameline is still checking`))];
      const lawOnly = result.missing_facts.every((m) => !PLAIN[m]);
      const ask = lawOnly ? `Until Frameline has checked it, ask the ${st} DMV before you buy.` : "Ask the seller, or find the bike on the maker's website.";
      return `What would settle it: ${listOf(gaps)}. ${ask}`;
    }
  }
}

function legalBike(law: StateLaw, kidAge: number): { text: string; words: string[] } | null {
  const ok = [...law.ebike_classes]
    .sort((a, b) => a.class - b.class)
    .filter((c) => c.min_age.value != null && kidAge >= c.min_age.value && c.max_watts.value != null && c.max_assisted_speed_mph.value != null);
  if (!ok.length) return null;
  const caps = ok.map((c) => c.max_watts.value).filter((v): v is number => typeof v === 'number');
  const w = caps.length ? Math.min(...caps) : null;
  const speeds = [...new Set(ok.map((c) => c.max_assisted_speed_mph.value as number))].sort((a, b) => a - b);
  const extra = speeds.slice(1).map((s) => `${s} mph for Class ${orList(ok.filter((c) => c.max_assisted_speed_mph.value === s).map((c) => String(c.class)))}`);
  const speedText = `${speeds[0]} mph${extra.length ? ` (${extra.join('; ')})` : ''}`;
  const label = `Class ${orList(ok.map((c) => String(c.class)))}`;
  return {
    text: `A ${label} e-bike: working pedals, ${w != null ? `a motor of ${w}W or less, ` : ''}and motor help that stops at ${speedText}.`,
    words: [...ok.map((c) => `Class ${c.class} e-bike`), ...(w != null ? [`${w}W e-bike`] : [])],
  };
}

export function nextStep(result: ClassifierResult, law: StateLaw, kidAge: number): NextStep | null {
  if (result.verdict === 'legal') return null;
  const bike = legalBike(law, kidAge);
  return { make_it_legal: makeItLegal(result, law), legal_bike: bike?.text ?? null, search_words: bike?.words ?? [] };
}
