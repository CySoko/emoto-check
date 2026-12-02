import { runCheck } from '@/lib/checkPipeline';
import { readBike } from '@/lib/bikeReader';
import { fetchPageText } from '@/lib/pageText';
import { extractSpecs, writeExplanation } from '@/lib/ai';
import laws from '@/data/laws.json';
import catalog from '@/data/catalog.json';
import reported from '@/data/reported-specs.json';
import bestReads from '@/data/best-read.json';
import type { BestReads, ReportedEntry } from '@/lib/reporting';
import type { CatalogEntry, StateLaw } from '@/lib/types';
import { clientKey, createRateLimiter } from '@/lib/rateLimit';

export const maxDuration = 60;

const limiter = createRateLimiter({ limit: 20, windowMs: 60 * 60 * 1000 });

export async function POST(request: Request) {
  const rl = limiter.check(clientKey(request.headers));
  if (!rl.ok) {
    const mins = Math.ceil(rl.retryAfterSec / 60);
    return Response.json(
      { error: { code: 'rate_limited', message: `You've run 20 checks in the last hour. Try again in about ${mins} minute${mins === 1 ? '' : 's'}.` } },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: { code: 'bad_input', message: 'Bad request.' } }, { status: 400 });
  }
  const res = await runCheck(body, {
    read: (input) => readBike(input, { extract: extractSpecs, fetchText: fetchPageText, catalog: catalog as CatalogEntry[] }),
    write: writeExplanation,
    laws: laws as StateLaw[],
    reported: reported as ReportedEntry[],
    bestReads: bestReads as unknown as BestReads,
    onError: (stage, e) => console.error(`check failed at ${stage}:`, e),
  });
  return Response.json(res.body, { status: res.status });
}
