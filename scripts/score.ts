// Usage: npx tsx scripts/score.ts data/listings/runs/<run>.csv
// Prints the quality-bar table for a run, scored against data/listings/labels.csv.
import fs from 'node:fs';
import { records } from './csv';
import { scoreRun, scoreTable, type LabelRow, type RunRow } from './score-run';

const file = process.argv[2];
if (!file) throw new Error('Pass a run CSV');
const labels = records(fs.readFileSync('data/listings/labels.csv', 'utf8')) as unknown as LabelRow[];
const run = records(fs.readFileSync(file, 'utf8')) as unknown as RunRow[];
console.log(scoreTable(scoreRun(run, labels)));
