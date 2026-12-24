import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/site/home-view";
import { JsonLd } from "@/components/site/json-ld";
import { canonicalLink, organizationLd, STORE_DESCRIPTION, websiteLd } from "@/lib/seo";
import { getHome } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [data, origin] = await Promise.all([getHome(), getSeoOrigin()]);
    return { data, origin };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "شاهو | محصولات طبیعی" },
      {
        name: "description",
        content: STORE_DESCRIPTION,
      },
    ],
    links: canonicalLink(loaderData?.origin ?? "", "/"),
  }),
  component: HomePage,
});

function HomePage() {
  const { data, origin } = Route.useLoaderData();
  return (
    <>
      <JsonLd data={websiteLd(origin)} />
      <JsonLd
        data={organizationLd({
          origin,
          name: "شاهو",
          description: STORE_DESCRIPTION,
        })}
      />
      <HomeView data={data} />
    </>
  );
}
