import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/privacy")({
  loader: async () => {
    const page = await getPage({ data: { slug: "privacy" } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, "/privacy"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <ContentPage page={Route.useLoaderData()} />;
}
