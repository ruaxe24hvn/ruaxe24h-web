import type { ReactNode } from "react";
import BlogHero from "@/components/blog/BlogHero";
import BlogPostGrid from "@/components/blog/BlogPostGrid";
import BlogRoadmap from "@/components/blog/BlogRoadmap";
import BlogTopics from "@/components/blog/BlogTopics";
import ContactDepartments from "@/components/contact/ContactDepartments";
import ContactInfoCards from "@/components/contact/ContactInfoCards";
import ContactOfficeMap from "@/components/contact/ContactOfficeMap";
import ContactRegionalReps from "@/components/contact/ContactRegionalReps";
import CashlessChartSection from "@/components/home/CashlessChartSection";
import HeroSection from "@/components/home/HeroSection";
import JourneySection from "@/components/home/JourneySection";
import ModelsSection from "@/components/home/ModelsSection";
import PricingOverviewSection from "@/components/home/PricingOverviewSection";
import StationsSection from "@/components/home/StationsSection";
import {
  PrivacyPolicyFooter,
  PrivacyPolicyHeader,
  PrivacyPolicyTerms,
} from "@/components/policy/PrivacyPolicySections";
import {
  WarrantyPolicyFooter,
  WarrantyPolicyHeader,
  WarrantyPolicyTerms,
} from "@/components/policy/WarrantyPolicySections";
import AccessoriesSection from "@/components/product/AccessoriesSection";
import PaymentTermsSection from "@/components/product/PaymentTermsSection";
import ProductConfigurator, {
  type ConfiguratorProduct,
} from "@/components/product/ProductConfigurator";
import ProductHeroSection from "@/components/product/ProductHeroSection";
import SoftwareSection from "@/components/product/SoftwareSection";
import SystemOverviewSection from "@/components/product/SystemOverviewSection";
import WhyChooseSection from "@/components/product/WhyChooseSection";
import ReviewsFeaturedStations from "@/components/reviews/ReviewsFeaturedStations";
import ReviewsGoogleMapsCta from "@/components/reviews/ReviewsGoogleMapsCta";
import ReviewsHero from "@/components/reviews/ReviewsHero";
import ReviewsListSection from "@/components/reviews/ReviewsListSection";
import ReviewsSocialChannels from "@/components/reviews/ReviewsSocialChannels";
import ReviewsVideosSection from "@/components/reviews/ReviewsVideosSection";
import FaqSection from "@/components/shared/FaqSection";
import LeadBanner from "@/components/shared/LeadBanner";
import {
  ShopCatalogBridge,
  ShopCategoriesBridge,
  ShopHeroBridge,
} from "@/components/shop/ShopFilterContext";
import ShopNewArrivals from "@/components/shop/ShopNewArrivals";
import ShopOrderSteps from "@/components/shop/ShopOrderSteps";
import { resolveBlogTopics } from "@/lib/blog-helpers";
import { resolveDepartments, resolveRegionalReps } from "@/lib/contact-helpers";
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
 * Render trực tiếp 43 component section thật của 8 trang hệ thống.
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
          emptyText={pickOverride(
            overrides,
            "emptyText",
            "Danh sách câu hỏi thường gặp đang được cập nhật.",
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
          hotlineCardLabel={pickOverride(
            overrides,
            "hotlineCardLabel",
            "Hotline & Zalo tư vấn trực tiếp",
          )}
          leadType="consultation"
          sourcePage="/"
          phoneDisplay={settings.phone_display}
          email={settings.email}
          officeHours={settings.office_hours}
          supportHours={settings.support_hours}
          submitLabel={pickOverride(overrides, "submitLabel", "") || undefined}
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
          emptyText={pickOverride(
            overrides,
            "emptyText",
            "Danh sách câu hỏi về sản phẩm đang được cập nhật.",
          )}
          disableJsonLd={disableJsonLd}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    /* ───────────── /cua-hang ───────────── */
    case "shop.hero":
      return (
        <ShopHeroBridge
          products={systemData.products ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "shop.categories":
      return (
        <ShopCategoriesBridge
          products={systemData.products ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "shop.new_arrivals":
      return (
        <ShopNewArrivals
          products={systemData.products ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );

    case "shop.order_steps":
      return (
        <ShopOrderSteps
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "shop.catalog":
      return (
        <ShopCatalogBridge
          products={systemData.products ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "shop.faq":
      return (
        <FaqSection
          faqs={systemData.shopFaqs ?? []}
          eyebrow={pickOverride(overrides, "eyebrow", "Hỏi đáp mua hàng")}
          title={pickOverride(overrides, "title", "CÂU HỎI THƯỜNG GẶP KHI ĐẶT MUA THIẾT BỊ")}
          description={pickOverride(
            overrides,
            "description",
            "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm khi đặt mua thiết bị.",
          )}
          emptyText={pickOverride(
            overrides,
            "emptyText",
            "Danh sách câu hỏi mua hàng đang được cập nhật.",
          )}
          disableJsonLd={disableJsonLd}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    /* ───────────── /bai-viet ───────────── */
    case "blog.hero": {
      const posts = systemData.posts ?? [];
      const topics = resolveBlogTopics(posts);
      const activeTopicCount = topics.filter((t) => t.count > 0).length || topics.length;
      return (
        <BlogHero
          posts={posts}
          topicsCount={activeTopicCount}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
    }

    case "blog.topics": {
      const posts = systemData.posts ?? [];
      const topics = resolveBlogTopics(posts);
      return (
        <BlogTopics
          topics={topics}
          activeTopic={systemData.activeBlogTopic ?? ""}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
    }

    case "blog.roadmap": {
      const posts = systemData.posts ?? [];
      const roadmapSource =
        systemData.roadmapPosts && systemData.roadmapPosts.length > 0
          ? systemData.roadmapPosts
          : posts;
      return (
        <BlogRoadmap
          posts={roadmapSource}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );
    }

    case "blog.post_grid": {
      const posts = systemData.posts ?? [];
      const topics = resolveBlogTopics(posts);
      return (
        <BlogPostGrid
          posts={posts}
          topics={topics}
          activeTopic={systemData.activeBlogTopic ?? ""}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
    }

    /* ───────────── /danh-gia ───────────── */
    case "reviews.hero":
      return (
        <ReviewsHero
          settings={settings}
          reviews={systemData.reviews ?? []}
          stationsCount={(systemData.stations ?? []).length}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "reviews.featured_stations":
      return (
        <ReviewsFeaturedStations
          stations={systemData.stations ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "reviews.social_channels":
      return (
        <ReviewsSocialChannels
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );

    case "reviews.list":
      return (
        <ReviewsListSection
          reviews={systemData.reviews ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "reviews.videos":
      return (
        <ReviewsVideosSection
          videos={systemData.videos ?? []}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );

    case "reviews.google_maps":
      return (
        <ReviewsGoogleMapsCta
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    /* ───────────── /lien-he ───────────── */
    case "contact.info_cards":
      return (
        <ContactInfoCards
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "contact.departments":
      return (
        <ContactDepartments
          departments={resolveDepartments(settings)}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "contact.regional_reps":
      return (
        <ContactRegionalReps
          reps={resolveRegionalReps(settings)}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "contact.office_map":
      return (
        <ContactOfficeMap
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "contact.lead_form": {
      const deptNames = resolveDepartments(settings).map((d) => d.name);
      return (
        <LeadBanner
          eyebrow={pickOverride(overrides, "eyebrow", "Gửi yêu cầu trực tuyến")}
          title={pickOverride(
            overrides,
            "title",
            "ĐỂ LẠI THÔNG TIN — ĐỘI NGŨ PHẢN HỒI NGAY",
          )}
          description={pickOverride(
            overrides,
            "description",
            "Chọn bộ phận cần trao đổi và mô tả nhu cầu của bạn. Chúng tôi tiếp nhận yêu cầu trực tiếp và phản hồi trong giờ làm việc, hỗ trợ kỹ thuật 24/7.",
          )}
          hotlineCardLabel={pickOverride(
            overrides,
            "hotlineCardLabel",
            "Hotline & Zalo tư vấn trực tiếp",
          )}
          leadType="contact"
          sourcePage="/lien-he"
          phoneDisplay={settings.phone_display}
          email={settings.email}
          officeHours={settings.office_hours}
          supportHours={settings.support_hours}
          departments={deptNames}
          submitLabel={pickOverride(overrides, "submitLabel", "Gửi thông tin liên hệ")}
          onSelectField={onSelectField}
          activeField={activeField}
          isStudioPreview={isStudioPreview}
        />
      );
    }

    /* ───────────── /chinh-sach-bao-hanh ───────────── */
    case "policy_warranty.header":
      return (
        <WarrantyPolicyHeader
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "policy_warranty.terms":
      return (
        <WarrantyPolicyTerms
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "policy_warranty.footer":
      return (
        <WarrantyPolicyFooter
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    /* ───────────── /chinh-sach-bao-mat ───────────── */
    case "policy_privacy.header":
      return (
        <PrivacyPolicyHeader
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "policy_privacy.terms":
      return (
        <PrivacyPolicyTerms
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );

    case "policy_privacy.footer":
      return (
        <PrivacyPolicyFooter
          settings={settings}
          overrides={overrides}
          onSelectField={onSelectField}
          activeField={activeField}
        />
      );
  }
}
