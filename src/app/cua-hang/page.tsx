import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import SectionGate from "@/components/layout/SectionGate";
import FaqSection from "@/components/shared/FaqSection";
import { ShopFilterProvider } from "@/components/shop/ShopFilterContext";
import ShopPageClient from "@/components/shop/ShopPageClient";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getProducts, getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Cửa hàng thiết bị và phụ kiện rửa xe tự phục vụ";
const PAGE_DESC =
  "Cửa hàng thiết bị chính hãng BlinkPay & EZ Wash: bộ quét mã QR, máy cao áp, bình bọt tuyết, phụ kiện lắp đặt và linh kiện thay thế. Bảo hành 12/6 tháng 1 đổi 1.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/cua-hang"),
  ]);
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();

  if (studioPage) {
    const title = studioPage.seo_title?.trim() || PAGE_TITLE;
    const description = studioPage.seo_description?.trim() || PAGE_DESC;
    const ogImg = studioPage.og_image?.trim()
      ? resolveMediaUrl(studioPage.og_image, BRAND.logo, "f_auto,q_auto,w_1200,h_630,c_fill")
      : BRAND.logo;
    return {
      title,
      description,
      alternates: { canonical: `${RESOLVED_SITE_URL}/cua-hang` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/cua-hang`,
        siteName: fullName,
        title: `${title} | ${fullName}`,
        description,
        images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
      },
    };
  }

  return {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    alternates: { canonical: "/cua-hang" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/cua-hang`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function CuaHangPage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings, products, faqs] = await Promise.all([
    getPublishedStudioPage("/cua-hang"),
    getSiteSettings(),
    getProducts(),
    getFaqs("shop"),
  ]);

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Cửa hàng", item: `${RESOLVED_SITE_URL}/cua-hang` },
    ],
  });

  if (studioPage) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <ShopFilterProvider products={products}>
          <StudioRenderer
            blocks={studioPage.published_blocks}
            pageSlug="/cua-hang"
            systemData={{ settings, products, shopFaqs: faqs }}
          />
        </ShopFilterProvider>
      </>
    );
  }

  const sections = await getPageSectionsMap("shop");
  const faqSec = pickSection(sections, "shop", "faq");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ShopPageClient
        products={products}
        sections={sections}
        faqSlot={
          <SectionGate id="hoi-dap-cua-hang" showDesktop={faqSec?.show_desktop} showMobile={faqSec?.show_mobile}>
            <FaqSection
              faqs={faqs}
              eyebrow="Hỏi đáp mua hàng"
              title="CÂU HỎI THƯỜNG GẶP KHI ĐẶT MUA THIẾT BỊ"
            />
          </SectionGate>
        }
      />
    </>
  );
}
