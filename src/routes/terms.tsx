import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/terms")({
  loader: async () => {
    const page = await getPage({ data: { slug: "terms" } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, "/terms"),
  component: TermsPage,
});

function TermsPage() {
  return <ContentPage page={Route.useLoaderData()} />;
}
