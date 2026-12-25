import assert from "node:assert/strict";
import test from "node:test";
import {
  BLOCKED_ROBOTS_TXT,
  absoluteUrl,
  catalogSeo,
  cmsHead,
  isIndexablePath,
  jsonLd,
  productGroupLd,
  productLd,
  productSeoText,
  robotsHeader,
  robotsTxt,
  sitemapXml,
  socialMeta,
  websiteLd,
} from "./seo.ts";

test("private and unsafe paths stay out of the sitemap", () => {
  assert.equal(isIndexablePath("/admin"), false);
  assert.equal(isIndexablePath("/admin/orders"), false);
  assert.equal(isIndexablePath("/order/SH-1"), false);
  assert.equal(isIndexablePath("/checkout"), false);
  assert.equal(isIndexablePath("//evil.example"), false);
  assert.equal(isIndexablePath("/product/black-seed"), true);
  const xml = sitemapXml("https://shop.example", [
    "/product/a&b",
    "/admin",
    "/account",
    "/product/a&b",
  ]);
  const encoded = "a" + "&" + "amp;b";
  assert.match(xml, new RegExp(encoded));
  assert.equal(xml.includes("/admin"), false);
  assert.equal(xml.includes("/account"), false);
  assert.equal(xml.split(encoded).length, 2);
});

test("robots points at the sitemap and blocks the desk", () => {
  const text = robotsTxt("https://shop.example");
  assert.match(text, /Disallow: \/admin/);
  assert.match(text, /Sitemap: https:\/\/shop\.example\/sitemap\.xml/);
  assert.equal(robotsTxt("not a host").includes("Sitemap:"), false);
  assert.equal(absoluteUrl("http://", "/products"), null);
});

test("product structured data has no rating and stores rials", () => {
  const data = productLd({
    origin: "https://shop.example",
    name: "روغن <سیاه>",
    description: "پرس سرد",
    slug: "black",
    sku: "SKU-1",
    priceIrr: 28900000,
    inStock: true,
    imageUrl: "",
  });
  const raw = jsonLd(data);
  assert.equal(raw.includes("aggregateRating"), false);
  assert.equal(raw.includes("review"), false);
  assert.match(raw, /"priceCurrency":"IRR"/);
  assert.match(raw, /"price":"28900000"/);
  assert.match(raw, /\\u003c/);
});

test("T20: share tags use absolute URLs and fall back to the default image", () => {
  const meta = socialMeta({
    origin: "https://shahoo.example",
    path: "/product/sesame",
    title: "روغن",
    description: "توضیح",
    image: "/media/file/abc",
    type: "product",
  });
  const get = (key: string) =>
    meta.find((m) => ("property" in m ? m.property : m.name) === key)?.content;
  assert.equal(get("og:image"), "https://shahoo.example/media/file/abc");
  assert.equal(get("og:url"), "https://shahoo.example/product/sesame");
  assert.equal(get("og:type"), "product");
  const fallback = socialMeta({
    origin: "https://shahoo.example",
    title: "t",
    description: "d",
    image: "https://evil.example/x.jpg",
  });
  assert.equal(
    fallback.find((m) => "property" in m && m.property === "og:image")?.content,
    "https://shahoo.example/og.jpg",
  );
  const noOrigin = socialMeta({ origin: "", title: "t", description: "d" });
  assert.equal(
    noOrigin.some((m) => "property" in m && (m.property === "og:image" || m.property === "og:url")),
    false,
    "never a relative og:image",
  );
});

test("a product with empty SEO fields gets its own title and description", () => {
  const product = {
    name: "روغن الف",
    shortDescription: "توضیح الف",
    seoTitle: "",
    seoDescription: "",
  };
  assert.deepEqual(productSeoText(product), {
    title: "قیمت و خرید روغن الف | شاهو",
    description: "توضیح الف",
  });
  assert.equal(productSeoText({ ...product, seoTitle: "عنوان" }).title, "عنوان");
  assert.equal(
    productSeoText({ ...product, name: "روغن الف شاهو" }).title,
    "قیمت و خرید روغن الف شاهو",
  );
});

test("closed robots lets assistants read a shared link but keeps crawlers out", () => {
  const [assistants, everyone] = BLOCKED_ROBOTS_TXT.split("\n\n");
  assert.match(assistants, /User-agent: Claude-User/);
  assert.match(assistants, /Allow: \//);
  assert.match(assistants, /Disallow: \/admin/);
  assert.equal(everyone, "User-agent: *\nDisallow: /\n");
});

test("indexing stays closed until the owner enables it", () => {
  const url = { host: "shahoo.example", pathname: "/product/a" };
  for (const value of [undefined, "", "1", "true"])
    assert.match(robotsHeader({ SEARCH_INDEXING: value }, url) ?? "", /noindex/);
  const env = { SEARCH_INDEXING: "enabled", APP_URL: "https://shahoo.example" };
  assert.equal(robotsHeader(env, url), null);
  assert.match(robotsHeader(env, { ...url, host: "shahoo.vercel.app" }) ?? "", /noindex/);
  for (const pathname of ["/admin", "/account/orders", "/cart", "/api/health", "/payment/x"])
    assert.match(robotsHeader(env, { ...url, pathname }) ?? "", /noindex/);
});

test("only stocked category views are indexable, filters point at the base page", () => {
  const categories = [
    { slug: "oils", name: "روغن‌ها", description: "" },
    { slug: "empty", name: "خالی", description: "" },
  ];
  const input = { categories, stockedCategories: ["oils"], q: "" };
  assert.equal(catalogSeo({ ...input, category: "all" }).path, "/products");
  const oils = catalogSeo({ ...input, category: "oils" });
  assert.equal(oils.path, "/products?category=oils");
  assert.equal(oils.heading, "روغن‌ها");
  for (const category of ["empty", "unknown"]) {
    const seo = catalogSeo({ ...input, category });
    assert.equal(seo.indexable, false);
    assert.equal(seo.path, null);
  }
  assert.equal(catalogSeo({ ...input, category: "all", q: "x" }).indexable, false);
});

test("sizes are described as variants of one product, each with its own URL", () => {
  const data = productGroupLd({
    origin: "https://shop.example",
    name: "روغن",
    description: "d",
    slug: "a",
    groupId: "p1",
    imageUrl: "",
    variants: [
      { sku: "A-30", label: "۳۰", priceIrr: 10, inStock: false },
      { sku: "A-60", label: "۶۰", priceIrr: 20, inStock: true },
    ],
  });
  assert.equal(data.hasVariant.length, 2);
  assert.equal(data.hasVariant[0].offers.url, "https://shop.example/product/a?sku=A-30");
  assert.equal(data.hasVariant[0].offers.availability, "https://schema.org/OutOfStock");
  assert.equal(data.hasVariant[1].offers.price, "20");
  assert.equal(JSON.stringify(data).includes("aggregateRating"), false);
});

test("sitemap dates, site name and content page fallbacks", () => {
  const xml = sitemapXml("https://shop.example", [
    { path: "/products?category=oils", lastmod: new Date("2026-05-06T10:00:00Z") },
    "/",
  ]);
  assert.ok(
    xml.includes(
      "<loc>https://shop.example/products?category=oils</loc><lastmod>2026-05-06</lastmod>",
    ),
  );
  assert.ok(xml.includes("<loc>https://shop.example/</loc></url>"));
  assert.equal(websiteLd("https://shop.example").url, "https://shop.example/");
  const head = cmsHead(
    { origin: "https://shop.example", title: "الف", seoTitle: "", seoDescription: "" },
    "/about",
  );
  assert.equal(head.meta[0] && "title" in head.meta[0] ? head.meta[0].title : "", "الف | شاهو");
});
