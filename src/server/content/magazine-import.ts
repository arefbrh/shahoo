import { inArray, isNull } from "drizzle-orm";
import type { getDb } from "../db/client";
import {
  articleCategories,
  articleProducts,
  articles,
  contentRevisions,
  products,
  settings,
} from "../db/schema.ts";
import { writeAudit } from "../auth/audit.ts";
import { MAGAZINE_ARTICLES } from "./magazine-articles.ts";

type Database = Awaited<ReturnType<typeof getDb>>;

const MARKER = "content.magazine_import_2027_01";

const CATEGORIES = [
  { id: "oil-profiles", name: "معرفی روغن‌ها", sortOrder: 1 },
  { id: "hair-care", name: "مراقبت از مو", sortOrder: 2 },
  { id: "skin-care", name: "مراقبت از پوست", sortOrder: 3 },
  { id: "massage", name: "ماساژ و سلامت", sortOrder: 4 },
  { id: "buying-guide", name: "آموزش خرید", sortOrder: 5 },
];

/**
 * Publishes the launch articles exactly once. The marker row is written in the same
 * transaction, so concurrent instances cannot import twice and an article the owner
 * later edits or retires is never brought back.
 */
export async function importMagazineArticles(db: Database): Promise<number> {
  return db.transaction(async (tx) => {
    const live = await tx
      .select({ id: products.id, slug: products.slug })
      .from(products)
      .where(isNull(products.deletedAt));
    // Without the catalogue the product links would be broken: try again later.
    if (!live.length) return 0;
    const claimed = await tx
      .insert(settings)
      .values({ key: MARKER, value: { articles: MAGAZINE_ARTICLES.length } })
      .onConflictDoNothing()
      .returning({ key: settings.key });
    if (!claimed.length) return 0;

    await tx
      .insert(articleCategories)
      .values(CATEGORIES.map((category) => ({ ...category, slug: category.id })))
      .onConflictDoNothing();
    const taken = await tx
      .select({ slug: articles.slug })
      .from(articles)
      .where(
        inArray(
          articles.slug,
          MAGAZINE_ARTICLES.map((article) => article.slug),
        ),
      );
    const skip = new Set(taken.map((row) => row.slug));
    const productIds = new Map(live.map((row) => [row.slug, row.id]));
    const now = Date.now();
    let added = 0;

    for (const [index, article] of MAGAZINE_ARTICLES.entries()) {
      if (skip.has(article.slug)) continue;
      const id = `art-${crypto.randomUUID()}`;
      const publishedAt = new Date(now - index * 1000);
      const fields = {
        categoryId: article.cat,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        authorName: article.author,
        readMinutes: article.read,
        status: "published",
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
      };
      const relatedProductIds = article.products.flatMap((slug) => productIds.get(slug) ?? []);
      await tx.insert(articles).values({ id, ...fields, publishedAt });
      if (relatedProductIds.length) {
        await tx
          .insert(articleProducts)
          .values(relatedProductIds.map((productId) => ({ articleId: id, productId })));
      }
      await tx.insert(contentRevisions).values({
        id: `rev-${crypto.randomUUID()}`,
        entityType: "article",
        entityId: id,
        version: 1,
        snapshot: {
          ...fields,
          coverMediaId: null,
          publishedAt: publishedAt.toISOString(),
          relatedProductIds,
        },
        actorId: null,
      });
      await writeAudit(tx, {
        actorType: "system",
        actorId: null,
        action: "content.article_saved",
        entityType: "article",
        entityId: id,
        metadata: { slug: article.slug, status: "published" },
      });
      added += 1;
    }
    return added;
  });
}

let pending: Promise<unknown> | null = null;

/** Runs only on the live Vercel deployment. A failure never breaks a page. */
export async function ensureMagazineImport(db: Database): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return;
  pending ??= importMagazineArticles(db).catch(() => {
    pending = null;
    console.error("magazine import failed; it will be retried");
  });
  await pending;
}
