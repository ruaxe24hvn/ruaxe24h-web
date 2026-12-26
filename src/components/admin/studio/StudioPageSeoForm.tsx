"use client";

import { AlertTriangle, CheckCircle2, Globe, Lock, ShieldCheck, XCircle } from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";
import { ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { StudioAuditResult } from "@/lib/studio/audit";
import { normalizeStudioSlug, type StudioPageType } from "@/lib/studio/schema";

export interface StudioPageSeoValues {
  title: string;
  slug: string;
  seo_title: string;
  seo_description: string;
  og_image: string;
  is_indexable: boolean;
}

interface StudioPageSeoFormProps {
  pageType: StudioPageType;
  values: StudioPageSeoValues;
  audit?: StudioAuditResult;
  onChange: (patch: Partial<StudioPageSeoValues>) => void;
  onOpenAuditModal?: () => void;
}

export default function StudioPageSeoForm({
  pageType,
  values,
  audit,
  onChange,
  onOpenAuditModal,
}: StudioPageSeoFormProps) {
  const isSystem = pageType === "system";
  const errorCount = audit?.items.filter((i) => i.level === "error").length ?? 0;
  const warningCount = audit?.items.filter((i) => i.level === "warning").length ?? 0;

  return (
    <div className="space-y-4">
      <div className="border-b border-line pb-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent">
          Cấu hình trang
        </p>
        <h3 className="text-sm font-extrabold text-navy">Trang & SEO</h3>
        <p className="mt-0.5 text-[11px] text-muted">
          Tối ưu thẻ tiêu đề, mô tả, ảnh chia sẻ Zalo / Facebook và kiểm tra trước xuất bản.
        </p>
      </div>

      {audit ? (
        <div
          className={`rounded-xl border p-3 text-xs ${
            audit.hasErrors
              ? "border-red-200 bg-red-50 text-red-900"
              : audit.hasWarnings
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              {audit.hasErrors ? (
                <XCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
              ) : audit.hasWarnings ? (
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
              )}
              <div>
                <p className="font-extrabold">Kiểm tra SEO tự động</p>
                <p className="mt-0.5 text-[11px] opacity-90">
                  {audit.hasErrors
                    ? `${errorCount} lỗi cần sửa · ${warningCount} cảnh báo`
                    : audit.hasWarnings
                      ? `Đạt yêu cầu · ${warningCount} cảnh báo tối ưu thêm`
                      : "Tất cả tiêu chí SEO và dữ liệu sạch đều đạt."}
                </p>
              </div>
            </div>
            {onOpenAuditModal ? (
              <button
                type="button"
                onClick={onOpenAuditModal}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-current/20 bg-white/80 px-2 py-1 text-[10px] font-bold hover:bg-white"
              >
                <ShieldCheck className="size-3" aria-hidden="true" />
                Chi tiết
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div>
        <label htmlFor="seo-page-title" className={ADMIN_LABEL}>
          Tiêu đề trang
        </label>
        <input
          id="seo-page-title"
          value={values.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Tên trang quản trị"
          className={ADMIN_INPUT}
        />
      </div>

      <div>
        <label htmlFor="seo-page-slug" className={ADMIN_LABEL}>
          Đường dẫn (Slug)
        </label>
        <div className="relative">
          <input
            id="seo-page-slug"
            value={values.slug}
            disabled={isSystem}
            onChange={(e) => onChange({ slug: e.target.value })}
            onBlur={() => {
              if (!isSystem) {
                const normalized = normalizeStudioSlug(values.slug);
                if (normalized && normalized !== "/") {
                  onChange({ slug: normalized });
                }
              }
            }}
            className={`${ADMIN_INPUT} font-mono text-xs disabled:bg-surface-alt disabled:text-muted`}
          />
          {isSystem ? (
            <Lock
              className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted"
              aria-hidden="true"
            />
          ) : null}
        </div>
        <p className="mt-1 text-[11px] text-muted">
          {isSystem
            ? "Trang hệ thống được khóa slug cố định để bảo toàn đường dẫn SEO hiện có."
            : "Tự động chuẩn hóa không dấu khi rời ô nhập (ví dụ: /uu-dai-thang-12)."}
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-title" className="text-xs font-bold uppercase tracking-wide text-navy">
            SEO Title
          </label>
          <span className="text-[11px] font-semibold text-muted">
            {values.seo_title.length}/65
          </span>
        </div>
        <input
          id="seo-meta-title"
          value={values.seo_title}
          onChange={(e) => onChange({ seo_title: e.target.value })}
          placeholder="Tiêu đề hiển thị trên Google"
          className={ADMIN_INPUT}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-desc" className="text-xs font-bold uppercase tracking-wide text-navy">
            SEO Description
          </label>
          <span className="text-[11px] font-semibold text-muted">
            {values.seo_description.length}/160
          </span>
        </div>
        <textarea
          id="seo-meta-desc"
          rows={3}
          value={values.seo_description}
          onChange={(e) => onChange({ seo_description: e.target.value })}
          placeholder="Mô tả ngắn gọn, hấp dẫn khoảng 120–160 ký tự"
          className={ADMIN_INPUT}
        />
      </div>

      <ImageUploader
        label="Ảnh chia sẻ OG (Zalo / Facebook)"
        value={values.og_image}
        onChange={(og_image) => onChange({ og_image })}
        folder="ruaxe24h/seo"
        aspectClass="aspect-[1200/630]"
        hint="Kích thước chuẩn 1200×630px."
      />

      <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface-alt p-3">
        <input
          type="checkbox"
          checked={values.is_indexable}
          onChange={(e) => onChange({ is_indexable: e.target.checked })}
          className="mt-0.5 size-4 shrink-0 accent-navy"
        />
        <span className="text-xs leading-relaxed">
          <span className="flex items-center gap-1.5 font-extrabold text-navy">
            <Globe className="size-3.5 text-accent" aria-hidden="true" />
            Cho phép Google lập chỉ mục (Index)
          </span>
          <span className="mt-0.5 block text-[11px] text-muted">
            Mặc định bật cho trang công khai. Chỉ tắt khi tạo trang chiến dịch nội bộ.
          </span>
        </span>
      </label>
    </div>
  );
}
