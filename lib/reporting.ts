// Reporting, not law (Cy, Dec 1; doc 3 checks 16 and 17). What riders and reviewers say a bike really does,
// and Frameline's best read for a pedal bike over the cutoff. Shown beside the answer; never read by the classifier.
import { normalizeModelName } from './catalog';
import type { BikeSpecs, ClassifierResult } from './types';

export interface ReportedSpec {
  summary: string; // plain words for the parent, e.g. "45–50 mph once unlocked"
  top_mph: number;
  quote: string; // the exact sentence on the page
  url: string;
  source: string; // the outlet's name
  kind: 'review' | 'rider';
  date: string | null;
  checked: string; // the day the quote was found on the page
  note?: string;
}

export interface ReportedEntry {
  model: string; // a catalog model name
  reports: ReportedSpec[];
}

export interface BestReadSource {
  source: string;
  url: string;
  date: string | null;
  quote: string;
  checked: string;
}

export interface BestRead {
  text: string;
  sources: BestReadSource[];
}

export type BestReads = Record<string, { over_cutoff?: BestRead } | undefined>;

export function reportedFor(model: string, data: ReportedEntry[]): ReportedSpec[] {
  const n = normalizeModelName(model);
  if (!n) return [];
  return data.find((e) => normalizeModelName(e.model) === n)?.reports ?? [];
}

// A bike with working pedals that the classifier put past the e-bike limits (a moped / low-power scooter or a motorcycle).
export function bestReadFor(state: string, specs: BikeSpecs, result: ClassifierResult, data: BestReads): BestRead | null {
  if (specs.has_pedals !== true) return null;
  if (result.category !== 'moped' && result.category !== 'motorcycle') return null;
  return data[state]?.over_cutoff ?? null;
}
