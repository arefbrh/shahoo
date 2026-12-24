import { createFileRoute } from "@tanstack/react-router";
import { CatalogView } from "@/components/site/catalog-view";
import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbLd, canonicalLink, catalogSeo, socialMeta } from "@/lib/seo";
import { listCatalog } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";

type Search = {
  category?: string;
  sort?: "popular" | "price-asc" | "price-desc" | "newest" | "rating";
  q?: string;
  max?: number;
  organic?: boolean;
  discounted?: boolean;
  best?: boolean;
  available?: boolean;
};

function flag(value: unknown) {
  return value === true || value === "true" || value === "1";
}

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const sort = search.sort;
    const parsed: Search = {};
    if (typeof search.category === "string") parsed.category = search.category;
    if (
      sort === "price-asc" ||
      sort === "price-desc" ||
      sort === "newest" ||
      sort === "rating" ||
      sort === "popular"
    ) {
      parsed.sort = sort;
    }
    if (typeof search.q === "string") parsed.q = search.q;
    if (search.max !== undefined && search.max !== "") parsed.max = Number(search.max) || undefined;
    if (flag(search.organic)) parsed.organic = true;
    if (flag(search.discounted)) parsed.discounted = true;
    if (flag(search.best)) parsed.best = true;
    if (flag(search.available)) parsed.available = true;
    return parsed;
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [data, origin] = await Promise.all([
      listCatalog({
        data: {
          category: deps.category,
          sort: deps.sort,
          q: deps.q,
          maxToman: deps.max,
          organic: deps.organic,
          discounted: deps.discounted,
          best: deps.best,
          available: deps.available,
        },
      }),
      getSeoOrigin(),
    ]);
    return { ...data, origin };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "محصولات شاهو" }] };
    const seo = catalogSeo({ ...loaderData, ...loaderData.query });
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        // Links on the page should still be followed, unlike private pages.
        ...(seo.indexable ? [] : [{ name: "robots", content: "noindex, follow" }]),
        ...socialMeta({
          origin: loaderData.origin,
          path: seo.path ?? undefined,
          title: seo.title,
          description: seo.description,
        }),
      ],
      links: seo.path ? canonicalLink(loaderData.origin, seo.path) : [],
    };
  },
  component: ProductsPage,
});

function ProductsPage() {
  const data = Route.useLoaderData();
  const seo = catalogSeo({ ...data, ...data.query });
  return (
    <>
      {data.query.category !== "all" && seo.path ? (
        <JsonLd
          data={breadcrumbLd(data.origin, [
            { name: "شاهو", path: "/" },
            { name: "محصولات", path: "/products" },
            { name: seo.heading, path: seo.path },
          ])}
        />
      ) : null}
      <CatalogView
        products={data.products}
        categories={data.categories}
        query={data.query}
        heading={seo.heading}
        intro={seo.intro}
      />
    </>
  );
}
