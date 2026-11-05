// Checks data/laws.json: every required field present, every fact sourced.
import { PLACES } from './types';

const CATEGORIES = ['ebike_class_1', 'ebike_class_2', 'ebike_class_3', 'moped', 'motorcycle'];
const MOPED_FACTS = ['max_speed_mph', 'max_watts', 'registration_required', 'license_required', 'min_age'];
const MOTO_FACTS = ['registration_required', 'license_required', 'insurance_required', 'min_age'];
const CLASS_FACTS = ['max_watts', 'max_assisted_speed_mph', 'throttle_allowed', 'min_age'];

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);

export function validateLaws(data: unknown): { errors: string[]; coverage: { states: number; verified: number } } {
  const errors: string[] = [];
  if (!Array.isArray(data)) return { errors: ['laws.json must be an array'], coverage: { states: 0, verified: 0 } };

  const seen = new Set<string>();
  let verified = 0;

  data.forEach((entry, i) => {
    if (!isObj(entry)) {
      errors.push(`#${i}: not an object`);
      return;
    }
    const st = typeof entry.state === 'string' ? entry.state : `#${i}`;
    const err = (path: string, problem: string) => errors.push(`${st}: ${path}: ${problem}`);

    if (typeof entry.state !== 'string' || !/^[A-Z]{2}$/.test(entry.state)) err('state', 'must be a two-letter code');
    if (seen.has(st)) err('state', 'duplicate state');
    seen.add(st);
    if (typeof entry.state_name !== 'string' || !entry.state_name) err('state_name', 'missing');
    if (typeof entry.verified !== 'boolean') err('verified', 'must be true/false');
    if (entry.verified === true) {
      verified++;
      if (!entry.verified_date) err('verified_date', 'required when verified');
      if (!entry.verified_by) err('verified_by', 'required when verified');
    }

    const requireFact = (parent: unknown, parentPath: string, key: string) => {
      const path = `${parentPath}.${key}`;
      if (!isObj(parent)) return;
      const fact = parent[key];
      if (!isObj(fact) || !('value' in fact) || !('source' in fact)) err(path, 'missing');
    };

    // ebike classes
    if (!Array.isArray(entry.ebike_classes)) err('ebike_classes', 'missing');
    else
      entry.ebike_classes.forEach((c, ci) => {
        if (!isObj(c) || ![1, 2, 3].includes(c.class as number)) err(`ebike_classes[${ci}]`, 'bad class');
        CLASS_FACTS.forEach((k) => requireFact(c, `ebike_classes[${ci}]`, k));
      });

    if (!isObj(entry.moped)) err('moped', 'missing');
    else MOPED_FACTS.forEach((k) => requireFact(entry.moped, 'moped', k));

    if (!isObj(entry.motorcycle)) err('motorcycle', 'missing');
    else MOTO_FACTS.forEach((k) => requireFact(entry.motorcycle, 'motorcycle', k));

    if (!isObj(entry.off_road)) err('off_road', 'missing');
    else requireFact(entry.off_road, 'off_road', 'street_legal');

    if (!isObj(entry.where_allowed)) err('where_allowed', 'missing');
    else
      CATEGORIES.forEach((cat) => {
        const row = (entry.where_allowed as Obj)[cat];
        if (!isObj(row)) err(`where_allowed.${cat}`, 'missing');
        else PLACES.forEach((p) => requireFact(row, `where_allowed.${cat}`, p));
      });

    if (!Array.isArray(entry.enforcement_notes)) err('enforcement_notes', 'missing');
    else
      entry.enforcement_notes.forEach((n, ni) => {
        if (!isObj(n) || !n.text || !n.date || typeof n.source !== 'string' || !n.source.startsWith('http'))
          err(`enforcement_notes[${ni}]`, 'needs text, date and an http source');
      });

    // every Fact anywhere needs an http source
    const walk = (node: unknown, path: string) => {
      if (Array.isArray(node)) node.forEach((n, k) => walk(n, `${path}[${k}]`));
      else if (isObj(node)) {
        if ('value' in node && 'source' in node) {
          if (typeof node.source !== 'string' || !node.source.startsWith('http')) err(`${path}.source`, 'needs an http source');
          return;
        }
        for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
      }
    };
    walk({ ebike_classes: entry.ebike_classes, moped: entry.moped, motorcycle: entry.motorcycle, where_allowed: entry.where_allowed, off_road: entry.off_road }, '');
  });

  return { errors, coverage: { states: data.length, verified } };
}
