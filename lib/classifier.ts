// THE LEGAL CALL. Plain code, no AI. Same inputs always give the same output.
// Classifies by the highest speed the bike can reach in any mode (max_speed_mph).
import { PLACES, type BikeSpecs, type Category, type ClassifierResult, type Fact, type Place, type Reason, type StateLaw, type Verdict } from './types';

const CATEGORY_LABEL: Record<Category, string> = {
  ebike_class_1: 'a Class 1 e-bike',
  ebike_class_2: 'a Class 2 e-bike',
  ebike_class_3: 'a Class 3 e-bike',
  moped: 'a moped',
  motorcycle: 'a motorcycle',
};

function emptyWhere(): Record<Place, boolean | null> {
  return { streets: null, bike_lanes: null, bike_paths: null, trails: null, private_land: null };
}

function unlockFlag(s: BikeSpecs): boolean {
  if (s.unlockable === true) return true;
  return s.max_speed_mph != null && s.advertised_speed_mph != null && s.max_speed_mph > s.advertised_speed_mph;
}

export function classify(specs: BikeSpecs, kidAge: number, law: StateLaw): ClassifierResult {
  const missing: string[] = [];
  const reasons: Reason[] = [];
  const unlock = unlockFlag(specs);

  const undetermined = (): ClassifierResult => ({
    category: null,
    verdict: 'cannot_determine',
    reasons,
    age_ok: null,
    where_ride: emptyWhere(),
    unlock_flag: unlock,
    missing_facts: [...new Set(missing)],
  });

  // 1. Required specs
  if (specs.max_speed_mph == null) missing.push('max_speed_mph');
  if (specs.motor_watts == null) missing.push('motor_watts');
  if (missing.length) return undetermined();
  const speed = specs.max_speed_mph as number;
  const watts = specs.motor_watts as number;

  const need = <T,>(fact: Fact<T> | undefined, path: string): T | null => {
    if (!fact || fact.value == null) {
      missing.push(path);
      return null;
    }
    return fact.value;
  };

  // 2. E-bike check, classes in order
  let category: Category | null = null;
  let classIdx = -1;
  const classes = [...law.ebike_classes].sort((a, b) => a.class - b.class);
  if (specs.has_pedals !== false) {
    for (let i = 0; i < classes.length; i++) {
      const c = classes[i];
      const idx = law.ebike_classes.indexOf(c);
      const maxW = need(c.max_watts, `ebike_classes[${idx}].max_watts`);
      const maxS = need(c.max_assisted_speed_mph, `ebike_classes[${idx}].max_assisted_speed_mph`);
      if (maxW == null || maxS == null) return undetermined();
      if (watts > maxW || speed > maxS) continue;
      // fits on watts and speed alone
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
        text: `It has pedals, a ${watts}W motor and tops out at ${speed} mph, which fits ${law.state_name}'s Class ${c.class} e-bike limits (${maxW}W, ${maxS} mph${specs.has_throttle ? ', throttle allowed' : ''}).`,
        spec: 'motor_watts, max_speed_mph, has_pedals, has_throttle',
        law_source: c.max_watts.source,
      });
      break;
    }
  }

  // 3. Moped check, else motorcycle
  if (!category) {
    const mS = need(law.moped.max_speed_mph, 'moped.max_speed_mph');
    const mW = need(law.moped.max_watts, 'moped.max_watts');
    if (mS == null || mW == null) return undetermined();
    const why = specs.has_pedals === false ? 'It has no pedals' : `At ${speed} mph and ${watts}W it is over the e-bike limits`;
    if (speed <= mS && watts <= mW) {
      category = 'moped';
      reasons.push({
        text: `${why}, and it stays within ${law.state_name}'s moped limits (${mS} mph, ${mW}W), so it counts as a moped.`,
        spec: 'max_speed_mph, motor_watts',
        law_source: law.moped.max_speed_mph.source,
      });
    } else {
      category = 'motorcycle';
      reasons.push({
        text: `${why}, and at ${speed} mph / ${watts}W it is also over ${law.state_name}'s moped limits (${mS} mph, ${mW}W), so the law treats it as a motorcycle.`,
        spec: 'max_speed_mph, motor_watts',
        law_source: law.moped.max_speed_mph.source,
      });
    }
  }

  if (unlock && specs.advertised_speed_mph != null) {
    reasons.push({
      text: `It's advertised at ${specs.advertised_speed_mph} mph, but it can reach ${speed} mph in another mode. The law goes by what it can do.`,
      spec: 'max_speed_mph, advertised_speed_mph',
      law_source: null,
    });
  }

  // 4. Verdict
  let verdict: Verdict;
  let ageOk: boolean;
  if (category.startsWith('ebike')) {
    const c = law.ebike_classes[classIdx];
    const minAge = need(c.min_age, `ebike_classes[${classIdx}].min_age`);
    if (minAge == null) return undetermined();
    ageOk = kidAge >= minAge;
    verdict = ageOk ? 'legal' : 'not_legal';
    reasons.push({
      text: minAge === 0 ? `${law.state_name} sets no minimum age for this class.` : `${law.state_name} requires riders of this class to be at least ${minAge}; your kid is ${kidAge}.`,
      spec: 'kid_age',
      law_source: c.min_age.source,
    });
  } else {
    const rules = category === 'moped' ? law.moped : law.motorcycle;
    const base = category === 'moped' ? 'moped' : 'motorcycle';
    const reg = need(rules.registration_required, `${base}.registration_required`);
    const lic = need(rules.license_required, `${base}.license_required`);
    const minAge = need(rules.min_age, `${base}.min_age`);
    if (reg == null || lic == null || minAge == null) return undetermined();
    ageOk = kidAge >= minAge;
    if (!reg && !lic && ageOk) verdict = 'legal';
    else if (ageOk) verdict = 'legal_with_registration';
    else verdict = 'private_land_only';
    reasons.push({
      text: `As ${CATEGORY_LABEL[category]} it ${reg ? 'must be registered' : 'needs no registration'}${lic ? ' and the rider needs a license' : ''}${minAge > 0 ? `, and riders must be at least ${minAge}` : ''}. Your kid is ${kidAge}.`,
      spec: 'kid_age',
      law_source: rules.min_age.source,
    });
  }

  // 5. Where to ride
  const where = emptyWhere();
  const row = law.where_allowed[category];
  for (const p of PLACES) {
    const v = row?.[p]?.value ?? null;
    if ((verdict === 'private_land_only' || verdict === 'not_legal') && p !== 'private_land') where[p] = false;
    else where[p] = v;
  }

  return { category, verdict, reasons, age_ok: ageOk, where_ride: where, unlock_flag: unlock, missing_facts: [...new Set(missing)] };
}
