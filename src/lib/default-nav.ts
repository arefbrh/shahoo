/** Links shown while a CMS menu has no active item, so the header and footer are never blank. */
export const DEFAULT_NAV = {
  header: [
    { label: "خانه", href: "/" },
    { label: "محصولات", href: "/products" },
    { label: "مجله", href: "/magazine" },
    { label: "درباره ما", href: "/about" },
    { label: "تماس", href: "/contact" },
  ],
  "footer-shop": [{ label: "همه محصولات", href: "/products" }],
  "footer-help": [
    { label: "ارسال", href: "/shipping" },
    { label: "بازگشت کالا", href: "/returns" },
    { label: "پرسش‌ها", href: "/faq" },
    { label: "حریم خصوصی", href: "/privacy" },
    { label: "قوانین", href: "/terms" },
  ],
};

export function menuOrDefault<T extends { label: string; href: string }>(
  items: T[],
  key: keyof typeof DEFAULT_NAV,
): { label: string; href: string }[] {
  return items.length ? items : DEFAULT_NAV[key];
}
