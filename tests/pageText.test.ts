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

import { isFetchableUrl } from '@/lib/pageText';
test.each([
  'http://localhost:3000/x', 'http://127.0.0.1/', 'http://169.254.169.254/latest/meta-data', 'http://10.0.0.5/', 'http://192.168.1.1/',
  'http://172.16.0.1/', 'http://[::1]/', 'file:///etc/passwd', 'http://metadata.google.internal/', 'https://user:pw@shop.example/', 'http://0.0.0.0/',
])('blocks %s', (u) => expect(isFetchableUrl(u)).toBe(false));
test.each(['https://sur-ron.com/light-bee-x', 'http://shop.example.com/bike?id=1'])('allows %s', (u) => expect(isFetchableUrl(u)).toBe(true));
