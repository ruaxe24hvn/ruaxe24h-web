"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import BrowserBrandingPreview from "@/components/admin/BrowserBrandingPreview";
import ImageUploader from "@/components/admin/ImageUploader";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import SlideDeck, { type SlideItem } from "@/components/admin/SlideDeck";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";
import type { PageSectionRow } from "@/types/database";

export interface BrandingSocialFormValues {
  brand_name: string;
  brand_tagline: string;
  site_title: string;
  site_title_template: string;
  site_description: string;
  favicon_public_id: string;
  og_image_public_id: string;
  zalo_url: string;
  facebook_url: string;
  tiktok_url: string;
  youtube_url: string;
}

interface BuilderBrandingSlidesProps {
  initial: BrandingSocialFormValues;
  sections: readonly PageSectionRow[];
  initialSlide?: number;
  onSectionUpdated: (updated: PageSectionRow) => void;
}

export default function BuilderBrandingSlides({
  initial,
  sections,
  initialSlide = 0,
  onSectionUpdated,
}: BuilderBrandingSlidesProps) {
  const [form, setForm] = useState<BrandingSocialFormValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [slideIdx, setSlideIdx] = useState(initialSlide);
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof BrandingSocialFormValues>(
    key: K,
    value: BrandingSocialFormValues[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function saveFields(patch: Partial<BrandingSocialFormValues>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(patch);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  const slides: SlideItem[] = [
    {
      id: "branding-title",
      badge: "Slide 01 · Thương hiệu & SEO",
      title: "Tiêu đề & SEO",
      subtitle: "Xem trước trực quan trên tab trình duyệt, mẫu tiêu đề trang con và kết quả Google Search.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <BrowserBrandingPreview
            brandName={form.brand_name}
            brandTagline={form.brand_tagline}
            siteTitle={form.site_title}
            siteTitleTemplate={form.site_title_template}
            siteDescription={form.site_description}
            faviconPublicId={form.favicon_public_id}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="sb-site-title" className={ADMIN_LABEL}>
                Tiêu đề trang chủ mặc định (thẻ title)
              </label>
              <input
                id="sb-site-title"
                value={form.site_title}
                onChange={(e) => updateField("site_title", e.target.value)}
                placeholder="Rửa xe 24h by EZ Wash | Thiết bị rửa xe tự phục vụ thanh toán QR"
                className={ADMIN_INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sb-site-title-tpl" className={ADMIN_LABEL}>
                Mẫu tiêu đề trang con (giữ ký hiệu %s)
              </label>
              <input
                id="sb-site-title-tpl"
                value={form.site_title_template}
                onChange={(e) => updateField("site_title_template", e.target.value)}
                placeholder="%s | Rửa xe 24h by EZ Wash"
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="sb-brand-name" className={ADMIN_LABEL}>Tên thương hiệu</label>
              <input
                id="sb-brand-name"
                value={form.brand_name}
                onChange={(e) => updateField("brand_name", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="sb-brand-tagline" className={ADMIN_LABEL}>Phụ đề thương hiệu</label>
              <input
                id="sb-brand-tagline"
                value={form.brand_tagline}
                onChange={(e) => updateField("brand_tagline", e.target.value)}
                placeholder="by EZ Wash"
                className={ADMIN_INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sb-site-desc" className={ADMIN_LABEL}>Mô tả SEO mặc định (meta description)</label>
              <textarea
                id="sb-site-desc"
                rows={3}
                value={form.site_description}
                onChange={(e) => updateField("site_description", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                saveFields({
                  brand_name: form.brand_name,
                  brand_tagline: form.brand_tagline,
                  site_title: form.site_title,
                  site_title_template: form.site_title_template,
                  site_description: form.site_description,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu Tiêu đề & SEO"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "branding-media",
      badge: "Slide 02 · Hình ảnh nhận diện",
      title: "Favicon & Ảnh OG",
      subtitle: "Tải ảnh trực tiếp từ máy tính hoặc dán link ảnh trực tiếp cho biểu tượng tab và ảnh chia sẻ Zalo/Facebook.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2.5">
              <ImageUploader
                label="Favicon website (icon trên tab trình duyệt)"
                value={form.favicon_public_id}
                onChange={(val) => updateField("favicon_public_id", val)}
                folder="ruaxe24h/site"
                aspectClass="aspect-square"
                hint="Khuyến nghị ảnh vuông 64×64 hoặc 512×512 (PNG/ICO)."
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateField("favicon_public_id", "/favicon.ico")}
                  className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}
                >
                  Dùng /favicon.ico mặc định
                </button>
                <button
                  type="button"
                  onClick={() => updateField("favicon_public_id", BRAND.logo)}
                  className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}
                >
                  Dùng logo Rửa xe 24h
                </button>
              </div>
            </div>

            <ImageUploader
              label="Ảnh chia sẻ OG (Zalo / Facebook)"
              value={form.og_image_public_id}
              onChange={(val) => updateField("og_image_public_id", val)}
              folder="ruaxe24h/site"
              aspectClass="aspect-[1200/630]"
              hint="Khuyến nghị tỷ lệ 1200×630px hiển thị đẹp khi gửi link website."
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                saveFields({
                  favicon_public_id: form.favicon_public_id,
                  og_image_public_id: form.og_image_public_id,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu Favicon & Ảnh OG"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "branding-social",
      badge: "Slide 03 · Kết nối mạng xã hội",
      title: "4 kênh Mạng xã hội",
      subtitle: "Để trống kênh chưa hoạt động — website sẽ tự động ẩn biểu tượng tương ứng ở Footer & trang Đánh giá.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sb-zalo" className={ADMIN_LABEL}>Link Zalo</label>
              <input
                id="sb-zalo"
                value={form.zalo_url}
                onChange={(e) => updateField("zalo_url", e.target.value)}
                placeholder="https://zalo.me/0818050721"
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="sb-fb" className={ADMIN_LABEL}>Link Facebook</label>
              <input
                id="sb-fb"
                value={form.facebook_url}
                onChange={(e) => updateField("facebook_url", e.target.value)}
                placeholder="https://facebook.com/..."
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="sb-tt" className={ADMIN_LABEL}>Link TikTok</label>
              <input
                id="sb-tt"
                value={form.tiktok_url}
                onChange={(e) => updateField("tiktok_url", e.target.value)}
                placeholder="https://tiktok.com/@..."
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="sb-yt" className={ADMIN_LABEL}>Link YouTube</label>
              <input
                id="sb-yt"
                value={form.youtube_url}
                onChange={(e) => updateField("youtube_url", e.target.value)}
                placeholder="https://youtube.com/@..."
                className={ADMIN_INPUT}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                saveFields({
                  zalo_url: form.zalo_url,
                  facebook_url: form.facebook_url,
                  tiktok_url: form.tiktok_url,
                  youtube_url: form.youtube_url,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu 4 kênh Mạng xã hội"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "branding-global-blocks",
      badge: "Slide 04 · Khối toàn website",
      title: "Header · Footer · Nút nổi",
      subtitle: "Bật/tắt độc lập 3 khối giao diện dùng chung trên toàn bộ các trang công khai.",
      content: (
        <PageSectionStrip
          title="Hiển thị 3 khối dùng chung toàn site"
          description="Áp dụng đồng thời trên mọi trang công khai khi bật/tắt."
          sections={sections}
          onSectionUpdated={onSectionUpdated}
        />
      ),
    },
  ];

  return <SlideDeck slides={slides} activeIndex={slideIdx} onIndexChange={setSlideIdx} />;
}
