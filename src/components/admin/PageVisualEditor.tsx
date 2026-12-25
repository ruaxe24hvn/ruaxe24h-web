"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import {
  ExternalLink,
  FileText,
  Globe,
  Home,
  Loader2,
  Package,
  Phone,
  Save,
  Sparkles,
  Star,
  Store,
} from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import PageBrandingEditor, { type BrandingFormValues } from "@/components/admin/PageBrandingEditor";
import PageContactEditor, { type ContactFormValues } from "@/components/admin/PageContactEditor";
import PageHomeEditor, { type HomeFormValues } from "@/components/admin/PageHomeEditor";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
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

export type VisualPageTabKey =
  | "branding"
  | "home"
  | "product"
  | "shop"
  | "blog"
  | "reviews"
  | "contact";

const VALID_TABS = new Set<VisualPageTabKey>([
  "branding",
  "home",
  "product",
  "shop",
  "blog",
  "reviews",
  "contact",
]);

function ManagerFallback() {
  return (
    <div className="h-56 animate-pulse rounded-2xl border border-line bg-white" />
  );
}

const PricingManager = dynamic(() => import("@/components/admin/PricingManager"), {
  loading: ManagerFallback,
});
const ProductsManager = dynamic(() => import("@/components/admin/ProductsManager"), {
  loading: ManagerFallback,
});
const PostsManager = dynamic(() => import("@/components/admin/PostsManager"), {
  loading: ManagerFallback,
});
const ContentManager = dynamic(() => import("@/components/admin/ContentManager"), {
  loading: ManagerFallback,
});

const PAGE_TABS: ReadonlyArray<{
  key: VisualPageTabKey;
  label: string;
  desc: string;
  publicHref: string;
  icon: typeof Home;
}> = [
  {
    key: "branding",
    label: "Favicon & Tiêu đề",
    desc: "Biểu tượng tab trình duyệt, thẻ title, SEO & khối chung",
    publicHref: "/",
    icon: Globe,
  },
  {
    key: "home",
    label: "Trang chủ",
    desc: "Khối Hero, 3 chỉ số, 3 thẻ chi phí & 8 khối hiển thị",
    publicHref: "/",
    icon: Home,
  },
  {
    key: "product",
    label: "Sản phẩm",
    desc: "Ưu đãi thanh toán 100%, gói BlinkPay & tùy chọn tính giá",
    publicHref: "/san-pham",
    icon: Sparkles,
  },
  {
    key: "shop",
    label: "Cửa hàng",
    desc: "Danh mục thiết bị, phụ kiện & 6 khối hiển thị",
    publicHref: "/cua-hang",
    icon: Store,
  },
  {
    key: "blog",
    label: "Bài viết",
    desc: "Bài viết Markdown, lộ trình đọc & 4 khối hiển thị",
    publicHref: "/bai-viet",
    icon: FileText,
  },
  {
    key: "reviews",
    label: "Đánh giá",
    desc: "4 kênh MXH, điểm lắp, đánh giá, video & FAQ",
    publicHref: "/danh-gia",
    icon: Star,
  },
  {
    key: "contact",
    label: "Liên hệ",
    desc: "Hotline, địa chỉ, ngân hàng, bộ phận & đại diện khu vực",
    publicHref: "/lien-he",
    icon: Phone,
  },
];

export interface SocialLinksValues {
  zalo_url: string;
  facebook_url: string;
  tiktok_url: string;
  youtube_url: string;
}

export interface PageVisualEditorProps {
  initialTab: string;
  branding: BrandingFormValues;
  home: HomeFormValues;
  fullPaymentPromo: string;
  socials: SocialLinksValues;
  contact: ContactFormValues;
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

function normalizeTab(raw: string): VisualPageTabKey {
  const lower = raw.trim().toLowerCase() as VisualPageTabKey;
  return VALID_TABS.has(lower) ? lower : "branding";
}

function PromoQuickForm({ initialPromo }: { initialPromo: string }) {
  const [promo, setPromo] = useState(initialPromo);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction({ full_payment_promo: promo });
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-navy">Ưu đãi thanh toán trước 100%</h3>
          <p className="text-xs text-muted">Hiển thị tại mục Phương án thanh toán trên trang Sản phẩm.</p>
        </div>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu..." : "Lưu ưu đãi"}
        </button>
      </div>
      <AdminFeedback feedback={feedback} />
      <label htmlFor="prod-promo" className="sr-only">Nội dung ưu đãi thanh toán 100%</label>
      <textarea
        id="prod-promo"
        rows={2}
        value={promo}
        onChange={(e) => setPromo(e.target.value)}
        placeholder="Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh..."
        className={ADMIN_INPUT}
      />
    </form>
  );
}

function SocialQuickForm({ initial }: { initial: SocialLinksValues }) {
  const [form, setForm] = useState<SocialLinksValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(form);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-navy">4 kênh Mạng xã hội</h3>
          <p className="text-xs text-muted">Để trống kênh chưa hoạt động — website sẽ tự ẩn biểu tượng tương ứng.</p>
        </div>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu..." : "Lưu liên kết MXH"}
        </button>
      </div>
      <AdminFeedback feedback={feedback} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="r-zalo" className={ADMIN_LABEL}>Link Zalo</label>
          <input
            id="r-zalo"
            value={form.zalo_url}
            onChange={(e) => setForm((prev) => ({ ...prev, zalo_url: e.target.value }))}
            placeholder="https://zalo.me/0818050721"
            className={ADMIN_INPUT}
          />
        </div>
        <div>
          <label htmlFor="r-fb" className={ADMIN_LABEL}>Link Facebook</label>
          <input
            id="r-fb"
            value={form.facebook_url}
            onChange={(e) => setForm((prev) => ({ ...prev, facebook_url: e.target.value }))}
            placeholder="https://facebook.com/..."
            className={ADMIN_INPUT}
          />
        </div>
        <div>
          <label htmlFor="r-tt" className={ADMIN_LABEL}>Link TikTok</label>
          <input
            id="r-tt"
            value={form.tiktok_url}
            onChange={(e) => setForm((prev) => ({ ...prev, tiktok_url: e.target.value }))}
            placeholder="https://tiktok.com/@..."
            className={ADMIN_INPUT}
          />
        </div>
        <div>
          <label htmlFor="r-yt" className={ADMIN_LABEL}>Link YouTube</label>
          <input
            id="r-yt"
            value={form.youtube_url}
            onChange={(e) => setForm((prev) => ({ ...prev, youtube_url: e.target.value }))}
            placeholder="https://youtube.com/@..."
            className={ADMIN_INPUT}
          />
        </div>
      </div>
    </form>
  );
}

export default function PageVisualEditor({
  initialTab,
  branding,
  home,
  fullPaymentPromo,
  socials,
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
}: PageVisualEditorProps) {
  const [activeTab, setActiveTab] = useState<VisualPageTabKey>(() => normalizeTab(initialTab));
  const [sections, setSections] = useState<PageSectionRow[]>([...initialSections]);

  function selectTab(next: VisualPageTabKey) {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    }
  }

  function handleSectionUpdated(updated: PageSectionRow) {
    setSections((prev) => prev.map((row) => (row.key === updated.key ? updated : row)));
  }

  const sectionsFor = (pageKey: string) => sections.filter((row) => row.page === pageKey);
  const currentMeta = PAGE_TABS.find((t) => t.key === activeTab) ?? PAGE_TABS[0];
  const homeFaqsCount = faqs.filter((f) => f.scope === "home").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Chỉnh sửa trực quan theo từng trang</h1>
          <p className="mt-1 text-sm text-muted">
            Chọn đúng trang bạn muốn sửa để cập nhật chữ, hình ảnh, favicon, tiêu đề và bật/tắt từng khối ngay tại một nơi.
          </p>
        </div>
        <a
          href={currentMeta.publicHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-bold text-navy shadow-xs transition-colors duration-200 hover:bg-accent-soft hover:text-accent"
        >
          <ExternalLink className="size-4 text-accent" aria-hidden="true" />
          Mở trang thực tế ({currentMeta.publicHref})
        </a>
      </div>

      <div
        role="tablist"
        aria-label="Chọn trang cần chỉnh sửa"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7"
      >
        {PAGE_TABS.map(({ key, label, desc, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTab(key)}
              className={`flex min-h-[76px] flex-col items-start justify-between rounded-2xl border p-3 text-left transition-colors duration-200 ${
                active
                  ? "border-navy bg-navy text-white shadow-sm"
                  : "border-line bg-white text-navy hover:border-accent hover:bg-accent-soft/50"
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <Icon
                  className={`size-4 shrink-0 ${active ? "text-cta" : "text-accent"}`}
                  aria-hidden="true"
                />
                <span
                  className={`size-2 rounded-full ${active ? "bg-cta" : "bg-transparent"}`}
                  aria-hidden="true"
                />
              </span>
              <span className="mt-2 block text-xs font-extrabold leading-tight">{label}</span>
              <span
                className={`mt-0.5 line-clamp-1 text-[10px] leading-tight ${
                  active ? "text-slate-300" : "text-muted"
                }`}
              >
                {desc}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "branding" ? (
        <PageBrandingEditor
          initial={branding}
          sections={sectionsFor("global")}
          onSectionUpdated={handleSectionUpdated}
        />
      ) : null}

      {activeTab === "home" ? (
        <PageHomeEditor
          initial={home}
          sections={sectionsFor("home")}
          stationsCount={stations.length}
          homeFaqsCount={homeFaqsCount}
          onSectionUpdated={handleSectionUpdated}
          onOpenReviewsTab={() => selectTab("reviews")}
        />
      ) : null}

      {activeTab === "product" ? (
        <div className="space-y-5">
          <PromoQuickForm initialPromo={fullPaymentPromo} />
          <section className={ADMIN_CARD}>
            <div className="mb-4 flex items-center gap-2.5">
              <Package className="size-5 text-accent" aria-hidden="true" />
              <div>
                <h2 className="text-base font-extrabold text-navy">
                  Gói cấu hình BlinkPay & Tùy chọn tính giá
                </h2>
                <p className="text-xs text-muted">
                  Đồng bộ trực tiếp với bảng báo giá tự động trên trang Sản phẩm (/san-pham).
                </p>
              </div>
            </div>
            <PricingManager initialPackages={packages} initialAddons={addons} />
          </section>
          <PageSectionStrip
            title="Bật / tắt 8 khối trên Trang Sản phẩm (/san-pham)"
            sections={sectionsFor("product")}
            onSectionUpdated={handleSectionUpdated}
          />
        </div>
      ) : null}

      {activeTab === "shop" ? (
        <div className="space-y-5">
          <PageSectionStrip
            title="Bật / tắt 6 khối trên Trang Cửa hàng (/cua-hang)"
            sections={sectionsFor("shop")}
            onSectionUpdated={handleSectionUpdated}
          />
          <section className={ADMIN_CARD}>
            <h2 className="mb-4 text-base font-extrabold text-navy">
              Danh sách sản phẩm & thiết bị Cửa hàng
            </h2>
            <ProductsManager initialProducts={products} />
          </section>
        </div>
      ) : null}

      {activeTab === "blog" ? (
        <div className="space-y-5">
          <PageSectionStrip
            title="Bật / tắt 4 khối trên Trang Bài viết (/bai-viet)"
            sections={sectionsFor("blog")}
            onSectionUpdated={handleSectionUpdated}
          />
          <section className={ADMIN_CARD}>
            <h2 className="mb-4 text-base font-extrabold text-navy">
              Quản lý Bài viết & Lộ trình đọc 4 bước
            </h2>
            <PostsManager initialPosts={posts} />
          </section>
        </div>
      ) : null}

      {activeTab === "reviews" ? (
        <div className="space-y-5">
          <SocialQuickForm initial={socials} />
          <section className={ADMIN_CARD}>
            <h2 className="mb-4 text-base font-extrabold text-navy">
              Điểm vận hành · Đánh giá khách hàng · Video YouTube · FAQ
            </h2>
            <ContentManager
              initialStations={stations}
              initialReviews={reviews}
              initialVideos={videos}
              initialFaqs={faqs}
            />
          </section>
          <PageSectionStrip
            title="Bật / tắt 6 khối trên Trang Đánh giá (/danh-gia)"
            sections={sectionsFor("reviews")}
            onSectionUpdated={handleSectionUpdated}
          />
        </div>
      ) : null}

      {activeTab === "contact" ? (
        <PageContactEditor
          initial={contact}
          sections={sectionsFor("contact")}
          onSectionUpdated={handleSectionUpdated}
        />
      ) : null}
    </div>
  );
}
