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

// Only fetch public web pages: no internal hosts, IP literals, credentials or odd ports.
export function isFetchableUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
  if (u.username || u.password) return false;
  if (u.port && u.port !== '80' && u.port !== '443') return false;
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || h.startsWith('[') || /^[\d.]+$/.test(h)) return false; // localhost, IPv6 and IPv4 literals
  if (/(^|\.)(localhost|local|internal|localdomain)$/.test(h)) return false;
  return true;
}

export async function fetchPageText(url: string): Promise<string | null> {
  try {
    let current = url;
    // Follow up to 3 redirects by hand so every hop is re-checked.
    for (let hop = 0; hop < 4; hop++) {
      if (!isFetchableUrl(current) || LOGIN_WALLED.test(new URL(current).hostname)) return null;
      const res = await fetch(current, {
        signal: AbortSignal.timeout(10000),
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
          Accept: 'text/html',
        },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return null;
        current = new URL(loc, current).toString();
        continue;
      }
      if (res.status !== 200) return null;
      return pageToText(await res.text());
    }
    return null;
  } catch {
    return null;
  }
}
