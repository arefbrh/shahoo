import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const page = await getPage({ data: { slug: "about" } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, "/about"),
  component: AboutPage,
});

function AboutPage() {
  return <ContentPage page={Route.useLoaderData()} />;
}
