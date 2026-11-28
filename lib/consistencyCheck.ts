// Rejects AI text that contradicts the classifier's verdict.
import { HEADLINES } from './headlines';
import type { Explanation, Verdict } from './types';

// "It's legal" said flatly, or "street legal". Saying where it IS legal (private land, OHV trails, off-road) is fine.
const SAYS_LEGAL = /\b(is|it's|it’s|it is)\s+(street[- ]?)?legal\b(?!\s+(only|with|on private|if|on (ohv|off-highway|designated )?trails|on ohv|off[- ]road|to ride (it )?(on private|on (ohv )?trails|off[- ]road)))/i;
// The legal takeaway (why, what_it_is) is law and specs only; reporting belongs in the real read (check 6).
const REPORTING = /\b(police|sheriffs?|officers?|deput(y|ies)|news|reported|reporting|ticket(ed|ing)|crack(ing)?\s+down)\b/i;

export function isConsistent(exp: Explanation, verdict: Verdict): boolean {
  const own = HEADLINES[verdict].toLowerCase();
  const all = [exp.why, exp.what_it_is, exp.enforcement, exp.risks, exp.alternative ?? '', ...(exp.seller_questions ?? [])].join(' \n ').toLowerCase();
  const scrubbed = all.split(own).join(' ');
  for (const [v, h] of Object.entries(HEADLINES) as [Verdict, string][]) {
    if (v !== verdict && scrubbed.includes(h.toLowerCase())) return false;
  }
  if (verdict !== 'legal' && SAYS_LEGAL.test(all)) return false;
  if (REPORTING.test(`${exp.why} ${exp.what_it_is}`)) return false;
  if (verdict === 'legal' && exp.alternative) return false;
  return true;
}
