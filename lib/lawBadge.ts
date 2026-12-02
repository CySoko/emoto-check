// Constitution rule 2: unverified states must always be labeled. This function
// decides the badge state from the law entry — extracted so it can be unit-tested.
export type BadgeState = 'verified' | 'unverified';

export function lawBadge(verified: boolean): BadgeState {
  return verified ? 'verified' : 'unverified';
}
