import { runCheck } from '@/lib/checkPipeline';
import { readBike } from '@/lib/bikeReader';
import { fetchPageText } from '@/lib/pageText';
import { extractSpecs, writeExplanation } from '@/lib/ai';
import laws from '@/data/laws.json';
import catalog from '@/data/catalog.json';
import type { CatalogEntry, StateLaw } from '@/lib/types';

export const maxDuration = 60;

export async function POST(request: Request) {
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
    onError: (stage, e) => console.error(`check failed at ${stage}:`, e),
  });
  return Response.json(res.body, { status: res.status });
}
