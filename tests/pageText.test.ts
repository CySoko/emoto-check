import { expect, test } from 'vitest';
import { pageToText } from '@/lib/pageText';

const filler = 'Real product description with specs. '.repeat(20);
test('strips script, style and tags and collapses whitespace', () => {
  const t = pageToText(`<html><head><style>.a{}</style><script>var x=1</script></head><body><h1>Bike</h1>\n\n<p>${filler}</p></body></html>`)!;
  expect(t).not.toContain('var x');
  expect(t).not.toContain('.a{}');
  expect(t).not.toContain('<');
  expect(t).not.toMatch(/\s{2,}/);
  expect(t.startsWith('Bike')).toBe(true);
});
test('truncates to 30,000 chars', () => {
  expect(pageToText(`<p>${'x '.repeat(40000)}</p>`)!.length).toBe(30000);
});
test('null under 200 chars of text', () => {
  expect(pageToText('<script>' + 'y'.repeat(5000) + '</script><p>Log in</p>')).toBeNull();
});
