import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetailView from "@/components/shop/ProductDetailView";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { safeJsonLd } from "@/lib/page-helpers";
import { getProductBySlug, getProducts, getSiteSettings } from "@/lib/queries";
import { getProductSku, isPricedProduct, resolveShopCategory } from "@/lib/shop-helpers";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export async function generateMetadata({ params }: PageProps<"/cua-hang/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) return { title: "Không tìm thấy sản phẩm" };

  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();
  const desc = product.short_desc || product.description || settings.site_description;
  return {
    title: product.name,
    description: desc,
    alternates: { canonical: `/cua-hang/${product.slug}` },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/cua-hang/${product.slug}`,
      siteName: fullName,
      title: `${product.name} | ${fullName}`,
      description: desc,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: product.name }],
    },
  };
}

async function ProductDetailContent({ slug }: { slug: string }) {
  "use cache";
  cacheLife("hours");

  const [product, allProducts, settings] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getSiteSettings(),
  ]);
  if (!product) notFound();

  const catId = resolveShopCategory(product);
  const related = allProducts
    .filter((p) => p.slug !== product.slug)
    .toSorted((a, b) => Number(resolveShopCategory(b) === catId) - Number(resolveShopCategory(a) === catId))
    .slice(0, 4);

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: "Cửa hàng", item: `${RESOLVED_SITE_URL}/cua-hang` },
          { "@type": "ListItem", position: 3, name: product.name, item: `${RESOLVED_SITE_URL}/cua-hang/${product.slug}` },
        ],
      },
      {
        "@type": "Product",
        name: product.name,
        sku: getProductSku(product),
        description: product.short_desc || product.description || product.name,
        brand: { "@type": "Brand", name: catId === "bo-quet-qr" ? BRAND.paymentPartner : settings.brand_name },
        image: `${RESOLVED_SITE_URL}${BRAND.logo}`,
        offers: {
          "@type": "Offer",
          url: `${RESOLVED_SITE_URL}/cua-hang/${product.slug}`,
          priceCurrency: "VND",
          ...(isPricedProduct(product) ? { price: String(product.price) } : {}),
          availability: "https://schema.org/InStock",
          seller: { "@type": "Organization", name: settings.legal_name },
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ProductDetailView product={product} related={related} settings={settings} />
    </>
  );
}

async function ProductDetailLoader({ params }: Pick<PageProps<"/cua-hang/[slug]">, "params">) {
  const { slug } = await params;
  return <ProductDetailContent slug={slug} />;
}

export default function ProductDetailPage({ params }: PageProps<"/cua-hang/[slug]">) {
  return (
    <Suspense fallback={<div className="container-site py-20 text-center text-sm text-muted">Đang tải thông tin sản phẩm...</div>}>
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
