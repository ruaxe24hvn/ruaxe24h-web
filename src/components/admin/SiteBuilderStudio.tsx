"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import {
  ArrowRight,
  ExternalLink,
  FileText,
  Globe,
  Home,
  Loader2,
  Phone,
  Save,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
} from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import BuilderBrandingSlides, {
  type BrandingSocialFormValues,
} from "@/components/admin/BuilderBrandingSlides";
import BuilderContactSlides, {
  type ContactBuilderValues,
} from "@/components/admin/BuilderContactSlides";
import BuilderHomeSlides, { type HomeBuilderValues } from "@/components/admin/BuilderHomeSlides";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import SlideDeck, { type SlideItem } from "@/components/admin/SlideDeck";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type {
  FaqItem,
  PageSectionRow,
  Post,
  PricingAddon,
  PricingPackage,
  Product,
  Review,
  Station,
  VideoItem,
} from "@/types/database";

export type BuilderCategoryKey =
  | "branding"
  | "home"
  | "product"
  | "shop"
  | "blog"
  | "reviews"
  | "contact"
  | "sections";

const VALID_CATEGORIES = new Set<BuilderCategoryKey>([
  "branding",
  "home",
  "product",
  "shop",
  "blog",
  "reviews",
  "contact",
  "sections",
]);

function ManagerSkeleton() {
  return <div className="h-56 animate-pulse rounded-2xl border border-line bg-surface-alt" />;
}

const PricingManager = dynamic(() => import("@/components/admin/PricingManager"), {
  loading: ManagerSkeleton,
});
const ProductsManager = dynamic(() => import("@/components/admin/ProductsManager"), {
  loading: ManagerSkeleton,
});
const PostsManager = dynamic(() => import("@/components/admin/PostsManager"), {
  loading: ManagerSkeleton,
});
const ContentManager = dynamic(() => import("@/components/admin/ContentManager"), {
  loading: ManagerSkeleton,
});
const SectionsManager = dynamic(() => import("@/components/admin/SectionsManager"), {
  loading: ManagerSkeleton,
});

const CATEGORIES: ReadonlyArray<{
  key: BuilderCategoryKey;
  label: string;
  desc: string;
  publicHref: string;
  icon: typeof Home;
}> = [
  {
    key: "branding",
    label: "Thương hiệu & SEO",
    desc: "Favicon, title, OG, MXH",
    publicHref: "/",
    icon: Globe,
  },
  {
    key: "home",
    label: "Trang chủ",
    desc: "Hero, ảnh, 3 thẻ giá",
    publicHref: "/",
    icon: Home,
  },
  {
    key: "product",
    label: "Sản phẩm",
    desc: "Ưu đãi & gói BlinkPay",
    publicHref: "/san-pham",
    icon: Sparkles,
  },
  {
    key: "shop",
    label: "Cửa hàng",
    desc: "Thiết bị & 6 khối",
    publicHref: "/cua-hang",
    icon: Store,
  },
  {
    key: "blog",
    label: "Bài viết",
    desc: "Markdown & 4 khối",
    publicHref: "/bai-viet",
    icon: FileText,
  },
  {
    key: "reviews",
    label: "Đánh giá",
    desc: "Điểm lắp, video, FAQ",
    publicHref: "/danh-gia",
    icon: Star,
  },
  {
    key: "contact",
    label: "Liên hệ & Ngân hàng",
    desc: "NAP, STK, đội ngũ",
    publicHref: "/lien-he",
    icon: Phone,
  },
  {
    key: "sections",
    label: "Tất cả khối hiển thị",
    desc: "Desktop & Mobile",
    publicHref: "/",
    icon: SlidersHorizontal,
  },
];

function normalizeCategory(raw: string): BuilderCategoryKey {
  const lower = raw.trim().toLowerCase() as BuilderCategoryKey;
  return VALID_CATEGORIES.has(lower) ? lower : "branding";
}

function PromoSlideForm({ initialPromo }: { initialPromo: string }) {
  const [promo, setPromo] = useState(initialPromo);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction({ full_payment_promo: promo });
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <div className="space-y-4">
      <AdminFeedback feedback={feedback} />
      <div className="rounded-xl border border-cta/35 bg-cta/10 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-cta-hover">
          Xem trước ưu đãi thanh toán 100%
        </p>
        <p className="mt-1 text-sm font-semibold text-navy">
          {promo.trim() || "Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh."}
        </p>
      </div>
      <div>
        <label htmlFor="sb-prod-promo" className={ADMIN_LABEL}>
          Nội dung ưu đãi thanh toán trước 100%
        </label>
        <textarea
          id="sb-prod-promo"
          rows={3}
          value={promo}
          onChange={(e) => setPromo(e.target.value)}
          placeholder="Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh..."
          className={ADMIN_INPUT}
        />
      </div>
      <div className="flex justify-end">
        <button type="button" disabled={isPending} onClick={handleSave} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu..." : "Lưu ưu đãi"}
        </button>
      </div>
    </div>
  );
}

export interface SiteBuilderStudioProps {
  initialPage: string;
  branding: BrandingSocialFormValues;
  home: HomeBuilderValues;
  fullPaymentPromo: string;
  contact: ContactBuilderValues;
  sections: readonly PageSectionRow[];
  products: readonly Product[];
  packages: readonly PricingPackage[];
  addons: readonly PricingAddon[];
  posts: readonly Post[];
  stations: readonly Station[];
  reviews: readonly Review[];
  videos: readonly VideoItem[];
  faqs: readonly FaqItem[];
}

export default function SiteBuilderStudio({
  initialPage,
  branding,
  home,
  fullPaymentPromo,
  contact,
  sections: initialSections,
  products,
  packages,
  addons,
  posts,
  stations,
  reviews,
  videos,
  faqs,
}: SiteBuilderStudioProps) {
  const [activeCategory, setActiveCategory] = useState<BuilderCategoryKey>(() =>
    normalizeCategory(initialPage),
  );
  const [brandingSlideTarget, setBrandingSlideTarget] = useState(0);
  const [sections, setSections] = useState<PageSectionRow[]>([...initialSections]);

  function selectCategory(next: BuilderCategoryKey, brandingSlide = 0) {
    setActiveCategory(next);
    if (next === "branding") setBrandingSlideTarget(brandingSlide);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", next);
      url.searchParams.delete("tab");
      window.history.replaceState(null, "", url.toString());
    }
  }

  function handleSectionUpdated(updated: PageSectionRow) {
    setSections((prev) => prev.map((row) => (row.key === updated.key ? updated : row)));
  }

  const sectionsFor = (pageKey: string) => sections.filter((row) => row.page === pageKey);
  const currentMeta = CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];
  const homeFaqsCount = faqs.filter((f) => f.scope === "home").length;

  const productSlides: SlideItem[] = [
    {
      id: "product-promo",
      badge: "Slide 01 · Chính sách ưu đãi",
      title: "Ưu đãi 100%",
      subtitle: "Chỉnh dòng ưu đãi hiển thị ở mục Phương án thanh toán trên trang Sản phẩm (/san-pham).",
      content: <PromoSlideForm initialPromo={fullPaymentPromo} />,
    },
    {
      id: "product-blocks",
      badge: "Slide 02 · Bố cục hiển thị",
      title: "8 Khối Sản phẩm",
      subtitle: "Bật/tắt độc lập từng khối trên Máy tính và Di động.",
      content: (
        <PageSectionStrip
          title="Bật / tắt 8 khối trên Trang Sản phẩm (/san-pham)"
          sections={sectionsFor("product")}
          onSectionUpdated={handleSectionUpdated}
        />
      ),
    },
    {
      id: "product-pricing",
      badge: "Slide 03 · Báo giá tự động",
      title: "Gói & Tùy chọn giá",
      subtitle: "Quản lý gói BlinkPay và tùy chọn nâng cấp thêm ngay trong trình xây dựng.",
      content: <PricingManager initialPackages={packages} initialAddons={addons} />,
    },
  ];

  const shopSlides: SlideItem[] = [
    {
      id: "shop-blocks",
      badge: "Slide 01 · Bố cục hiển thị",
      title: "6 Khối Cửa hàng",
      subtitle: "Bật/tắt độc lập từng khối trên trang Cửa hàng (/cua-hang).",
      content: (
        <PageSectionStrip
          title="Bật / tắt 6 khối trên Trang Cửa hàng (/cua-hang)"
          sections={sectionsFor("shop")}
          onSectionUpdated={handleSectionUpdated}
        />
      ),
    },
    {
      id: "shop-products",
      badge: "Slide 02 · Danh mục hàng hóa",
      title: "Sản phẩm & Thiết bị",
      subtitle: "Thêm, sửa, upload ảnh trực tiếp hoặc gắn link ảnh cho sản phẩm Cửa hàng.",
      content: <ProductsManager initialProducts={products} />,
    },
  ];

  const blogSlides: SlideItem[] = [
    {
      id: "blog-blocks",
      badge: "Slide 01 · Bố cục hiển thị",
      title: "4 Khối Bài viết",
      subtitle: "Bật/tắt độc lập từng khối trên trang Bài viết (/bai-viet).",
      content: (
        <PageSectionStrip
          title="Bật / tắt 4 khối trên Trang Bài viết (/bai-viet)"
          sections={sectionsFor("blog")}
          onSectionUpdated={handleSectionUpdated}
        />
      ),
    },
    {
      id: "blog-posts",
      badge: "Slide 02 · Kho bài viết",
      title: "Bài viết & Lộ trình",
      subtitle: "Soạn bài Markdown, gán ảnh bìa trực tiếp hoặc bằng link, quản lý 4 bước Lộ trình đọc.",
      content: <PostsManager initialPosts={posts} />,
    },
  ];

  const reviewsSlides: SlideItem[] = [
    {
      id: "reviews-blocks",
      badge: "Slide 01 · Bố cục hiển thị",
      title: "6 Khối Đánh giá",
      subtitle: "Bật/tắt các khối trang Đánh giá hoặc chuyển nhanh sang slide Mạng xã hội.",
      content: (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt p-4">
            <p className="text-xs font-semibold text-navy">
              Muốn cập nhật đường dẫn Zalo, Facebook, TikTok, YouTube hiển thị trên trang Đánh giá?
            </p>
            <button
              type="button"
              onClick={() => selectCategory("branding", 2)}
              className={`${ADMIN_BTN_SECONDARY} text-xs`}
            >
              Mở Slide Mạng xã hội
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <PageSectionStrip
            title="Bật / tắt 6 khối trên Trang Đánh giá (/danh-gia)"
            sections={sectionsFor("reviews")}
            onSectionUpdated={handleSectionUpdated}
          />
        </div>
      ),
    },
    {
      id: "reviews-content",
      badge: "Slide 02 · Dữ liệu thực tế",
      title: "Điểm lắp · Đánh giá · Video · FAQ",
      subtitle: "Quản lý toàn bộ dữ liệu thực tế hiển thị trên trang Đánh giá và Trang chủ.",
      content: (
        <ContentManager
          initialStations={stations}
          initialReviews={reviews}
          initialVideos={videos}
          initialFaqs={faqs}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Giao diện & Nội dung web</h1>
          <p className="mt-1 text-sm text-muted">
            Trung tâm duy nhất để xây dựng thương hiệu, favicon, tiêu đề, nội dung từng trang dạng Slide và bật/tắt khối Desktop/Mobile.
          </p>
        </div>
        <a
          href={currentMeta.publicHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-bold text-navy shadow-xs transition-colors hover:bg-accent-soft hover:text-accent"
        >
          <ExternalLink className="size-4 text-accent" aria-hidden="true" />
          Mở trang thực tế ({currentMeta.publicHref})
        </a>
      </div>

      <div
        role="tablist"
        aria-label="Chọn hạng mục hoặc trang cần chỉnh sửa"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {CATEGORIES.map(({ key, label, desc, icon: Icon }) => {
          const active = activeCategory === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectCategory(key, 0)}
              className={`flex min-h-[72px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors duration-200 ${
                active
                  ? "border-navy bg-navy text-white shadow-sm"
                  : "border-line bg-white text-navy hover:border-accent hover:bg-accent-soft/50"
              }`}
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  active ? "bg-cta text-navy" : "bg-accent-soft text-accent"
                }`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-extrabold">{label}</span>
                <span
                  className={`mt-0.5 block truncate text-[11px] ${
                    active ? "text-slate-300" : "text-muted"
                  }`}
                >
                  {desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {activeCategory === "branding" ? (
        <BuilderBrandingSlides
          key={`branding-${brandingSlideTarget}`}
          initial={branding}
          initialSlide={brandingSlideTarget}
          sections={sectionsFor("global")}
          onSectionUpdated={handleSectionUpdated}
        />
      ) : null}

      {activeCategory === "home" ? (
        <BuilderHomeSlides
          initial={home}
          sections={sectionsFor("home")}
          stationsCount={stations.length}
          homeFaqsCount={homeFaqsCount}
          onSectionUpdated={handleSectionUpdated}
          onOpenReviewsCategory={() => selectCategory("reviews")}
        />
      ) : null}

      {activeCategory === "product" ? <SlideDeck key="product" slides={productSlides} /> : null}
      {activeCategory === "shop" ? <SlideDeck key="shop" slides={shopSlides} /> : null}
      {activeCategory === "blog" ? <SlideDeck key="blog" slides={blogSlides} /> : null}
      {activeCategory === "reviews" ? <SlideDeck key="reviews" slides={reviewsSlides} /> : null}

      {activeCategory === "contact" ? (
        <BuilderContactSlides
          initial={contact}
          sections={sectionsFor("contact")}
          onSectionUpdated={handleSectionUpdated}
        />
      ) : null}

      {activeCategory === "sections" ? (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 border-b border-line pb-4">
            <h2 className="text-lg font-extrabold text-navy">
              Tất cả khối giao diện Desktop & Mobile ({sections.length} khối)
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Quản lý tập trung trạng thái bật/tắt của mọi khối trên toàn website.
            </p>
          </div>
          <SectionsManager initialSections={sections} />
        </div>
      ) : null}
    </div>
  );
}
