import type { Verdict } from './types';

export const HEADLINES: Record<Verdict, string> = {
  legal: 'Legal for your kid',
  legal_with_registration: 'Legal only with registration and a license',
  private_land_only: 'Private land only',
  not_legal: 'Not legal for your kid',
  cannot_determine: "Couldn't determine",
};
