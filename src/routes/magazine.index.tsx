import { Link, createFileRoute } from "@tanstack/react-router";
import { toPersianNum } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import type { ArticleCard } from "@/lib/store-types";
import { pageKicker, pageTitle } from "@/components/site/ui";
import { listArticles } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";

export const Route = createFileRoute("/magazine/")({
  loader: async () => {
    const [articles, origin] = await Promise.all([listArticles(), getSeoOrigin()]);
    return { articles, origin };
  },
  head: ({ loaderData }) => {
    const head = pageHead({
      origin: loaderData?.origin ?? "",
      path: "/magazine",
      title: "مجله شاهو",
      description: "یادداشت‌های کارگاه شاهو. این مطالب توصیه پزشکی نیستند.",
    });
    // An empty magazine is not worth indexing.
    return loaderData?.articles.length
      ? head
      : { ...head, meta: [...head.meta, { name: "robots", content: "noindex, follow" }] };
  },
  component: MagazinePage,
});

function MagazinePage() {
  const { articles } = Route.useLoaderData();
  const groups = new Map<string, ArticleCard[]>();
  for (const article of articles as ArticleCard[]) {
    const list = groups.get(article.categoryName) ?? [];
    list.push(article);
    groups.set(article.categoryName, list);
  }
  const sections = [...groups].map(([name, list], i) => ({ id: `topic-${i + 1}`, name, list }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="rounded-3xl border border-line border-t-4 border-t-gold bg-gradient-to-b from-cream to-paper p-6">
        <p className={pageKicker}>SHAHOO</p>
        <h1 className={pageTitle}>مجله شاهو</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          یادداشت‌های کارگاه. این مطالب توصیه پزشکی نیستند.
        </p>
        {sections.length > 1 ? (
          <nav aria-label="موضوعات مجله" className="mt-4 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-gold bg-paper px-4 text-sm font-bold text-forest hover:bg-cream"
              >
                {section.name}
              </a>
            ))}
          </nav>
        ) : null}
      </header>
      {articles.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-line bg-paper p-5 text-sm text-muted">
          هنوز مقاله منتشرشده‌ای در مجله نیست.
        </p>
      ) : null}
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="mt-10 scroll-mt-28">
          <h2 className="border-s-4 border-gold ps-3 text-xl font-bold text-forest">
            {section.name}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.list.map((article) => (
              <Link
                key={article.slug}
                to="/magazine/$articleId"
                params={{ articleId: article.slug }}
                className="flex flex-col overflow-hidden rounded-3xl border border-line bg-paper transition hover:border-gold"
              >
                {article.coverUrl ? (
                  <img
                    src={article.coverUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-44 w-full bg-cream object-contain p-3"
                  />
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold leading-8 text-forest">{article.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-7">{article.excerpt}</p>
                  <p className="mt-auto pt-3 text-xs text-muted">
                    {toPersianNum(article.readMinutes)} دقیقه مطالعه
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
