"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import BrowserBrandingPreview from "@/components/admin/BrowserBrandingPreview";
import ImageUploader from "@/components/admin/ImageUploader";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";
import type { PageSectionRow } from "@/types/database";

export interface BrandingFormValues {
  brand_name: string;
  brand_tagline: string;
  site_title: string;
  site_title_template: string;
  site_description: string;
  favicon_public_id: string;
  og_image_public_id: string;
}

interface PageBrandingEditorProps {
  initial: BrandingFormValues;
  sections: readonly PageSectionRow[];
  onSectionUpdated: (updated: PageSectionRow) => void;
}

export default function PageBrandingEditor({
  initial,
  sections,
  onSectionUpdated,
}: PageBrandingEditorProps) {
  const [form, setForm] = useState<BrandingFormValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof BrandingFormValues>(key: K, value: BrandingFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(form);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-5">
        <AdminFeedback feedback={feedback} />

        <section className={ADMIN_CARD}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-navy">
                Favicon & Tiêu đề trang (Toàn website)
              </h2>
              <p className="mt-1 text-xs text-muted">
                Mọi thay đổi được xem trước ngay bên dưới và tự động áp dụng cho thẻ title, favicon tab trình duyệt và thẻ chia sẻ mạng xã hội.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <BrowserBrandingPreview
              brandName={form.brand_name}
              brandTagline={form.brand_tagline}
              siteTitle={form.site_title}
              siteTitleTemplate={form.site_title_template}
              siteDescription={form.site_description}
              faviconPublicId={form.favicon_public_id}
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="p-site-title" className={ADMIN_LABEL}>
                Tiêu đề trang chủ mặc định (thẻ title)
              </label>
              <input
                id="p-site-title"
                value={form.site_title}
                onChange={(e) => updateField("site_title", e.target.value)}
                placeholder="Rửa xe 24h by EZ Wash | Thiết bị rửa xe tự phục vụ thanh toán QR"
                className={ADMIN_INPUT}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="p-site-title-tpl" className={ADMIN_LABEL}>
                Mẫu tiêu đề trang con (chứa %s để thay tên từng trang)
              </label>
              <input
                id="p-site-title-tpl"
                value={form.site_title_template}
                onChange={(e) => updateField("site_title_template", e.target.value)}
                placeholder="%s | Rửa xe 24h by EZ Wash"
                className={ADMIN_INPUT}
              />
            </div>

            <div>
              <label htmlFor="p-brand-name" className={ADMIN_LABEL}>
                Tên thương hiệu
              </label>
              <input
                id="p-brand-name"
                value={form.brand_name}
                onChange={(e) => updateField("brand_name", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>

            <div>
              <label htmlFor="p-brand-tagline" className={ADMIN_LABEL}>
                Phụ đề thương hiệu
              </label>
              <input
                id="p-brand-tagline"
                value={form.brand_tagline}
                onChange={(e) => updateField("brand_tagline", e.target.value)}
                placeholder="by EZ Wash"
                className={ADMIN_INPUT}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="p-site-desc" className={ADMIN_LABEL}>
                Mô tả SEO mặc định (meta description)
              </label>
              <textarea
                id="p-site-desc"
                rows={3}
                value={form.site_description}
                onChange={(e) => updateField("site_description", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>
        </section>

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">
            Biểu tượng Favicon & Ảnh chia sẻ OG
          </h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div className="space-y-2.5">
              <ImageUploader
                label="Favicon website (icon trên tab trình duyệt)"
                value={form.favicon_public_id}
                onChange={(val) => updateField("favicon_public_id", val)}
                folder="ruaxe24h/site"
                aspectClass="aspect-square"
                hint="Khuyến nghị ảnh vuông 64×64 hoặc 512×512 (PNG hoặc ICO). Có thể tải qua Cloudinary hoặc nhập đường dẫn /images/..."
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateField("favicon_public_id", "/favicon.ico")}
                  className={`${ADMIN_BTN_SECONDARY} px-3 text-xs`}
                >
                  Dùng /favicon.ico mặc định
                </button>
                <button
                  type="button"
                  onClick={() => updateField("favicon_public_id", BRAND.logo)}
                  className={`${ADMIN_BTN_SECONDARY} px-3 text-xs`}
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
              hint="Kích thước khuyến nghị 1200×630px hiển thị khi chia sẻ đường dẫn website."
            />
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">
            Lưu xong sẽ tự làm mới cache toàn site (title, favicon, OG image).
          </p>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isPending ? "Đang lưu..." : "Lưu Favicon & Tiêu đề"}
          </button>
        </div>
      </form>

      <PageSectionStrip
        title="Bật / tắt 3 khối dùng chung toàn site"
        description="Áp dụng đồng thời trên tất cả các trang công khai."
        sections={sections}
        onSectionUpdated={onSectionUpdated}
      />
    </div>
  );
}
