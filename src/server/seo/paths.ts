import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "../db/client";
import { ensureSeed } from "../db/seed";
import { ROOT_PAGES } from "../../lib/seo.ts";
import { articles, products, sitePages } from "../db/schema";

const FIXED = ["/", "/products", "/contact"];

export async function publicPaths(): Promise<string[]> {
  await ensureSeed();
  const db = await getDb();
  const [productRows, articleRows, pageRows] = await Promise.all([
    db
      .select({ slug: products.slug })
      .from(products)
      .where(and(eq(products.status, "published"), isNull(products.deletedAt))),
    db
      .select({ slug: articles.slug })
      .from(articles)
      .where(and(eq(articles.status, "published"), isNull(articles.deletedAt))),
    db.select({ slug: sitePages.slug }).from(sitePages).where(eq(sitePages.isPublished, true)),
  ]);
  return [
    ...FIXED,
    // An empty magazine is not worth indexing.
    ...(articleRows.length ? ["/magazine"] : []),
    ...pageRows
      .filter((row) => row.slug.toLowerCase() !== "oil-guide")
      .map((row) => (ROOT_PAGES.has(row.slug) ? `/${row.slug}` : `/pages/${row.slug}`)),
    ...productRows.map((row) => `/product/${row.slug}`),
    ...articleRows.map((row) => `/magazine/${row.slug}`),
  ];
}
