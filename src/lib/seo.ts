const PRIVATE = ["/admin", "/account", "/cart", "/checkout", "/order", "/search", "/wishlist"];

export function isIndexablePath(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("..") || path.includes("\\"))
    return false;
  const bare = path.split("?")[0] ?? path;
  return !PRIVATE.some((prefix) => bare === prefix || bare.startsWith(`${prefix}/`));
}

export function publicOrigin(value: string): string {
  const origin = value.trim().replace(/\/$/, "");
  if (!/^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)) return "";
  return origin;
}

export function absoluteUrl(origin: string, path: string): string | null {
  const base = publicOrigin(origin);
  if (!base || !isIndexablePath(path)) return null;
  return `${base}${path}`;
}

/** CMS pages served at /{slug}; /pages/{slug} redirects there so each page has one URL. */
export const ROOT_PAGES = new Set([
  "about",
  "contact",
  "faq",
  "shipping",
  "returns",
  "privacy",
  "terms",
]);

export const STORE_DESCRIPTION =
  "فروشگاه محصولات طبیعی شاهو؛ روغن‌های گیاهی در حجم‌های ۳۰، ۶۰ و ۱۲۰ میلی‌لیتر.";

/** Search engines stay blocked until the owner sets SEARCH_INDEXING=enabled and redeploys. */
export function searchIndexingEnabled(env: Record<string, string | undefined>): boolean {
  return env.SEARCH_INDEXING?.trim().toLowerCase() === "enabled";
}

/**
 * X-Robots-Tag value for one response, or null when the URL may be indexed. A host other
 * than APP_URL (for example a *.vercel.app alias) is never indexed: it would duplicate the shop.
 */
export function robotsHeader(
  env: Record<string, string | undefined>,
  url: { host: string; pathname: string },
): string | null {
  if (!searchIndexingEnabled(env)) return "noindex, nofollow, noarchive, nosnippet";
  const canonical = publicOrigin(env.APP_URL ?? "");
  if (canonical && new URL(canonical).host !== url.host)
    return "noindex, nofollow, noarchive, nosnippet";
  const path = url.pathname;
  if (!isIndexablePath(path) || path.startsWith("/api/") || path.startsWith("/payment/"))
    return "noindex, nofollow";
  return null;
}

const PRIVATE_PATHS = [
  "/admin",
  "/account",
  "/cart",
  "/checkout",
  "/order",
  "/search",
  "/wishlist",
];

/** Fetchers that open a page only because a person asked an assistant about it. */
const AI_ASSISTANT_AGENTS = ["ChatGPT-User", "Claude-User", "Perplexity-User", "MistralAI-User"];

/** While indexing is closed, crawlers stay out but assistants may read a shared link. */
export const BLOCKED_ROBOTS_TXT = `${[
  ...AI_ASSISTANT_AGENTS.map((agent) => `User-agent: ${agent}`),
  "Allow: /",
  ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
  "",
  "User-agent: *",
  "Disallow: /",
].join("\n")}\n`;

export function categoryPath(slug: string): string {
  return `/products?category=${encodeURIComponent(slug)}`;
}

/** Title, description and indexing rule for the catalog and its category views. */
export function catalogSeo(input: {
  categories: Array<{ slug: string; name: string; description: string }>;
  stockedCategories: string[];
  category: string;
  q: string;
}): {
  heading: string;
  intro: string;
  title: string;
  description: string;
  path: string | null;
  indexable: boolean;
} {
  const base = {
    heading: "فروشگاه محصولات شاهو",
    intro: "روغن‌های گیاهی شاهو. تمامی قیمت‌ها به تومان است.",
    title: "خرید روغن‌های گیاهی | فروشگاه شاهو",
    description: "روغن‌های گیاهی شاهو در حجم‌های ۳۰، ۶۰ و ۱۲۰ میلی‌لیتر.",
  };
  const all = input.category === "all";
  const category = all ? undefined : input.categories.find((c) => c.slug === input.category);
  const stocked = category ? input.stockedCategories.includes(category.slug) : false;
  // Search results and empty or unknown categories are not landing pages.
  const indexable = !input.q && (all || stocked);
  if (!category) return { ...base, path: indexable ? "/products" : null, indexable };
  const description = category.description.trim();
  return {
    heading: category.name,
    intro: description || "تمامی قیمت‌ها به تومان است.",
    title: `خرید ${category.name} | شاهو`,
    description: description || `فهرست و قیمت ${category.name} در فروشگاه شاهو.`,
    path: indexable ? categoryPath(category.slug) : null,
    indexable,
  };
}

/** Title and description for a product whose SEO fields were left empty. */
export function productSeoText(product: {
  name: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
}) {
  const brand = product.name.includes("شاهو") ? "" : " | شاهو";
  return {
    title: product.seoTitle.trim() || `قیمت و خرید ${product.name}${brand}`,
    description: product.seoDescription.trim() || product.shortDescription.trim(),
  };
}

export const DEFAULT_OG_IMAGE = "/og.jpg";

/**
 * Open Graph / Twitter tags for one page (T20). URLs are absolute or left out:
 * crawlers ignore a relative og:image. A page image that is not a same-site
 * path falls back to the default share image.
 */
export function socialMeta(input: {
  origin: string;
  path?: string;
  title: string;
  description: string;
  image?: string | null;
  type?: "website" | "product" | "article";
}): Array<{ property: string; content: string } | { name: string; content: string }> {
  const image =
    (input.image && absoluteUrl(input.origin, input.image)) ||
    absoluteUrl(input.origin, DEFAULT_OG_IMAGE);
  const url = input.path ? absoluteUrl(input.origin, input.path) : null;
  const meta: Array<{ property: string; content: string } | { name: string; content: string }> = [
    { property: "og:title", content: input.title },
    { property: "og:description", content: input.description },
    { property: "og:type", content: input.type ?? "website" },
    { property: "og:locale", content: "fa_IR" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
  if (url) meta.push({ property: "og:url", content: url });
  if (image)
    meta.push({ property: "og:image", content: image }, { name: "twitter:image", content: image });
  return meta;
}

/** Head tags for a plain content page; an empty CMS field falls back to the page title. */
export function pageHead(input: {
  origin: string;
  path: string;
  title: string;
  description: string;
}) {
  return {
    meta: [
      { title: input.title },
      { name: "description", content: input.description },
      ...socialMeta(input),
    ],
    links: canonicalLink(input.origin, input.path),
  };
}

export function cmsHead(
  page:
    { origin: string; title: string; seoTitle: string; seoDescription: string } | null | undefined,
  path: string,
  missingTitle = "شاهو",
) {
  if (!page) return { meta: [{ title: missingTitle }] };
  return pageHead({
    origin: page.origin,
    path,
    title: page.seoTitle.trim() || `${page.title} | شاهو`,
    description: page.seoDescription.trim() || STORE_DESCRIPTION,
  });
}

export function escapeXml(value: string): string {
  const amp = "&" + "amp;";
  const lt = "&" + "lt;";
  const gt = "&" + "gt;";
  const quot = "&" + "quot;";
  const apos = "&" + "apos;";
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return amp;
    if (char === "<") return lt;
    if (char === ">") return gt;
    if (char === '"') return quot;
    return apos;
  });
}

export type SitemapEntry = { path: string; lastmod?: Date | null };

export function sitemapXml(origin: string, entries: Array<string | SitemapEntry>): string {
  const urls = new Map<string, string>();
  for (const entry of entries) {
    const { path, lastmod } = typeof entry === "string" ? { path: entry, lastmod: null } : entry;
    const loc = absoluteUrl(origin, path);
    if (!loc) continue;
    const date =
      lastmod && !Number.isNaN(lastmod.getTime())
        ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`
        : "";
    urls.set(loc, `  <url><loc>${escapeXml(loc)}</loc>${date}</url>`);
  }
  const body = [...urls.keys()]
    .sort()
    .map((loc) => urls.get(loc))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function robotsTxt(origin: string): string {
  const lines = ["User-agent: *", "Allow: /", ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`)];
  const map = absoluteUrl(origin, "/sitemap.xml");
  if (map) lines.push(`Sitemap: ${map}`);
  return `${lines.join("\n")}\n`;
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function canonicalLink(
  origin: string,
  path: string,
): Array<{ rel: "canonical"; href: string }> {
  const href = absoluteUrl(origin, path);
  return href ? [{ rel: "canonical", href }] : [];
}

export const noindex = { name: "robots", content: "noindex, nofollow" } as const;

export function organizationLd(input: { origin: string; name: string; description: string }) {
  const url = absoluteUrl(input.origin, "/");
  const logo = absoluteUrl(input.origin, "/assets/brand/shahoo-logo-primary.png");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    alternateName: "SHAHOO",
    description: input.description,
    ...(url ? { url } : {}),
    ...(logo ? { logo } : {}),
  };
}

/** Tells search engines which name to show for the site. */
export function websiteLd(origin: string) {
  const url = absoluteUrl(origin, "/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "شاهو",
    alternateName: ["SHAHOO", "فروشگاه شاهو"],
    inLanguage: "fa-IR",
    ...(url ? { url } : {}),
  };
}

export function breadcrumbLd(origin: string, items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => {
      const href = absoluteUrl(origin, item.path);
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        ...(href ? { item: href } : {}),
      };
    }),
  };
}

function productImage(origin: string, imageUrl: string): string | null {
  if (imageUrl.startsWith("https://")) return imageUrl;
  return imageUrl.startsWith("/") ? absoluteUrl(origin, imageUrl) : null;
}

function offerLd(priceIrr: number, inStock: boolean, url: string | null) {
  return {
    "@type": "Offer",
    priceCurrency: "IRR",
    price: String(Math.trunc(priceIrr)),
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    ...(url ? { url } : {}),
  };
}

export function productLd(input: {
  origin: string;
  name: string;
  description: string;
  slug: string;
  sku: string;
  priceIrr: number;
  inStock: boolean;
  imageUrl: string;
}) {
  const url = absoluteUrl(input.origin, `/product/${input.slug}`);
  const image = productImage(input.origin, input.imageUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    sku: input.sku,
    brand: { "@type": "Brand", name: "شاهو" },
    ...(image ? { image } : {}),
    offers: offerLd(input.priceIrr, input.inStock, url),
  };
}

/** One product sold in several sizes: each size is a variant with its own SKU, price and URL. */
export function productGroupLd(input: {
  origin: string;
  name: string;
  description: string;
  slug: string;
  groupId: string;
  imageUrl: string;
  variants: Array<{ sku: string; label: string; priceIrr: number; inStock: boolean }>;
}) {
  const url = absoluteUrl(input.origin, `/product/${input.slug}`);
  const image = productImage(input.origin, input.imageUrl);
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: input.name,
    description: input.description,
    productGroupID: input.groupId,
    brand: { "@type": "Brand", name: "شاهو" },
    variesBy: "https://schema.org/size",
    ...(url ? { url } : {}),
    hasVariant: input.variants.map((variant) => ({
      "@type": "Product",
      name: `${input.name} ${variant.label}`,
      description: input.description,
      sku: variant.sku,
      size: variant.label,
      ...(image ? { image } : {}),
      offers: offerLd(
        variant.priceIrr,
        variant.inStock,
        url ? `${url}?sku=${encodeURIComponent(variant.sku)}` : null,
      ),
    })),
  };
}

export function articleLd(input: {
  origin: string;
  slug: string;
  title: string;
  description: string;
  image?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string;
  section?: string;
}) {
  const url = absoluteUrl(input.origin, `/magazine/${input.slug}`);
  const image = input.image ? productImage(input.origin, input.image) : null;
  const logo = absoluteUrl(input.origin, "/assets/brand/shahoo-logo-primary.png");
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    inLanguage: "fa",
    ...(image ? { image } : {}),
    ...(input.publishedAt ? { datePublished: input.publishedAt } : {}),
    ...(input.updatedAt ? { dateModified: input.updatedAt } : {}),
    ...(input.authorName ? { author: { "@type": "Organization", name: input.authorName } } : {}),
    ...(input.section ? { articleSection: input.section } : {}),
    publisher: { "@type": "Organization", name: "شاهو", ...(logo ? { logo } : {}) },
    ...(url ? { mainEntityOfPage: url } : {}),
  };
}

export function faqLd(entries: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}

export function webPageLd(input: {
  origin: string;
  path: string;
  title: string;
  description: string;
}) {
  const url = absoluteUrl(input.origin, input.path);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.title,
    description: input.description,
    inLanguage: "fa",
    ...(url ? { url } : {}),
  };
}
