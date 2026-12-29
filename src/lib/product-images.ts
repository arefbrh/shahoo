/**
 * Product photos shipped with the app (public/assets/products). They are only a
 * fallback: an image attached to the product in the admin desk always wins.
 */
const BUNDLED_SLUGS = new Set([
  "oil-argan",
  "oil-bitter-almond",
  "oil-black-seed",
  "oil-castor",
  "oil-cedar",
  "oil-chamomile",
  "oil-coconut",
  "oil-hazelnut",
  "oil-lemon",
  "oil-pomegranate-seed",
  "oil-poppy-seed",
  "oil-pumpkin-seed",
  "oil-rosemary",
  "oil-sweet-almond",
  "oil-tea-tree",
  "oil-violet-sesame",
  "oil-walnut",
  "oil-wheat-germ",
]);

export function bundledProductImage(slug: string): string {
  return BUNDLED_SLUGS.has(slug) ? `/assets/products/${slug}.webp` : "";
}

export function productImageUrl(slug: string, attached: string | null | undefined): string {
  return attached || bundledProductImage(slug);
}
