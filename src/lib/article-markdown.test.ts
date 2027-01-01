import assert from "node:assert/strict";
import test from "node:test";
import {
  parseArticle,
  parseInline,
  articleSections,
  coverProductSlug,
  faqEntries,
} from "./article-markdown.ts";

test("plain legacy paragraphs stay paragraphs", () => {
  const blocks = parseArticle("اول\n\nدوم");
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["paragraph", "paragraph"],
  );
});

test("headings, lists and tables", () => {
  const blocks = parseArticle(
    "# الف\n\n### ب\n\n- یک\n- دو\n\n1. سه\n\n| a | b |\n|---|---|\n| 1 | 2 |",
  );
  assert.deepEqual(
    blocks.map((b) => (b.type === "heading" ? `h${b.level}` : b.type)),
    ["h2", "h3", "list", "list", "table"],
  );
});

test("only internal shop/magazine and https links become links", () => {
  for (const href of ["/product/oil-black-seed", "/magazine/castor-oil", "https://example.org/a"]) {
    assert.equal(parseInline(`[x](${href})`)[0].type, "link", href);
  }
  for (const href of ["javascript:alert%281%29", "//evil.test", "http://example.org", "/admin"]) {
    assert.deepEqual(parseInline(`[x](${href})`), [{ type: "text", text: "x" }], href);
  }
});

test("bold can wrap a link and markup is never interpreted as HTML", () => {
  const [bold] = parseInline("**[x](/product/oil-argan)**");
  assert.equal(bold.type, "bold");
  assert.deepEqual(parseInline("<script>"), [{ type: "text", text: "<script>" }]);
});

test("sections, FAQ entries and cover product come from the article text", () => {
  const source =
    "مقدمه [روغن](/product/oil-castor)\n\n## پرسش‌های پرتکرار\n\n### سؤال؟\n\n**بله**، مفید است.\n\n## منابع\n\n- مرجع";
  const { intro, sections } = articleSections(source);
  assert.equal(intro.length, 1);
  assert.deepEqual(
    sections.map((s) => s.kind),
    ["faq", "sources"],
  );
  assert.deepEqual(faqEntries(source), [{ question: "سؤال؟", answer: "بله، مفید است." }]);
  assert.equal(coverProductSlug(source), "oil-castor");
  assert.equal(coverProductSlug("بدون پیوند"), null);
});
