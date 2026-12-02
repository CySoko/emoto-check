// The fit-for-a-kid line (Cy, Dec 1; doc 3 check 8). When a bike's specs are past every e-bike
// class the state has, the answer opens with a plain read that it's a poor choice for a kid,
// ahead of the legal detail. It isn't a legal call: it says what the bike can do, measured
// against the state's own e-bike limits. Written by plain code, never by the AI, so the same
// bike always gets the same words (ranked rule 4). Unknown specs never trigger it.
import type { BikeSpecs, StateLaw } from './types';

export interface FitNote {
  title: string;
  text: string;
}

const TITLE = 'A poor choice for a kid';
const TAIL = 'so whatever the listing calls it, this is closer to a motorcycle than a bicycle.';
const num = (n: number) => n.toLocaleString('en-US');

export function fitForKid(specs: BikeSpecs, law: StateLaw): FitNote | null {
  const speeds = law.ebike_classes
    .map((c) => c.max_assisted_speed_mph.value)
    .filter((v): v is number => typeof v === 'number');
  const caps = law.ebike_classes.map((c) => c.max_watts.value);
  const st = law.state_name;

  // Highest speed in any mode, against the fastest e-bike class the state allows.
  const topClass = speeds.length ? Math.max(...speeds) : null;
  if (topClass != null && specs.max_speed_mph != null && specs.max_speed_mph > topClass) {
    return {
      title: TITLE,
      text: `It can reach ${num(specs.max_speed_mph)} mph. The fastest e-bike ${st} allows tops out at ${num(topClass)} mph, ${TAIL}`,
    };
  }

  // Rated (nominal) motor power, only when every class has a numeric cap.
  const numericCaps = caps.filter((v): v is number => typeof v === 'number');
  const topCap = caps.length && numericCaps.length === caps.length ? Math.max(...numericCaps) : null;
  if (topCap != null && specs.motor_watts != null && specs.motor_watts > topCap) {
    return {
      title: TITLE,
      text: `Its motor is rated at ${num(specs.motor_watts)} watts. E-bikes in ${st} top out at ${num(topCap)}, ${TAIL}`,
    };
  }

  return null;
}
