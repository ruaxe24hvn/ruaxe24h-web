import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import CashlessChartSection from "@/components/home/CashlessChartSection";
import HeroSection from "@/components/home/HeroSection";
import JourneySection from "@/components/home/JourneySection";
import ModelsSection from "@/components/home/ModelsSection";
import PricingOverviewSection from "@/components/home/PricingOverviewSection";
import StationsSection from "@/components/home/StationsSection";
import SectionGate from "@/components/layout/SectionGate";
import FaqSection from "@/components/shared/FaqSection";
import LeadBanner from "@/components/shared/LeadBanner";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getSiteSettings, getStations } from "@/lib/queries";
import { resolveMediaUrl, resolveOgImageHref } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const studioPage = await getPublishedStudioPage("/");
  if (!studioPage) return {};

  const settings = await getSiteSettings();
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim() || BRAND.fullName;
  const seoTitle = studioPage.seo_title?.trim() || "";
  const seoDesc = studioPage.seo_description?.trim() || settings.site_description;
  const ogImageUrl = resolveMediaUrl(
    studioPage.og_image,
    resolveOgImageHref(settings),
    "f_auto,q_auto,w_1200,h_630,c_fill",
  );

  return {
    ...(seoTitle ? { title: { absolute: seoTitle } } : {}),
    ...(studioPage.seo_description?.trim() ? { description: seoDesc } : {}),
    alternates: { canonical: "/" },
    robots: studioPage.is_indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: true, googleBot: { index: false, follow: true } },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: RESOLVED_SITE_URL,
      siteName: fullName,
      title: seoTitle || fullName,
      description: seoDesc,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: seoTitle || fullName }],
    },
  };
}

export default async function HomePage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings, sections, stations, faqs] = await Promise.all([
    getPublishedStudioPage("/"),
    getSiteSettings(),
    getPageSectionsMap("home"),
    getStations(),
    getFaqs("home"),
  ]);
  if (studioPage) {
    return (
      <StudioRenderer
        blocks={studioPage.published_blocks}
        pageSlug="/"
        systemData={{ settings, homeSections: sections, stations, homeFaqs: faqs }}
      />
    );
  }

  const heroSec = pickSection(sections, "home", "hero");
  const modelsSec = pickSection(sections, "home", "models");
  const pricingSec = pickSection(sections, "home", "pricing");
  const journeySec = pickSection(sections, "home", "journey");
  const stationsSec = pickSection(sections, "home", "stations");
  const chartSec = pickSection(sections, "home", "cashless_chart");
  const faqSec = pickSection(sections, "home", "faq");
  const leadSec = pickSection(sections, "home", "lead_form");

  return (
    <>
      <SectionGate id="hero" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <HeroSection settings={settings} />
      </SectionGate>

      <SectionGate id="mo-hinh" showDesktop={modelsSec?.show_desktop} showMobile={modelsSec?.show_mobile}>
        <ModelsSection section={modelsSec} />
      </SectionGate>

      <SectionGate id="chi-phi" showDesktop={pricingSec?.show_desktop} showMobile={pricingSec?.show_mobile}>
        <PricingOverviewSection settings={settings} />
      </SectionGate>

      <SectionGate id="hanh-trinh" showDesktop={journeySec?.show_desktop} showMobile={journeySec?.show_mobile}>
        <JourneySection settings={settings} />
      </SectionGate>

      <SectionGate id="diem-van-hanh" showDesktop={stationsSec?.show_desktop} showMobile={stationsSec?.show_mobile}>
        <StationsSection stations={stations} />
      </SectionGate>

      <SectionGate id="xu-huong-qr" showDesktop={chartSec?.show_desktop} showMobile={chartSec?.show_mobile}>
        <CashlessChartSection />
      </SectionGate>

      <SectionGate id="hoi-dap" showDesktop={faqSec?.show_desktop} showMobile={faqSec?.show_mobile}>
        <FaqSection
          faqs={faqs}
          eyebrow="Câu hỏi thường gặp"
          title="GIẢI ĐÁP THẮC MẮC PHỔ BIẾN"
        />
      </SectionGate>

      <SectionGate id="tu-van" showDesktop={leadSec?.show_desktop} showMobile={leadSec?.show_mobile}>
        <LeadBanner
          eyebrow="Tư vấn & khảo sát miễn phí"
          title="NHẬN PHƯƠNG ÁN LẮP ĐẶT CHO ĐIỂM RỬA XE CỦA BẠN"
          description="Để lại thông tin, đội ngũ kỹ thuật Rửa xe 24h by EZ Wash sẽ liên hệ tư vấn cấu hình phù hợp nhất với mặt bằng và số lượng máy của bạn."
          leadType="consultation"
          sourcePage="/"
          phoneDisplay={settings.phone_display}
          email={settings.email}
          officeHours={settings.office_hours}
          supportHours={settings.support_hours}
        />
      </SectionGate>
    </>
  );
}
