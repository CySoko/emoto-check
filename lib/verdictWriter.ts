// Turns the classifier's result into a parent-voice explanation.
// The AI never chooses the verdict; a consistency check enforces that.
import { isConsistent } from './consistencyCheck';
import type { BikeSpecs, ClassifierResult, Explanation, StateLaw } from './types';

export interface WriterInput {
  specs: BikeSpecs;
  result: ClassifierResult;
  law: StateLaw;
  kidAge: number;
}
export type AiWrite = (input: WriterInput) => Promise<Explanation>;

export const BASE_SELLER_QUESTIONS = [
  'Has anything been modified (controller, battery, gearing, speed limiter)?',
  'Have any parts been replaced, like the controller or battery? Do you have receipts?',
  'Do you have the original paperwork (bill of sale, certificate of origin) and where is the frame serial number?',
];

function specificQuestions(specs: BikeSpecs, unlock: boolean): string[] {
  const qs: string[] = [];
  for (const m of specs.mod_signs)
    if (m.affects_speed_or_power) qs.push(`About "${m.evidence.replace(/\.$/, '')}": what exactly was changed, how fast does it go now, and can it be put back to stock?`);
  if (specs.model_mismatch)
    qs.push('Can you send a clear photo of the frame serial number (usually stamped on the steering head or the frame near the motor)? I want to confirm the exact model.');
  if (unlock) qs.push('Which riding mode is it in now, and how fast does it go in its fastest mode?');
  return qs;
}

function withQuestions(exp: Explanation, specs: BikeSpecs, result: ClassifierResult): Explanation {
  const extra = specificQuestions(specs, result.unlock_flag);
  // Drop questions that mostly repeat one already asked (same key words).
  const words = (q: string) => new Set(q.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []);
  const kept: string[] = [];
  for (const q of [...BASE_SELLER_QUESTIONS, ...extra, ...(exp.seller_questions ?? [])]) {
    const w = words(q);
    if (!w.size) continue;
    const dup = kept.some((k) => {
      const kw = words(k);
      const overlap = [...w].filter((x) => kw.has(x)).length;
      return overlap / Math.min(w.size, kw.size) >= 0.6;
    });
    if (!dup) kept.push(q.trim());
  }
  return { ...exp, seller_questions: kept.slice(0, 7) };
}

function legalAlternative(law: StateLaw, kidAge: number): string | null {
  const ok = law.ebike_classes.filter((c) => c.min_age.value != null && kidAge >= (c.min_age.value as number) && c.max_watts.value != null && c.max_assisted_speed_mph.value != null);
  if (!ok.length) return null;
  const nums = ok.map((c) => c.class).sort();
  const caps = ok.map((c) => c.max_watts.value).filter((v): v is number => typeof v === 'number');
  const w = caps.length ? Math.min(...caps) : null;
  const slowest = ok.reduce((a, b) => ((a.max_assisted_speed_mph.value as number) <= (b.max_assisted_speed_mph.value as number) ? a : b));
  const label = nums.length === 1 ? `Class ${nums[0]}` : `Class ${nums.slice(0, -1).join(', ')} or ${nums[nums.length - 1]}`;
  return `A ${label} e-bike: working pedals, ${w != null ? `${w}W or less, ` : ''}and motor help that tops out at ${slowest.max_assisted_speed_mph.value} mph.`;
}

// What the AI writer sees of the law: values, conditions and links, without the exact sentences,
// the defining quotes or the pending changes, which would multiply its input and its wait.
export function lawForWriter(law: StateLaw): StateLaw {
  const strip = (n: unknown): unknown => {
    if (Array.isArray(n)) return n.map(strip);
    if (n && typeof n === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(n)) if (k !== 'quotes' && k !== 'definition') out[k] = strip(v);
      return out;
    }
    return n;
  };
  const { pending_changes: _p, drafted_from: _d, ...rest } = law;
  return strip(rest) as StateLaw;
}

export function templateExplanation({ specs, result, law, kidAge }: WriterInput): Explanation {
  const why = result.reasons[0]?.text ?? (result.verdict === 'cannot_determine' ? `We're missing: ${result.missing_facts.join(', ')}.` : '');
  const exp: Explanation = {
    why,
    what_it_is: result.reasons.map((r) => r.text).join(' '),
    enforcement: law.enforcement_notes.length
      ? law.enforcement_notes
          .slice(0, 3)
          .map((n) => `${n.text} (${n.date})`)
          .join(' ')
      : `We don't have news or police reports for ${law.state_name} yet.`,
    risks:
      result.verdict === 'legal'
        ? 'Within the rules above, the main risks are the usual ones for any bike: helmet, lights and riding where it is allowed.'
        : 'Riding where it is not allowed can mean tickets and the bike being impounded, and parents can be on the hook if a crash happens.',
    alternative: result.verdict === 'legal' ? null : legalAlternative(law, kidAge),
    seller_questions: [],
  };
  return withQuestions(exp, specs, result);
}

export async function explain(input: WriterInput, write: AiWrite): Promise<{ explanation: Explanation; fallback: boolean }> {
  for (let i = 0; i < 2; i++) {
    const exp = await write(input);
    const full = withQuestions(exp, input.specs, input.result);
    if (isConsistent(full, input.result.verdict)) return { explanation: full, fallback: false };
  }
  return { explanation: templateExplanation(input), fallback: true };
}
