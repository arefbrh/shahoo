import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/site/article-body";
import { JsonLd } from "@/components/site/json-ld";
import { ProductCardView } from "@/components/site/product-card";
import { pageKicker, pageTitle } from "@/components/site/ui";
import { articleLd, breadcrumbLd, canonicalLink, faqLd, socialMeta } from "@/lib/seo";
import { faqEntries } from "@/lib/article-markdown";
import type { ProductCard } from "@/lib/store-types";
import { getArticle } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";
import { toPersianNum } from "@/lib/format";

export const Route = createFileRoute("/magazine/$articleId")({
  loader: async ({ params }) => {
    const [article, origin] = await Promise.all([
      getArticle({ data: { slug: params.articleId } }),
      getSeoOrigin(),
    ]);
    if (!article) throw notFound();
    return { article, origin };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.article.seoTitle || loaderData?.article.title || "مجله شاهو" },
      {
        name: "description",
        content: loaderData?.article.seoDescription || loaderData?.article.excerpt || "",
      },
      ...(loaderData
        ? socialMeta({
            origin: loaderData.origin,
            path: `/magazine/${loaderData.article.slug}`,
            title: loaderData.article.seoTitle || loaderData.article.title,
            description: loaderData.article.seoDescription || loaderData.article.excerpt || "",
            image: loaderData.article.coverUrl,
            type: "article",
          })
        : []),
    ],
    links: loaderData
      ? canonicalLink(loaderData.origin, `/magazine/${loaderData.article.slug}`)
      : [],
  }),
  component: ArticlePage,
});

function ArticlePage() {
  const { article, origin } = Route.useLoaderData();
  const faq = faqEntries(article.content);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd
        data={breadcrumbLd(origin, [
          { name: "شاهو", path: "/" },
          { name: "مجله", path: "/magazine" },
          { name: article.title, path: `/magazine/${article.slug}` },
        ])}
      />
      <JsonLd
        data={articleLd({
          origin,
          slug: article.slug,
          title: article.title,
          description: article.excerpt,
          image: article.coverUrl,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          authorName: article.authorName,
          section: article.categoryName,
        })}
      />
      {faq.length ? <JsonLd data={faqLd(faq)} /> : null}
      <header className="rounded-3xl border border-line border-t-4 border-t-gold bg-gradient-to-b from-cream to-paper p-5 sm:p-8">
        <p className={pageKicker}>{article.categoryName}</p>
        <h1 className={pageTitle}>{article.title}</h1>
        <p className="mt-3 text-sm text-muted">
          {article.authorName} · {toPersianNum(article.readMinutes)} دقیقه مطالعه
        </p>
        {article.coverUrl ? (
          <img
            src={article.coverUrl}
            alt={article.coverAlt || article.title}
            decoding="async"
            className="mx-auto mt-5 h-64 w-full rounded-2xl object-contain sm:h-80"
          />
        ) : null}
      </header>
      <ArticleBody content={article.content} />
      <p className="mt-8 rounded-2xl border border-line bg-paper p-4 text-sm leading-7 text-muted">
        مطالب مجله برای آشنایی عمومی است و جای تشخیص و تجویز پزشک را نمی‌گیرد. در بارداری، شیردهی،
        بیماری زمینه‌ای یا برای کودکان، پیش از مصرف با پزشک مشورت کنید.
      </p>
      {article.related.length ? (
        <div className="mt-10">
          <h2 className="mb-4 font-bold text-forest">محصولات مرتبط</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {article.related.map((product: ProductCard) => (
              <ProductCardView key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}
      <Link
        to="/magazine"
        className="mt-8 inline-flex min-h-11 items-center text-sm font-bold text-forest"
      >
        بازگشت به مجله
      </Link>
    </article>
  );
}
