import type { BikeSpecs } from '@/lib/types';
export const makeSpecs = (o: Partial<BikeSpecs> = {}): BikeSpecs => ({
  model: 'Test Bike', source: 'page', is_electric_two_wheeler: true, motor_watts: 750, peak_watts: null,
  max_speed_mph: 20, advertised_speed_mph: 20, unlockable: false, has_pedals: true, has_throttle: true,
  weight_lbs: 60, missing: [], mismatches: [], claimed_model: null, photo_model: null, model_mismatch: null, mod_signs: [], off_road_only: null, ...o,
});
