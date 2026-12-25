import { robotsHeader } from "../../src/lib/seo.ts";
import { CSP_NONCE_HEADER, newCspNonce, securityHeaders } from "../../src/lib/security-headers.ts";

interface HeaderEvent {
  url: URL;
  req?: Request;
}

/**
 * Adds security headers to every response. Search indexing stays off until the owner
 * enables it with SEARCH_INDEXING (see robotsHeader).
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

  const robots = robotsHeader(process.env, event.url);
  if (robots) headers.set("X-Robots-Tag", robots);

  return new Response(result.body, {
    status: result.status,
    statusText: result.statusText,
    headers,
  });
}
