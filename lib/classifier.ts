// THE LEGAL CALL. Plain code, no AI. Same inputs always give the same output.
// Classifies by the highest speed the bike can reach in any mode (max_speed_mph).
import { PLACES, type BikeSpecs, type Category, type ClassifierResult, type Fact, type Place, type Reason, type StateLaw, type Verdict } from './types';

const CATEGORY_LABEL: Record<Exclude<Category, 'off_highway'>, string> = {
  ebike_class_1: 'a Class 1 e-bike',
  ebike_class_2: 'a Class 2 e-bike',
  ebike_class_3: 'a Class 3 e-bike',
  moped: 'a moped / low-power scooter',
  motorcycle: 'a motorcycle',
};

// Shown with a row whose law cell carries no words of its own (check 7: no bare "Yes" or "Unknown").
const NO_RULE_YET = "Frameline hasn't found the state rule for this yet. Check with the town before riding";
const DEPENDS = "Depends on the details we couldn't confirm (see below)";

const emptyWhere = (): Record<Place, boolean | null> => ({ streets: null, bike_lanes: null, bike_paths: null, trails: null, private_land: null });
const emptyConds = (text: string | null = null): Record<Place, string | null> => ({ streets: text, bike_lanes: text, bike_paths: text, trails: text, private_land: text });
const article = (s: string) => (/^[aeiou]/i.test(s) ? 'an' : 'a');

function unlockFlag(s: BikeSpecs): boolean {
  if (s.unlockable === true) return true;
  return s.max_speed_mph != null && s.advertised_speed_mph != null && s.max_speed_mph > s.advertised_speed_mph;
}

type Rules = { registration_required: Fact<boolean>; license_required: Fact<boolean>; insurance_required?: Fact<boolean> };

// "Only once it's registered and insured and the rider is licensed"
function requirementText(rules: Rules): string | null {
  const it = [rules.registration_required.value && 'registered', rules.insurance_required?.value && 'insured'].filter(Boolean).join(' and ');
  const parts = [it && `it's ${it}`, rules.license_required.value && 'the rider is licensed'].filter(Boolean);
  return parts.length ? `Only once ${parts.join(' and ')}` : null;
}

// The law's own words for a cell, or what the answer depends on.
function lawCondition(cell: Fact<boolean> | undefined): string | null {
  if (cell?.condition) return cell.condition;
  if (cell?.value === true) return 'Allowed by state law';
  if (cell?.value == null) return NO_RULE_YET;
  return null;
}

type Where = { where: Record<Place, boolean | null>; conds: Record<Place, string | null> };

function whereFor(category: Category, verdict: Verdict, law: StateLaw, opts: { minAge?: number | null; rules?: Rules }): Where {
  const where = emptyWhere();
  const conds = emptyConds();
  const row = law.where_allowed[category];
  const blocked = verdict === 'private_land_only' || verdict === 'not_legal';
  for (const p of PLACES) {
    const cell = row?.[p];
    if (blocked && p !== 'private_land') {
      where[p] = false;
      conds[p] = opts.minAge != null ? `Not until they're ${opts.minAge}` : lawCondition(cell);
      continue;
    }
    where[p] = cell?.value ?? null;
    conds[p] = lawCondition(cell);
    if (verdict === 'legal_with_registration' && where[p] === true && p !== 'private_land' && opts.rules) {
      const own = cell?.condition;
      if (!(own && /register/i.test(own))) conds[p] = [requirementText(opts.rules), own].filter(Boolean).join('. ') || conds[p];
    }
  }
  return { where, conds };
}

type MotorVerdict = { verdict: Verdict; ageOk: boolean; minAge: number; reason: Reason } | { missing: string[] };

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
    minAge: minAge as number,
    reason: {
      text: `As ${CATEGORY_LABEL[category]} it ${reqs ? `must be ${reqs}` : 'needs no registration or license'}${(minAge as number) > 0 ? `, and riders must be at least ${minAge}` : ''}. Your kid is ${kidAge}.`,
      spec: 'kid_age',
      law_source: rules.min_age.source,
    },
  };
}

export function classify(specs: BikeSpecs, kidAge: number, law: StateLaw): ClassifierResult {
  const missing: string[] = [];
  const reasons: Reason[] = [];
  const unlock = unlockFlag(specs);
  const speed = specs.max_speed_mph;
  const watts = specs.motor_watts;

  const undetermined = (filled?: Where): ClassifierResult => ({
    category: null,
    verdict: 'cannot_determine',
    reasons,
    age_ok: null,
    where_ride: filled?.where ?? emptyWhere(),
    where_conditions: filled?.conds ?? emptyConds(DEPENDS),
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
  let pedalOnlyFit: (typeof classes)[number] | null = null;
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
      if (specs.has_throttle && !throttleOk) {
        pedalOnlyFit ??= c; // fits on speed and power; only its throttle rules it out
        continue;
      }
      category = `ebike_class_${c.class}` as Category;
      classIdx = idx;
      reasons.push({
        text: `It has pedals, a ${watts}W motor and tops out at ${speed} mph, which fits ${law.state_name}'s ${c.label ?? `Class ${c.class} e-bike`} limits (${maxW === 'none' ? '' : `${maxW}W, `}${maxS} mph${specs.has_throttle ? ', throttle allowed' : ''}).`,
        spec: 'motor_watts, max_speed_mph, has_pedals, has_throttle',
        law_source: c.max_watts.source,
      });
      break;
    }
    // A throttle plus a speed only a pedal-assist class allows (Cy, Nov 29: "Class 3" with the throttle on isn't an e-bike).
    if (!category)
      notEbikeWhy = pedalOnlyFit
        ? `It has a throttle and can go ${speed} mph with the motor's help, but ${law.state_name}'s ${pedalOnlyFit.label ?? `Class ${pedalOnlyFit.class} e-bike`} helps only while the rider pedals, with no throttle, so it doesn't fit any of ${law.state_name}'s e-bike classes`
        : `At ${speed} mph and ${watts}W it doesn't fit any of ${law.state_name}'s e-bike classes`;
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
    const off: Fact<boolean> = { value: false, source: '' };
    const rules = reg || lic ? { registration_required: c.registration_required ?? off, license_required: c.license_required ?? off } : undefined;
    const w = whereFor(category, verdict, law, { minAge, rules });

    // A sign of a change that can raise speed or power means the stock spec can't settle a "yes":
    // a bike modified past the limits isn't an e-bike anymore (rule 1; signs, not proof).
    const speedMods = specs.mod_signs.filter((m) => m.affects_speed_or_power);
    if (speedMods.length && (verdict === 'legal' || verdict === 'legal_with_registration')) {
      missing.push('modified');
      reasons.push({
        text: `As sold it fits those limits, but the listing mentions ${speedMods.map((m) => m.evidence.replace(/\.$/, '')).join('; ')}, which can push a bike past them. If it was modified past the e-bike limits, ${law.state_name} no longer counts it as an e-bike.`,
        spec: 'mod_signs',
        law_source: c.max_watts.source,
      });
      for (const p of PLACES) {
        if (w.where[p] !== true) continue;
        w.where[p] = null;
        w.conds[p] = `If it's still stock: ${w.conds[p] ?? 'yes'}. If it was modified past the e-bike limits, it isn't an e-bike anymore`;
      }
      return undetermined(w);
    }
    return { category, verdict, reasons, age_ok: ageOk, where_ride: w.where, where_conditions: w.conds, unlock_flag: unlock, missing_facts: [] };
  }

  const row = law.where_allowed.off_highway;
  const oh = law.off_highway;
  const ohLabel = oh?.label ?? 'off-highway vehicle';

  // 4a. Sold for off-road use only, and not an e-bike → the state's off-highway answer (check 3). Bolt-on pedals
  // don't change that (Cy, Nov 29): a bike past the e-bike limits isn't a bicycle.
  // Dec 1 (Cy): a pedal-less e-moto nobody calls off-road only, whose photos or title show a dirt-bike build,
  // gets the same answer: "illegal unless off-road". A maker or seller who says street legal still wins.
  const dirtBike = specs.off_road_only == null && specs.has_pedals !== true && specs.dirt_bike_build === true;
  if ((specs.off_road_only === true && (specs.has_pedals !== true || notEbikeWhy != null)) || dirtBike) {
    if (!oh || row?.streets?.value == null) missing.push('where_allowed.off_highway.streets');
    if (!oh || row?.private_land?.value == null) missing.push('where_allowed.off_highway.private_land');
    if (missing.length) return undetermined();
    const where = emptyWhere();
    const conds = emptyConds();
    for (const p of PLACES) {
      where[p] = row[p]?.value ?? null;
      conds[p] = lawCondition(row[p]);
    }
    if (where.trails === true && !row.trails.condition && oh.registration_name) conds.trails = `Only with ${oh.registration_name}, where off-highway vehicles are allowed`;
    const minAge = oh.min_age?.value ?? null;
    if (minAge != null && kidAge < minAge) {
      where.trails = false;
      conds.trails = `Not until they're ${minAge}`;
    } else if (minAge == null && where.trails === true && oh.min_age?.condition) conds.trails = `${conds.trails}. ${oh.min_age.condition}`;

    reasons.unshift(
      {
        text: dirtBike
          ? `${notEbikeWhy}. Nobody in the listing says it's off-road only, but it's built like a dirt bike (${(specs.build_evidence ?? 'from the photos and title').replace(/\.$/, '')}), so in ${law.state_name} it counts as ${article(ohLabel)} ${ohLabel} unless it was built and titled for the road.`
          : `${notEbikeWhy}${specs.has_pedals === true ? ", and pedals don't change that" : ''}. It's sold for off-road use only, so in ${law.state_name} it counts as ${article(ohLabel)} ${ohLabel}.`,
        spec: dirtBike ? 'dirt_bike_build, has_pedals, max_speed_mph' : 'off_road_only, has_pedals, max_speed_mph',
        law_source: oh.definition?.[0]?.url ?? row.streets.source,
      },
      {
        text: `In ${law.state_name}, that means no public streets or bike lanes, at any age.`,
        spec: 'off_road_only',
        law_source: row.streets.source,
      },
      {
        text: `Riding it on public trails and land takes ${oh.registration_name ?? 'the state’s off-highway registration'}. On private land, it needs the owner's permission.`,
        spec: 'off_road_only',
        law_source: oh.registration_required.source,
      },
    );
    if (minAge == null && oh.min_age?.condition) reasons.push({ text: `${oh.min_age.condition}.`, spec: 'kid_age', law_source: null });
    return { category: 'off_highway', verdict: 'off_road_only', reasons, age_ok: minAge == null ? null : kidAge >= minAge, where_ride: where, where_conditions: conds, unlock_flag: unlock, missing_facts: [] };
  }

  // 4b. No working pedals (or unknown) and nobody says what it's built for → never a street "Yes" (rule 1).
  if (specs.has_pedals !== true && specs.off_road_only == null) {
    missing.push('off_road_only');
    if (specs.has_pedals == null) missing.push('has_pedals');
    reasons.unshift({
      text: `${notEbikeWhy}. Whether it can ever go on public streets depends on what the maker built it for. If it's built for off-road use, ${law.state_name} treats it as ${article(ohLabel)} ${ohLabel}: no public streets at all. Only a bike built for the road, and titled, registered and insured, can be ridden there, and only by a licensed rider.`,
      spec: 'off_road_only, has_pedals',
      law_source: row?.streets?.source ?? oh?.definition?.[0]?.url ?? notEbikeSource,
    });
    const where = emptyWhere();
    const conds = emptyConds();
    where.streets = false;
    conds.streets = "Not unless the maker built it for the road and it's titled, registered and insured, with a licensed rider";
    where.bike_lanes = false;
    conds.bike_lanes = row?.bike_lanes?.condition ?? 'Not unless it is street legal';
    where.bike_paths = row?.bike_paths?.value === false ? false : null;
    conds.bike_paths = lawCondition(row?.bike_paths);
    where.trails = null;
    const trailRule = lawCondition(row?.trails) ?? NO_RULE_YET;
    conds.trails = `If it's ${article(ohLabel)} ${ohLabel}: ${trailRule.charAt(0).toLowerCase()}${trailRule.slice(1)}`;
    where.private_land = row?.private_land?.value ?? null;
    conds.private_land = lawCondition(row?.private_land);
    return undetermined({ where, conds });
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
    const cat = moped ? 'moped' : 'motorcycle';
    reasons.unshift({
      text: moped
        ? `${notEbikeWhy}. It stays within ${law.state_name}'s moped / low-power scooter limits (${limits}), so it counts as one.`
        : `${notEbikeWhy}, and it's over ${law.state_name}'s moped / low-power scooter limits (${limits}), so the law treats it as a motorcycle.`,
      spec: 'max_speed_mph, motor_watts, has_pedals',
      law_source: law.moped.max_watts.source ?? notEbikeSource,
    });
    const mv = motorVerdict(cat, kidAge, law);
    if ('missing' in mv) {
      missing.push(...mv.missing);
      return undetermined();
    }
    reasons.push(mv.reason);
    const w = whereFor(cat, mv.verdict, law, { minAge: mv.minAge, rules: cat === 'moped' ? law.moped : law.motorcycle });
    return { category: cat, verdict: mv.verdict, reasons, age_ok: mv.ageOk, where_ride: w.where, where_conditions: w.conds, unlock_flag: unlock, missing_facts: [] };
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
  const wa = whereFor('moped', a.verdict, law, { minAge: a.minAge, rules: law.moped });
  const wb = whereFor('motorcycle', b.verdict, law, { minAge: b.minAge, rules: law.motorcycle });
  const where = emptyWhere();
  const conds = emptyConds();
  for (const p of PLACES) {
    where[p] = wa.where[p] === false || wb.where[p] === false ? false : wa.where[p] === true && wb.where[p] === true ? true : null;
    // The stricter reading (motorcycle) speaks for a shared yes; a no keeps the reading that says no.
    conds[p] = where[p] === false ? (wb.where[p] === false ? wb.conds[p] : wa.conds[p]) : (wb.conds[p] ?? wa.conds[p] ?? NO_RULE_YET);
  }
  return { category: null, verdict: a.verdict, reasons, age_ok: a.ageOk, where_ride: where, where_conditions: conds, unlock_flag: unlock, missing_facts: [] };
}
