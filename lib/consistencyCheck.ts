// Rejects AI text that contradicts the classifier's verdict.
import { HEADLINES } from './headlines';
import type { Explanation, Verdict } from './types';

const SAYS_LEGAL = /\b(is|it's|it’s|it is)\s+(street[- ]?)?legal\b(?!\s+(only|with|on private|if))/i;

export function isConsistent(exp: Explanation, verdict: Verdict): boolean {
  const own = HEADLINES[verdict].toLowerCase();
  const all = [exp.why, exp.what_it_is, exp.enforcement, exp.risks, exp.alternative ?? '', ...(exp.seller_questions ?? [])].join(' \n ').toLowerCase();
  const scrubbed = all.split(own).join(' ');
  for (const [v, h] of Object.entries(HEADLINES) as [Verdict, string][]) {
    if (v !== verdict && scrubbed.includes(h.toLowerCase())) return false;
  }
  if (verdict !== 'legal' && SAYS_LEGAL.test(all)) return false;
  if (verdict === 'legal' && exp.alternative) return false;
  return true;
}
