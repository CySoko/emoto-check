import { expect, test } from 'vitest';
import { normalizeModelName, findInCatalog } from '@/lib/catalog';
import { sampleCatalog } from './fixtures/catalog-sample';

test('normalize drops case, spaces, hyphens and punctuation', () => {
  expect(normalizeModelName('Sur-Ron  Light.Bee X!')).toBe('surronlightbeex');
});
test.each(['surron light bee x', 'Sur-Ron LightBee X', 'SUR RON Light Bee-X', 'Sur Ron LBX'])('matches %s', (n) => {
  expect(findInCatalog(n, sampleCatalog)?.model).toBe('Sur-Ron Light Bee X');
});
test('matches a model inside a longer title', () => {
  expect(findInCatalog('2023 Talaria Sting MX3 low miles', sampleCatalog)?.model).toBe('Talaria Sting');
});
test('unknown → null', () => expect(findInCatalog('Super73 RX', sampleCatalog)).toBeNull());
