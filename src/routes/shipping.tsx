import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/content-page";
import { cmsHead } from "@/lib/seo";
import { getPage } from "@/server/storefront/api";

export const Route = createFileRoute("/shipping")({
  loader: async () => {
    const page = await getPage({ data: { slug: "shipping" } });
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => cmsHead(loaderData, "/shipping"),
  component: ShippingPage,
});

function ShippingPage() {
  return <ContentPage page={Route.useLoaderData()} />;
}
