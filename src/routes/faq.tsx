import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/faq")({
  loader: async () => {
    const page = await getPage({ data: { slug: "faq" } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, "/faq"),
  component: FaqPage,
});

function FaqPage() {
  return <ContentPage page={Route.useLoaderData()} />;
}
