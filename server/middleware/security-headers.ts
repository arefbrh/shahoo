import { CSP_NONCE_HEADER, newCspNonce, securityHeaders } from "../../src/lib/security-headers.ts";

interface HeaderEvent {
  url: URL;
  req?: Request;
}

/**
 * Adds security headers to every response. Search indexing is intentionally
 * disabled during the pre-SEO preparation period (TBD: remove after SEO launch).
 */
export default async function securityHeaderMiddleware(
  event: HeaderEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  let nonce: string | undefined;
  try {
    nonce = newCspNonce();
    event.req?.headers.set(CSP_NONCE_HEADER, nonce);
    if (event.req?.headers.get(CSP_NONCE_HEADER) !== nonce) nonce = undefined;
  } catch {
    nonce = undefined;
  }
  const result = await next();
  if (!(result instanceof Response)) return result;
  const headers = new Headers(result.headers);
  for (const [key, value] of Object.entries(
    securityHeaders(event.url.protocol === "https:", process.env, nonce),
  )) {
    if (key === "Content-Security-Policy" || !headers.has(key)) headers.set(key, value);
  }

  // Defense-in-depth: tell compliant crawlers not to index or retain snippets.
  // robots.txt separately asks crawlers not to fetch site URLs at all.
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");

  return new Response(result.body, {
    status: result.status,
    statusText: result.statusText,
    headers,
  });
}
