import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import SectionGate from "@/components/layout/SectionGate";
import FaqSection from "@/components/shared/FaqSection";
import ShopPageClient from "@/components/shop/ShopPageClient";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getProducts, getSiteSettings } from "@/lib/queries";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Cửa hàng thiết bị và phụ kiện rửa xe tự phục vụ";
const PAGE_DESC =
  "Cửa hàng thiết bị chính hãng BlinkPay & EZ Wash: bộ quét mã QR, máy cao áp, bình bọt tuyết, phụ kiện lắp đặt và linh kiện thay thế. Bảo hành 12/6 tháng 1 đổi 1.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();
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

  const [settings, sections, products, faqs] = await Promise.all([
    getSiteSettings(),
    getPageSectionsMap("shop"),
    getProducts(),
    getFaqs("shop"),
  ]);

  const faqSec = pickSection(sections, "shop", "faq");
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Cửa hàng", item: `${RESOLVED_SITE_URL}/cua-hang` },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ShopPageClient
        products={products}
        sections={sections}
        settings={settings}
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
