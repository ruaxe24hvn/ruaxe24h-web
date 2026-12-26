import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { safeJsonLd } from "@/lib/page-helpers";
import { getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl, resolveOgImageHref } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import { isReservedStudioSlug } from "@/lib/studio/schema";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();
  const pagePath = `/${cleanSlug}`;

  if (!cleanSlug || isReservedStudioSlug(pagePath)) {
    return { title: "Không tìm thấy trang" };
  }

  const [page, settings] = await Promise.all([
    getPublishedStudioPage(pagePath),
    getSiteSettings(),
  ]);
  if (!page) {
    return { title: "Không tìm thấy trang" };
  }

  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim() || BRAND.fullName;
  const title = page.seo_title?.trim() || page.title;
  const description = page.seo_description?.trim() || settings.site_description;
  const canonicalUrl = `${RESOLVED_SITE_URL}/${encodeURIComponent(cleanSlug)}`;
  const ogImageUrl = resolveMediaUrl(
    page.og_image,
    resolveOgImageHref(settings),
    "f_auto,q_auto,w_1200,h_630,c_fill",
  );

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: page.is_indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: true, googleBot: { index: false, follow: true } },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: canonicalUrl,
      siteName: fullName,
      title: `${title} | ${fullName}`,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
  };
}

async function StudioDynamicContent({ slug }: { slug: string }) {
  "use cache";
  cacheLife("hours");

  const cleanSlug = slug.trim().toLowerCase();
  const pagePath = `/${cleanSlug}`;

  if (!cleanSlug || isReservedStudioSlug(pagePath)) {
    notFound();
  }

  const [page, settings] = await Promise.all([
    getPublishedStudioPage(pagePath),
    getSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }

  const canonicalUrl = `${RESOLVED_SITE_URL}/${encodeURIComponent(cleanSlug)}`;
  const pageTitle = page.seo_title?.trim() || page.title;
  const pageDesc = page.seo_description?.trim() || settings.site_description;

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle,
        description: pageDesc,
        inLanguage: "vi-VN",
        dateModified: page.updated_at || page.published_at || undefined,
        isPartOf: {
          "@type": "WebSite",
          url: RESOLVED_SITE_URL,
          name: `${settings.brand_name} ${settings.brand_tagline}`.trim() || BRAND.fullName,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: page.title, item: canonicalUrl },
        ],
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <StudioRenderer blocks={page.published_blocks} pageSlug={page.slug} />
    </>
  );
}

async function StudioDynamicLoader({ params }: Pick<PageProps<"/[slug]">, "params">) {
  const { slug } = await params;
  return <StudioDynamicContent slug={slug} />;
}

export default function StudioDynamicPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-site py-20 text-center text-sm text-muted">
          Đang tải trang...
        </div>
      }
    >
      <StudioDynamicLoader params={params} />
    </Suspense>
  );
}
