// THE LEGAL CALL. Plain code, no AI. Same inputs always give the same output.
// Classifies by the highest speed the bike can reach in any mode (max_speed_mph).
import { PLACES, type BikeSpecs, type Category, type ClassifierResult, type Fact, type Place, type Reason, type StateLaw, type Verdict } from './types';

const CATEGORY_LABEL: Record<Category, string> = {
  ebike_class_1: 'a Class 1 e-bike',
  ebike_class_2: 'a Class 2 e-bike',
  ebike_class_3: 'a Class 3 e-bike',
  moped: 'a moped / low-power scooter',
  motorcycle: 'a motorcycle',
};

const emptyWhere = (): Record<Place, boolean | null> => ({ streets: null, bike_lanes: null, bike_paths: null, trails: null, private_land: null });

function unlockFlag(s: BikeSpecs): boolean {
  if (s.unlockable === true) return true;
  return s.max_speed_mph != null && s.advertised_speed_mph != null && s.max_speed_mph > s.advertised_speed_mph;
}

type MotorVerdict = { verdict: Verdict; ageOk: boolean; reason: Reason } | { missing: string[] };

// Verdict for a moped or motorcycle, given the kid's age (assumes no license or permit).
function motorVerdict(category: 'moped' | 'motorcycle', kidAge: number, law: StateLaw): MotorVerdict {
  const rules = category === 'moped' ? law.moped : law.motorcycle;
  const missing: string[] = [];
  const reg = rules.registration_required.value;
  const lic = rules.license_required.value;
  const minAge = rules.min_age.value;
  if (reg == null) missing.push(`${category}.registration_required`);
  if (lic == null) missing.push(`${category}.license_required`);
  if (minAge == null) missing.push(`${category}.min_age`);
  if (missing.length) return { missing };
  const ageOk = kidAge >= (minAge as number);
  const verdict: Verdict = !reg && !lic && ageOk ? 'legal' : ageOk ? 'legal_with_registration' : 'private_land_only';
  const reqs = [reg && 'registered', lic && 'ridden with a license'].filter(Boolean).join(' and ');
  return {
    verdict,
    ageOk,
    reason: {
      text: `As ${CATEGORY_LABEL[category]} it ${reqs ? `must be ${reqs}` : 'needs no registration or license'}${(minAge as number) > 0 ? `, and riders must be at least ${minAge}` : ''}. Your kid is ${kidAge}.`,
      spec: 'kid_age',
      law_source: rules.min_age.source,
    },
  };
}

function whereFor(category: Category, verdict: Verdict, law: StateLaw): Record<Place, boolean | null> {
  const where = emptyWhere();
  const row = law.where_allowed[category];
  for (const p of PLACES) {
    where[p] = (verdict === 'private_land_only' || verdict === 'not_legal') && p !== 'private_land' ? false : row?.[p]?.value ?? null;
  }
  return where;
}

export function classify(specs: BikeSpecs, kidAge: number, law: StateLaw): ClassifierResult {
  const missing: string[] = [];
  const reasons: Reason[] = [];
  const unlock = unlockFlag(specs);
  const speed = specs.max_speed_mph;
  const watts = specs.motor_watts;

  const undetermined = (): ClassifierResult => ({
    category: null,
    verdict: 'cannot_determine',
    reasons,
    age_ok: null,
    where_ride: emptyWhere(),
    unlock_flag: unlock,
    missing_facts: [...new Set(missing)],
  });
  const need = <T,>(fact: Fact<T> | undefined, path: string): T | null => {
    if (!fact || fact.value == null) {
      missing.push(path);
      return null;
    }
    return fact.value;
  };

  const classes = [...law.ebike_classes].sort((a, b) => a.class - b.class);
  const idxOf = (c: (typeof classes)[number]) => law.ebike_classes.indexOf(c);

  // 1. Is it ruled out as an e-bike by a fact we already know?
  let notEbikeWhy: string | null = null;
  if (specs.has_pedals === false) notEbikeWhy = 'It has no working pedals, so it cannot be an e-bike';
  else {
    const speeds = classes.map((c) => c.max_assisted_speed_mph.value);
    const wattsCaps = classes.map((c) => c.max_watts.value);
    const anyUncapped = wattsCaps.includes('none');
    if (speed != null && speeds.length && speeds.every((s) => s != null) && speed > Math.max(...(speeds as number[])))
      notEbikeWhy = `At ${speed} mph it is faster than any e-bike class allows (${Math.max(...(speeds as number[]))} mph)`;
    else if (!anyUncapped && watts != null && wattsCaps.length && wattsCaps.every((w) => w != null) && watts > Math.max(...(wattsCaps as number[])))
      notEbikeWhy = `Its ${watts}W motor is over the e-bike limit (${Math.max(...(wattsCaps as number[]))}W)`;
  }
  const notEbikeSource = notEbikeWhy ? (classes[0]?.max_watts.source ?? null) : null;

  // 2. E-bike check, classes in order
  let category: Category | null = null;
  let classIdx = -1;
  if (!notEbikeWhy) {
    if (speed == null) missing.push('max_speed_mph');
    if (watts == null) missing.push('motor_watts');
    if (missing.length) return undetermined();
    for (const c of classes) {
      const idx = idxOf(c);
      const maxW = need(c.max_watts, `ebike_classes[${idx}].max_watts`);
      const maxS = need(c.max_assisted_speed_mph, `ebike_classes[${idx}].max_assisted_speed_mph`);
      if (maxW == null || maxS == null) return undetermined();
      if ((maxW !== 'none' && (watts as number) > maxW) || (speed as number) > maxS) continue;
      if (specs.has_pedals == null || specs.has_throttle == null) {
        if (specs.has_pedals == null) missing.push('has_pedals');
        if (specs.has_throttle == null) missing.push('has_throttle');
        return undetermined();
      }
      const throttleOk = need(c.throttle_allowed, `ebike_classes[${idx}].throttle_allowed`);
      if (throttleOk == null) return undetermined();
      if (specs.has_throttle && !throttleOk) continue;
      category = `ebike_class_${c.class}` as Category;
      classIdx = idx;
      reasons.push({
        text: `It has pedals, a ${watts}W motor and tops out at ${speed} mph, which fits ${law.state_name}'s ${c.label ?? `Class ${c.class} e-bike`} limits (${maxW === 'none' ? '' : `${maxW}W, `}${maxS} mph${specs.has_throttle ? ', throttle allowed' : ''}).`,
        spec: 'motor_watts, max_speed_mph, has_pedals, has_throttle',
        law_source: c.max_watts.source,
      });
      break;
    }
    if (!category) notEbikeWhy = `At ${speed} mph and ${watts}W it doesn't fit any of ${law.state_name}'s e-bike classes`;
  }

  if (unlock && specs.advertised_speed_mph != null && speed != null) {
    reasons.push({
      text: `It's advertised at ${specs.advertised_speed_mph} mph, but it can reach ${speed} mph in another mode. The law goes by what it can do.`,
      spec: 'max_speed_mph, advertised_speed_mph',
      law_source: null,
    });
  }

  // 3. E-bike verdict
  if (category) {
    const c = law.ebike_classes[classIdx];
    const minAge = need(c.min_age, `ebike_classes[${classIdx}].min_age`);
    if (minAge == null) return undetermined();
    const ageOk = kidAge >= minAge;
    const reg = c.registration_required?.value;
    const lic = c.license_required?.value;
    if (c.registration_required && reg == null) missing.push(`ebike_classes[${classIdx}].registration_required`);
    if (c.license_required && lic == null) missing.push(`ebike_classes[${classIdx}].license_required`);
    if (missing.length) return undetermined();
    const verdict: Verdict = !ageOk ? 'not_legal' : reg || lic ? 'legal_with_registration' : 'legal';
    reasons.push({
      text: minAge === 0 ? `${law.state_name} sets no minimum age for this class.` : `${law.state_name} requires riders of this class to be at least ${minAge}; your kid is ${kidAge}.`,
      spec: 'kid_age',
      law_source: c.min_age.source,
    });
    if (reg || lic)
      reasons.push({
        text: `In ${law.state_name} this class must be ${[reg && 'registered', lic && 'ridden with a license'].filter(Boolean).join(' and ')}.`,
        spec: 'kid_age',
        law_source: (reg ? c.registration_required : c.license_required)!.source,
      });
    return { category, verdict, reasons, age_ok: ageOk, where_ride: whereFor(category, verdict, law), unlock_flag: unlock, missing_facts: [] };
  }

  // 4a. Sold for off-road use only → off-highway vehicle, no road registration path.
  if (specs.off_road_only === true) {
    const streetLegal = need(law.off_road?.street_legal, 'off_road.street_legal');
    if (streetLegal == null) return undetermined();
    if (!streetLegal) {
      reasons.unshift({
        text: `${notEbikeWhy}. It's sold for off-road use only, so in ${law.state_name} it's treated as an off-highway vehicle: it can't be registered or ridden on public streets, bike lanes or paths, whatever the rider's age.`,
        spec: 'off_road_only, has_pedals, max_speed_mph',
        law_source: law.off_road.street_legal.source,
      });
      const where = emptyWhere();
      for (const p of PLACES) where[p] = p === 'private_land' ? law.where_allowed.motorcycle?.private_land?.value ?? null : false;
      return { category: 'motorcycle', verdict: 'private_land_only', reasons, age_ok: null, where_ride: where, unlock_flag: unlock, missing_facts: [] };
    }
  }

  // 4. Not an e-bike: moped or motorcycle?
  const mS = need(law.moped.max_speed_mph, 'moped.max_speed_mph');
  const mW = need(law.moped.max_watts, 'moped.max_watts');
  if (mS == null || mW == null) return undetermined();
  const speedFits = mS === 'none' ? true : speed == null ? null : speed <= mS;
  const wattsFits = watts == null ? null : watts <= mW;
  const limits = `${mS === 'none' ? '' : `${mS} mph, `}${mW}W`;

  let moped: boolean | null;
  if (speedFits === false || wattsFits === false) moped = false;
  else if (speedFits === true && wattsFits === true) moped = true;
  else moped = null;

  if (moped !== null) {
    category = moped ? 'moped' : 'motorcycle';
    reasons.unshift({
      text: moped
        ? `${notEbikeWhy}. It stays within ${law.state_name}'s moped / low-power scooter limits (${limits}), so it counts as one.`
        : `${notEbikeWhy}, and it's over ${law.state_name}'s moped / low-power scooter limits (${limits}), so the law treats it as a motorcycle.`,
      spec: 'max_speed_mph, motor_watts, has_pedals',
      law_source: law.moped.max_watts.source ?? notEbikeSource,
    });
    const mv = motorVerdict(category, kidAge, law);
    if ('missing' in mv) {
      missing.push(...mv.missing);
      return undetermined();
    }
    reasons.push(mv.reason);
    return { category, verdict: mv.verdict, reasons, age_ok: mv.ageOk, where_ride: whereFor(category, mv.verdict, law), unlock_flag: unlock, missing_facts: [] };
  }

  // Unknown watts or speed: decide anyway if both readings give the same answer.
  const a = motorVerdict('moped', kidAge, law);
  const b = motorVerdict('motorcycle', kidAge, law);
  if ('missing' in a || 'missing' in b) {
    if ('missing' in a) missing.push(...a.missing);
    if ('missing' in b) missing.push(...b.missing);
    return undetermined();
  }
  if (a.verdict !== b.verdict) {
    if (wattsFits == null) missing.push('motor_watts');
    if (speedFits == null) missing.push('max_speed_mph');
    reasons.unshift({ text: `${notEbikeWhy}. Whether it's a moped or a motorcycle depends on specs the listing doesn't give.`, spec: 'motor_watts', law_source: law.moped.max_watts.source });
    return undetermined();
  }
  const unknown = wattsFits == null ? 'its rated (nominal) motor power' : 'its top speed';
  reasons.unshift({
    text: `${notEbikeWhy}. The listing doesn't give ${unknown}, so we can't tell if it's a moped / low-power scooter or a motorcycle in ${law.state_name}, but the answer for your kid is the same either way.`,
    spec: 'has_pedals, motor_watts',
    law_source: law.moped.max_watts.source ?? notEbikeSource,
  });
  reasons.push(a.reason, b.reason);
  const wa = whereFor('moped', a.verdict, law);
  const wb = whereFor('motorcycle', b.verdict, law);
  const where = emptyWhere();
  for (const p of PLACES) where[p] = wa[p] === false || wb[p] === false ? false : wa[p] === true && wb[p] === true ? true : null;
  return { category: null, verdict: a.verdict, reasons, age_ok: a.ageOk, where_ride: where, unlock_flag: unlock, missing_facts: [] };
}
