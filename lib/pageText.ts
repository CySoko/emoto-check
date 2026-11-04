const MAX = 30000;
const MIN = 200;

export function pageToText(html: string): string | null {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < MIN) return null;
  return text.slice(0, MAX);
}

// Sites that always hide listings behind a login. Don't bother fetching them.
const LOGIN_WALLED = /(^|\.)(facebook\.com|fb\.com|instagram\.com|nextdoor\.com)$/i;

export async function fetchPageText(url: string): Promise<string | null> {
  try {
    if (LOGIN_WALLED.test(new URL(url).hostname)) return null;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
        Accept: 'text/html',
      },
    });
    if (res.status !== 200) return null;
    return pageToText(await res.text());
  } catch {
    return null;
  }
}
