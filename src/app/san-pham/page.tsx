import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import SectionGate from "@/components/layout/SectionGate";
import AccessoriesSection from "@/components/product/AccessoriesSection";
import PaymentTermsSection from "@/components/product/PaymentTermsSection";
import ProductHeroSection from "@/components/product/ProductHeroSection";
import ProductQuoteFlow from "@/components/product/ProductQuoteFlow";
import ProductReviewsSection from "@/components/product/ProductReviewsSection";
import SoftwareSection from "@/components/product/SoftwareSection";
import SystemOverviewSection from "@/components/product/SystemOverviewSection";
import WhyChooseSection from "@/components/product/WhyChooseSection";
import FaqSection from "@/components/shared/FaqSection";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getPricingConfig, getProducts, getReviews, getSiteSettings } from "@/lib/queries";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Bộ điều khiển thanh toán QR BlinkPay cho máy rửa xe tự phục vụ";
const PAGE_DESC =
  "Bộ điều khiển thanh toán QR BlinkPay từ 5.000.000 đ/máy, tương thích máy rửa xe 1 pha và 3 pha. Tiền về thẳng tài khoản, giám sát từ xa 24/7, bảo hành 12 tháng.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();

  return {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    alternates: { canonical: "/san-pham" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/san-pham`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function SanPhamPage() {
  "use cache";
  cacheLife("hours");

  const [settings, sections, pricing, products, reviews, faqs] = await Promise.all([
    getSiteSettings(),
    getPageSectionsMap("product"),
    getPricingConfig(),
    getProducts({ limit: 3 }),
    getReviews(),
    getFaqs("product"),
  ]);

  const sec = (name: string) => pickSection(sections, "product", name);
  const heroSec = sec("hero");
  const overviewSec = sec("system_overview");
  const accessoriesSec = sec("accessories");
  const whySec = sec("why_choose");
  const softwareSec = sec("software");
  const reviewsSec = sec("reviews");
  const paymentSec = sec("payment_terms");
  const faqSec = sec("faq");

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: "Sản phẩm", item: `${RESOLVED_SITE_URL}/san-pham` },
        ],
      },
      {
        "@type": "Product",
        name: PAGE_TITLE,
        description: PAGE_DESC,
        brand: { "@type": "Brand", name: BRAND.paymentPartner },
        image: `${RESOLVED_SITE_URL}${BRAND.logo}`,
        offers: {
          "@type": "Offer",
          url: `${RESOLVED_SITE_URL}/san-pham`,
          priceCurrency: "VND",
          price: "5000000",
          availability: "https://schema.org/InStock",
          seller: { "@type": "Organization", name: settings.legal_name },
        },
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <SectionGate id="hero-san-pham" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <ProductHeroSection settings={settings} />
      </SectionGate>

      <SectionGate id="thiet-bi" showDesktop={overviewSec?.show_desktop} showMobile={overviewSec?.show_mobile}>
        <SystemOverviewSection />
      </SectionGate>

      <ProductQuoteFlow
        configuratorSection={sec("configurator")}
        quoteFormSection={sec("quote_form")}
        packages={pricing.packages}
        addons={pricing.addons}
        phoneDisplay={settings.phone_display}
        email={settings.email}
        officeHours={settings.office_hours}
        supportHours={settings.support_hours}
        middleSlot={
          <>
            <SectionGate id="phu-kien" showDesktop={accessoriesSec?.show_desktop} showMobile={accessoriesSec?.show_mobile}>
              <AccessoriesSection products={products} />
            </SectionGate>
            <SectionGate id="ly-do" showDesktop={whySec?.show_desktop} showMobile={whySec?.show_mobile}>
              <WhyChooseSection />
            </SectionGate>
            <SectionGate id="phan-mem" showDesktop={softwareSec?.show_desktop} showMobile={softwareSec?.show_mobile}>
              <SoftwareSection />
            </SectionGate>
            <SectionGate id="danh-gia" showDesktop={reviewsSec?.show_desktop} showMobile={reviewsSec?.show_mobile}>
              <ProductReviewsSection reviews={reviews} />
            </SectionGate>
            <SectionGate id="thanh-toan" showDesktop={paymentSec?.show_desktop} showMobile={paymentSec?.show_mobile}>
              <PaymentTermsSection settings={settings} />
            </SectionGate>
            <SectionGate id="hoi-dap-san-pham" showDesktop={faqSec?.show_desktop} showMobile={faqSec?.show_mobile}>
              <FaqSection faqs={faqs} eyebrow="Câu hỏi về sản phẩm" title="CÂU HỎI THƯỜNG GẶP VỀ BLINKPAY" />
            </SectionGate>
          </>
        }
      />
    </>
  );
}
