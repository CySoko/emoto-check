import { readFileSync } from 'node:fs';
import { validateLaws } from '../lib/validateLaws';

const data = JSON.parse(readFileSync(new URL('../data/laws.json', import.meta.url), 'utf8'));
const { errors, coverage } = validateLaws(data);
errors.forEach((e) => console.error(`✗ ${e}`));
console.log(`${coverage.states} states, ${coverage.verified} verified`);
process.exit(errors.length ? 1 : 0);
