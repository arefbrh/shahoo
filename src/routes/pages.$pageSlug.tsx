import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead, ROOT_PAGES } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/pages/$pageSlug")({
  loader: async ({ params }) => {
    if (ROOT_PAGES.has(params.pageSlug))
      throw redirect({ href: `/${params.pageSlug}`, statusCode: 301 });
    const page = await getPage({ data: { slug: params.pageSlug } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, `/pages/${loaderData?.slug}`),
  component: CmsPageRoute,
});

function CmsPageRoute() {
  const page = Route.useLoaderData();
  return <ContentPage page={page} path={`/pages/${page.slug}`} />;
}
