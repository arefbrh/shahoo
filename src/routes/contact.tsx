import { createFileRoute } from "@tanstack/react-router";
import { ContactForm } from "@/components/site/contact-form";
import { pageHead } from "@/lib/seo";
import { getShell } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";

export const Route = createFileRoute("/contact")({
  loader: async () => {
    const [shell, origin] = await Promise.all([getShell(), getSeoOrigin()]);
    return { shell, origin };
  },
  head: ({ loaderData }) =>
    pageHead({
      origin: loaderData?.origin ?? "",
      path: "/contact",
      title: "تماس با شاهو",
      description: "راه‌های ارتباط با فروشگاه شاهو.",
    }),
  component: ContactRoute,
});

function ContactRoute() {
  const { shell } = Route.useLoaderData();
  return <ContactForm profile={shell.profile} />;
}
