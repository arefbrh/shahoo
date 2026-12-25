import { createFileRoute, notFound } from "@tanstack/react-router";
import { JsonLd } from "@/components/site/json-ld";
import { ProductView } from "@/components/site/product-view";
import { ProductFaq } from "@/components/site/product-faq";
import { ReviewsPanel } from "@/components/site/reviews-panel";
import { getProductReviewsFn } from "@/server/catalog/review-api";
import {
  breadcrumbLd,
  canonicalLink,
  categoryPath,
  productGroupLd,
  productLd,
  productSeoText,
  socialMeta,
} from "@/lib/seo";
import type { VariantChoice } from "@/lib/store-types";
import { getProduct, getProductFaqs } from "@/server/storefront/api";
import { getSeoOrigin } from "@/server/seo/api";

export const Route = createFileRoute("/product/$productId")({
  validateSearch: (search: Record<string, unknown>): { sku?: string } =>
    typeof search.sku === "string" ? { sku: search.sku } : {},
  loader: async ({ params }) => {
    const [product, origin, faqs] = await Promise.all([
      getProduct({ data: { slug: params.productId } }),
      getSeoOrigin(),
      getProductFaqs(),
    ]);
    if (!product) throw notFound();
    const reviews = await getProductReviewsFn({ data: { productId: product.id } });
    return { product, origin, reviews, faqs };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    const origin = loaderData?.origin ?? "";
    const seo = product ? productSeoText(product) : null;
    return {
      meta: [
        { title: seo?.title ?? "محصول شاهو" },
        { name: "description", content: seo?.description ?? "" },
        ...(product && seo
          ? socialMeta({
              origin,
              path: `/product/${product.slug}`,
              title: seo.title,
              description: seo.description,
              image: product.imageUrl,
              type: "product",
            })
          : []),
      ],
      links: product ? canonicalLink(origin, `/product/${product.slug}`) : [],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, origin, reviews, faqs } = Route.useLoaderData();
  const { sku } = Route.useSearch();
  const variant =
    product.variants.find((item) => item.sku === sku) ??
    product.variants.find((item: VariantChoice) => item.isDefault) ??
    product.variants[0];
  return (
    <>
      <JsonLd
        data={breadcrumbLd(origin, [
          { name: "شاهو", path: "/" },
          { name: product.categoryName, path: categoryPath(product.categorySlug) },
          { name: product.name, path: `/product/${product.slug}` },
        ])}
      />
      {product.variants.length > 1 ? (
        <JsonLd
          data={productGroupLd({
            origin,
            name: product.name,
            description: productSeoText(product).description,
            slug: product.slug,
            groupId: product.id,
            imageUrl: product.imageUrl,
            variants: product.variants.map((item: VariantChoice) => ({
              sku: item.sku,
              label: item.label,
              priceIrr: item.priceIrr,
              inStock: item.onHand > 0,
            })),
          })}
        />
      ) : variant ? (
        <JsonLd
          data={productLd({
            origin,
            name: product.name,
            description: productSeoText(product).description,
            slug: product.slug,
            sku: variant.sku,
            priceIrr: variant.priceIrr,
            inStock: variant.onHand > 0,
            imageUrl: product.imageUrl,
          })}
        />
      ) : null}
      <ProductView key={variant?.id ?? product.id} product={product} initialSku={variant?.sku} />
      <ProductFaq customFaqs={faqs} />
      <ReviewsPanel productId={product.id} reviews={reviews} />
    </>
  );
}
