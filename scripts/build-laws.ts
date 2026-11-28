// Rewrites data/laws.json from the checked drafts (see scripts/law-from-draft.ts).
// Colorado: whole entry from its draft. California: off-highway part from its draft; the rest stays loop 0's until the law step.
import fs from 'node:fs';
import path from 'node:path';
import { coloradoFromDraft, withCaliforniaOffHighway } from './law-from-draft';
import type { StateLaw } from '../lib/types';

const root = path.resolve(__dirname, '..');
const read = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const laws = read('data/laws.json') as StateLaw[];
const get = (s: string) => {
  const l = laws.find((x) => x.state === s);
  if (!l) throw new Error(`data/laws.json has no ${s}`);
  return l;
};

const built: StateLaw[] = [
  coloradoFromDraft(read('data/law-drafts/CO-2026-11-27.json'), get('CO')),
  withCaliforniaOffHighway(get('CA'), read('data/law-drafts/CA-2026-11-27.json')),
  ...laws.filter((l) => !['CO', 'CA'].includes(l.state)),
];
fs.writeFileSync(path.join(root, 'data/laws.json'), JSON.stringify(built, null, 2) + '\n');
console.log(`Wrote ${built.length} states: ${built.map((l) => l.state).join(', ')}`);
