import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "../db/client";
import { ensureSeed } from "../db/seed";
import { ensureMagazineImport } from "../content/magazine-import.ts";
import { categoryPath, ROOT_PAGES, type SitemapEntry } from "../../lib/seo.ts";
import { articles, productCategories, products, sitePages } from "../db/schema";

const FIXED = ["/", "/products", "/contact"];

function newest(dates: Date[]): Date | null {
  return dates.length ? new Date(Math.max(...dates.map((date) => date.getTime()))) : null;
}

export async function publicEntries(): Promise<SitemapEntry[]> {
  await ensureSeed();
  const db = await getDb();
  await ensureMagazineImport(db);
  const [productRows, articleRows, pageRows] = await Promise.all([
    // A product in a hidden category answers 404, so it must not be listed.
    db
      .select({
        slug: products.slug,
        category: productCategories.slug,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(productCategories, eq(productCategories.id, products.categoryId))
      .where(
        and(
          eq(products.status, "published"),
          isNull(products.deletedAt),
          eq(productCategories.isActive, true),
          isNull(productCategories.deletedAt),
        ),
      ),
    db
      .select({ slug: articles.slug, updatedAt: articles.updatedAt })
      .from(articles)
      .where(and(eq(articles.status, "published"), isNull(articles.deletedAt))),
    db
      .select({ slug: sitePages.slug, updatedAt: sitePages.updatedAt })
      .from(sitePages)
      .where(eq(sitePages.isPublished, true)),
  ]);
  const categories = new Map<string, Date[]>();
  for (const row of productRows)
    categories.set(row.category, [...(categories.get(row.category) ?? []), row.updatedAt]);
  return [
    ...FIXED.map((path) => ({ path })),
    // Only categories that have something to show.
    ...[...categories].map(([slug, dates]) => ({
      path: categoryPath(slug),
      lastmod: newest(dates),
    })),
    // An empty magazine is not worth indexing.
    ...(articleRows.length ? [{ path: "/magazine" }] : []),
    ...pageRows
      .filter((row) => row.slug.toLowerCase() !== "oil-guide")
      .map((row) => ({
        path: ROOT_PAGES.has(row.slug) ? `/${row.slug}` : `/pages/${row.slug}`,
        lastmod: row.updatedAt,
      })),
    ...productRows.map((row) => ({ path: `/product/${row.slug}`, lastmod: row.updatedAt })),
    ...articleRows.map((row) => ({ path: `/magazine/${row.slug}`, lastmod: row.updatedAt })),
  ];
}

export async function publicPaths(): Promise<string[]> {
  return [...new Set((await publicEntries()).map((entry) => entry.path))];
}
