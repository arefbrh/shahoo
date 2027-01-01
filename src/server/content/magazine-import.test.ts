import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { MAGAZINE_ARTICLES } from "./magazine-articles.ts";
import { importMagazineArticles } from "./magazine-import.ts";

const migrations = join(dirname(fileURLToPath(import.meta.url)), "../../../migrations");

test("launch articles import once, with product links and revisions", async () => {
  const pg = new PGlite();
  for (const file of readdirSync(migrations)
    .filter((name) => name.endsWith(".sql"))
    .sort())
    await pg.exec(readFileSync(join(migrations, file), "utf8"));
  const db = drizzle(pg, { schema });

  assert.equal(await importMagazineArticles(db), 0, "no catalogue yet");

  await db
    .insert(schema.productCategories)
    .values({ id: "c", slug: "c", name: "c", shortName: "c" });
  const slugs = [...new Set(MAGAZINE_ARTICLES.flatMap((article) => article.products))];
  await db
    .insert(schema.products)
    .values(slugs.map((slug) => ({ id: slug, slug, name: slug, categoryId: "c", sku: slug })));

  assert.equal(await importMagazineArticles(db), 40);
  assert.equal(await importMagazineArticles(db), 0);
  const rows = await db.select().from(schema.articles);
  assert.equal(rows.length, 40);
  assert.ok(rows.every((row) => row.status === "published" && row.seoTitle && row.seoDescription));
  assert.equal((await db.select().from(schema.contentRevisions)).length, 40);
  assert.equal((await db.select().from(schema.articleProducts)).length, 125);
});
