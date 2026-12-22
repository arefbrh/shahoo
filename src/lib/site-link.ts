/**
 * Whether a CMS-editable href can be opened by the client router (T18):
 * a same-site path, not protocol-relative, not an API/media/file URL.
 * Anything else stays a normal browser navigation.
 */
export function spaHref(href: string): string | null {
  const value = href.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  const path = value.split(/[?#]/, 1)[0] ?? "";
  if (/^\/(?:api|media|assets|_serverFn)(?:\/|$)/.test(path)) return null;
  if (/\.[A-Za-z0-9]{2,5}$/.test(path)) return null;
  return value;
}

/** A click the router may take over: plain primary click, no modifier, no target. */
export function isPlainClick(
  event: {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    defaultPrevented: boolean;
  },
  target?: string | null,
): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!target || target === "_self")
  );
}

// Includes previously seeded navigation and links saved in the CMS before D-018.
export function isOilGuideLink(href: string): boolean {
  try {
    const path = new URL(href, "https://store.invalid").pathname;
    return /^\/+(?:pages\/)?oil-guide(?:\/|$)/i.test(decodeURIComponent(path));
  } catch {
    return false;
  }
}
