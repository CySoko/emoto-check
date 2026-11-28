// Runs the whole check: validate input → read bike → classify (code) → explain (AI). No HTTP here.
import { classify } from './classifier';
import { explain, type AiWrite } from './verdictWriter';
import { nextStep, type NextStep } from './nextStep';
import type { ImageInput, ReaderInput, ReadResult } from './bikeReader';
import type { BikeSpecs, ClassifierResult, Explanation, StateLaw } from './types';

export interface PipelineDeps {
  read: (input: ReaderInput) => Promise<ReadResult>;
  write: AiWrite;
  laws: StateLaw[];
  onError?: (stage: 'read' | 'write', e: unknown) => void;
}

type ErrorCode = 'bad_input' | 'unknown_state' | 'unreadable_link' | 'not_in_catalog' | 'not_ebike' | 'ai_unavailable';

export type CheckResponse =
  | {
      status: 200;
      body: {
        specs: BikeSpecs;
        result: ClassifierResult;
        explanation: Explanation;
        next_step: NextStep | null; // written by code from the law entry (check 5)
        fallback: boolean;
        law: { state: string; state_name: string; verified: boolean; verified_date: string | null; sources: string[] };
      };
    }
  | { status: 400 | 422 | 503; body: { error: { code: ErrorCode; message: string } } };

export const MESSAGES: Record<ErrorCode, string> = {
  bad_input: 'Please check the form.',
  unknown_state: "We don't cover that state yet.",
  unreadable_link:
    "We couldn't read that page (Facebook Marketplace and similar sites hide listings behind a login). Upload screenshots of the listing, paste the listing text, or type the bike's brand and model instead.",
  not_in_catalog: "We don't have specs for that model yet. Paste the listing text or a product link, or upload screenshots of the listing.",
  not_ebike: 'This tool only covers electric two-wheelers like e-bikes and e-motos.',
  ai_unavailable: 'Something went wrong on our end. Try again in a minute.',
};

const err = (status: 400 | 422 | 503, code: ErrorCode, message = MESSAGES[code]): CheckResponse => ({ status, body: { error: { code, message } } });

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGES = 4;
const MAX_IMAGE_B64 = 1_500_000; // ~1.1 MB each; the page downsizes before upload

function parseAge(a: unknown): number | null {
  if (typeof a === 'number' && Number.isInteger(a)) return a >= 0 && a <= 25 ? a : null;
  if (typeof a === 'string' && /^\d{1,2}$/.test(a.trim())) {
    const n = Number(a.trim());
    return n <= 25 ? n : null;
  }
  return null;
}

function parseImages(x: unknown): ImageInput[] | null {
  if (x == null) return [];
  if (!Array.isArray(x) || x.length > MAX_IMAGES) return null;
  const out: ImageInput[] = [];
  for (const i of x) {
    if (typeof i !== 'object' || i === null) return null;
    const { media_type, data } = i as Record<string, unknown>;
    if (typeof media_type !== 'string' || !IMAGE_TYPES.includes(media_type)) return null;
    if (typeof data !== 'string' || !data || data.length > MAX_IMAGE_B64 || !/^[A-Za-z0-9+/=]+$/.test(data)) return null;
    out.push({ media_type: media_type as ImageInput['media_type'], data });
  }
  return out;
}

export async function runCheck(body: unknown, deps: PipelineDeps): Promise<CheckResponse> {
  const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;

  const age = parseAge(b.age);
  if (age == null) return err(400, 'bad_input', "Enter your kid's age as a whole number from 0 to 25.");

  const images = parseImages(b.images);
  if (images == null) return err(400, 'bad_input', 'Upload up to 4 screenshots (JPG, PNG or WebP).');

  const bike = typeof b.bike === 'string' ? b.bike.trim() : '';
  if (!bike && !images.length) return err(400, 'bad_input', 'Paste a link, the listing text, or a brand and model, or upload screenshots.');
  if (bike.length > 5000) return err(400, 'bad_input', 'That text is too long. Paste just the listing.');

  const state = typeof b.state === 'string' ? b.state.trim().toUpperCase() : '';
  const law = deps.laws.find((l) => l.state === state);
  if (!law) return err(400, 'unknown_state');

  let read: ReadResult;
  try {
    read = await deps.read({ bike, images });
  } catch (e) {
    deps.onError?.('read', e);
    return err(503, 'ai_unavailable');
  }
  if (!read.ok) return err(422, read.error);

  const result = classify(read.specs, age, law);

  let explained: { explanation: Explanation; fallback: boolean };
  try {
    explained = await explain({ specs: read.specs, result, law, kidAge: age }, deps.write);
  } catch (e) {
    deps.onError?.('write', e);
    return err(503, 'ai_unavailable');
  }

  const sources = [...new Set(result.reasons.map((r) => r.law_source).filter((s): s is string => !!s))];
  return {
    status: 200,
    body: {
      specs: read.specs,
      result,
      ...explained,
      next_step: nextStep(result, law, age),
      law: { state: law.state, state_name: law.state_name, verified: law.verified, verified_date: law.verified_date, sources },
    },
  };
}
