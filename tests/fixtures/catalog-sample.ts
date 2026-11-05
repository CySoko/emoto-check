// FAKE catalog entries for tests only.
import type { CatalogEntry } from '@/lib/types';
const f = <T,>(value: T) => ({ value, source: 'https://example.test/spec' });
export const sampleCatalog: CatalogEntry[] = [
  {
    model: 'Sur-Ron Light Bee X',
    aliases: ['Surron Light Bee X', 'Sur Ron LBX', 'Light Bee X'],
    specs: {
      motor_watts: f(6000), peak_watts: f(null), max_speed_mph: f(47), advertised_speed_mph: f(47),
      unlockable: f(false), has_pedals: f(false), has_throttle: f(true), weight_lbs: f(110), off_road_only: f(true),
    },
  },
  {
    model: 'Talaria Sting',
    aliases: ['Talaria Sting MX3', 'Talaria Sting R'],
    specs: {
      motor_watts: f(6000), peak_watts: f(null), max_speed_mph: f(53), advertised_speed_mph: f(53),
      unlockable: f(false), has_pedals: f(false), has_throttle: f(true), weight_lbs: f(150), off_road_only: f(true),
    },
  },
];
