import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import SectionGate from "@/components/layout/SectionGate";
import AccessoriesSection from "@/components/product/AccessoriesSection";
import PaymentTermsSection from "@/components/product/PaymentTermsSection";
import ProductConfigurator, { type ConfiguratorProduct } from "@/components/product/ProductConfigurator";
import ProductHeroSection from "@/components/product/ProductHeroSection";
import SoftwareSection from "@/components/product/SoftwareSection";
import SystemOverviewSection from "@/components/product/SystemOverviewSection";
import WhyChooseSection from "@/components/product/WhyChooseSection";
import FaqSection from "@/components/shared/FaqSection";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getProducts, getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Bộ điều khiển thanh toán QR BlinkPay cho máy rửa xe tự phục vụ";
const PAGE_DESC =
  "Bộ điều khiển thanh toán QR BlinkPay từ 5.000.000 đ/máy, tương thích máy rửa xe 1 pha và 3 pha. Tiền về thẳng tài khoản, giám sát từ xa 24/7, bảo hành 12 tháng.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/san-pham"),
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
      alternates: { canonical: "/san-pham" },
      robots: studioPage.is_indexable
        ? { index: true, follow: true, googleBot: { index: true, follow: true } }
        : { index: false, follow: true, googleBot: { index: false, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/san-pham`,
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

  const [studioPage, settings, sections, products, faqs] = await Promise.all([
    getPublishedStudioPage("/san-pham"),
    getSiteSettings(),
    getPageSectionsMap("product"),
    getProducts(),
    getFaqs("product"),
  ]);
  if (studioPage) {
    return (
      <StudioRenderer
        blocks={studioPage.published_blocks}
        pageSlug="/san-pham"
        systemData={{ settings, products, productFaqs: faqs }}
      />
    );
  }

  const configuratorProducts: ConfiguratorProduct[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    sku: p.sku ?? null,
    name: p.name,
    category: p.category,
    short_desc: p.short_desc,
    price: p.price,
    price_label: p.price_label,
    unit: p.unit ?? null,
    image_public_id: p.image_public_id,
    warranty_months: p.warranty_months,
    sort_order: p.sort_order,
  }));

  const sec = (name: string) => pickSection(sections, "product", name);
  const heroSec = sec("hero");
  const overviewSec = sec("system_overview");
  const configSec = sec("configurator");
  const accessoriesSec = sec("accessories");
  const whySec = sec("why_choose");
  const softwareSec = sec("software");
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

      <SectionGate id="cau-hinh" className="scroll-mt-20" showDesktop={configSec?.show_desktop} showMobile={configSec?.show_mobile}>
        <ProductConfigurator products={configuratorProducts} />
      </SectionGate>

      <SectionGate id="phu-kien" showDesktop={accessoriesSec?.show_desktop} showMobile={accessoriesSec?.show_mobile}>
        <AccessoriesSection products={products.slice(0, 3)} />
      </SectionGate>

      <SectionGate id="ly-do" showDesktop={whySec?.show_desktop} showMobile={whySec?.show_mobile}>
        <WhyChooseSection />
      </SectionGate>

      <SectionGate id="phan-mem" showDesktop={softwareSec?.show_desktop} showMobile={softwareSec?.show_mobile}>
        <SoftwareSection />
      </SectionGate>

      <SectionGate id="thanh-toan" showDesktop={paymentSec?.show_desktop} showMobile={paymentSec?.show_mobile}>
        <PaymentTermsSection settings={settings} />
      </SectionGate>

      <SectionGate id="hoi-dap-san-pham" showDesktop={faqSec?.show_desktop} showMobile={faqSec?.show_mobile}>
        <FaqSection faqs={faqs} eyebrow="Câu hỏi về sản phẩm" title="CÂU HỎI THƯỜNG GẶP VỀ BLINKPAY" />
      </SectionGate>
    </>
  );
}
