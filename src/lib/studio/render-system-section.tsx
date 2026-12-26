import type { ReactNode } from "react";
import CashlessChartSection from "@/components/home/CashlessChartSection";
import HeroSection from "@/components/home/HeroSection";
import JourneySection from "@/components/home/JourneySection";
import ModelsSection from "@/components/home/ModelsSection";
import PricingOverviewSection from "@/components/home/PricingOverviewSection";
import StationsSection from "@/components/home/StationsSection";
import AccessoriesSection from "@/components/product/AccessoriesSection";
import PaymentTermsSection from "@/components/product/PaymentTermsSection";
import ProductConfigurator, {
  type ConfiguratorProduct,
} from "@/components/product/ProductConfigurator";
import ProductHeroSection from "@/components/product/ProductHeroSection";
import SoftwareSection from "@/components/product/SoftwareSection";
import SystemOverviewSection from "@/components/product/SystemOverviewSection";
import WhyChooseSection from "@/components/product/WhyChooseSection";
import FaqSection from "@/components/shared/FaqSection";
import LeadBanner from "@/components/shared/LeadBanner";
import { pickSection } from "@/lib/page-helpers";
import type { StudioBlockByType } from "@/lib/studio/schema";
import {
  pickOverride,
  type StudioSystemData,
} from "@/lib/studio/system-sections";

export interface RenderSystemSectionOptions {
  disableJsonLd?: boolean;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

/**
 * Render trực tiếp 16 component section thật của Trang chủ (`/`) và Sản phẩm (`/san-pham`).
 * Dùng chung cho cả trang công khai (Server Component) và Slide Canvas trong Studio.
 */
export function renderSystemSection(
  block: StudioBlockByType<"system_section">,
  systemData: StudioSystemData,
  opts: RenderSystemSectionOptions = {},
): ReactNode {
  const { sectionKey, overrides } = block.props;
  const { settings } = systemData;
  const { disableJsonLd = false, onSelectField, activeField = null, isStudioPreview = false } = opts;

  switch (sectionKey) {
    case "home.hero":
      return (
        <HeroSection
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.models": {
      const modelsSec = systemData.homeSections
        ? pickSection(systemData.homeSections, "home", "models")
        : undefined;
      return (
        <ModelsSection
          section={modelsSec}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
    }

    case "home.pricing":
      return (
        <PricingOverviewSection
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.journey":
      return (
        <JourneySection
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.stations":
      return (
        <StationsSection
          stations={systemData.stations ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.cashless_chart":
      return (
        <CashlessChartSection
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.faq":
      return (
        <FaqSection
          faqs={systemData.homeFaqs ?? []}
          eyebrow={pickOverride(overrides, "eyebrow", "Câu hỏi thường gặp")}
          title={pickOverride(overrides, "title", "GIẢI ĐÁP THẮC MẮC PHỔ BIẾN")}
          description={pickOverride(
            overrides,
            "description",
            "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm trước khi lắp đặt và vận hành.",
          )}
          disableJsonLd={disableJsonLd}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "home.lead_form":
      return (
        <LeadBanner
          eyebrow={pickOverride(overrides, "eyebrow", "Tư vấn & khảo sát miễn phí")}
          title={pickOverride(
            overrides,
            "title",
            "NHẬN PHƯƠNG ÁN LẮP ĐẶT CHO ĐIỂM RỬA XE CỦA BẠN",
          )}
          description={pickOverride(
            overrides,
            "description",
            "Để lại thông tin, đội ngũ kỹ thuật Rửa xe 24h by EZ Wash sẽ liên hệ tư vấn cấu hình phù hợp nhất với mặt bằng và số lượng máy của bạn.",
          )}
          leadType="consultation"
          sourcePage="/"
          phoneDisplay={settings.phone_display}
          email={settings.email}
          officeHours={settings.office_hours}
          supportHours={settings.support_hours}
          submitLabel={overrides.submitLabel?.trim() || undefined}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );

    case "product.hero":
      return (
        <ProductHeroSection
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.system_overview":
      return (
        <SystemOverviewSection
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.configurator": {
      const configuratorProducts: ConfiguratorProduct[] = (systemData.products ?? []).map((p) => ({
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
      return (
        <ProductConfigurator
          products={configuratorProducts}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
    }

    case "product.accessories":
      return (
        <AccessoriesSection
          products={(systemData.products ?? []).slice(0, 3)}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.why_choose":
      return (
        <WhyChooseSection
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.software":
      return (
        <SoftwareSection
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.payment_terms":
      return (
        <PaymentTermsSection
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "product.faq":
      return (
        <FaqSection
          faqs={systemData.productFaqs ?? []}
          eyebrow={pickOverride(overrides, "eyebrow", "Câu hỏi về sản phẩm")}
          title={pickOverride(overrides, "title", "CÂU HỎI THƯỜNG GẶP VỀ BLINKPAY")}
          description={pickOverride(
            overrides,
            "description",
            "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm trước khi lắp đặt và vận hành.",
          )}
          disableJsonLd={disableJsonLd}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
  }
}
