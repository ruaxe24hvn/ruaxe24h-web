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
import { pickSection } from "@/lib/page-helpers";
import { getFaqs, getPageSectionsMap, getSiteSettings, getStations } from "@/lib/queries";

export default async function HomePage() {
  "use cache";
  cacheLife("hours");

  const [settings, sections, stations, faqs] = await Promise.all([
    getSiteSettings(),
    getPageSectionsMap("home"),
    getStations(),
    getFaqs("home"),
  ]);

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
