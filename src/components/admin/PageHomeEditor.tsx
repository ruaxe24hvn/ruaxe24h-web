"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, HelpCircle, Loader2, MapPin, QrCode, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import SmartImage from "@/components/media/SmartImage";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { HeroStat, PageSectionRow } from "@/types/database";

export interface HomePricingItem {
  name: string;
  value: string;
  unit: string;
  note: string;
}

export interface HomeFormValues {
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_stats: HeroStat[];
  hero_image_public_id: string;
  pricing: HomePricingItem[];
}

interface PageHomeEditorProps {
  initial: HomeFormValues;
  sections: readonly PageSectionRow[];
  stationsCount: number;
  homeFaqsCount: number;
  onSectionUpdated: (updated: PageSectionRow) => void;
  onOpenReviewsTab: () => void;
}

export default function PageHomeEditor({
  initial,
  sections,
  stationsCount,
  homeFaqsCount,
  onSectionUpdated,
  onOpenReviewsTab,
}: PageHomeEditorProps) {
  const [form, setForm] = useState<HomeFormValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateStat(idx: number, field: "value" | "label", value: string) {
    setForm((prev) => ({
      ...prev,
      hero_stats: prev.hero_stats.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  }

  function updatePricing(idx: number, field: keyof HomePricingItem, value: string) {
    setForm((prev) => ({
      ...prev,
      pricing: prev.pricing.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(form);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  const previewImage = form.hero_image_public_id.trim() || "/images/hero-he-thong-rua-xe.jpg";

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-5">
        <AdminFeedback feedback={feedback} />

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">
            Xem trước & chỉnh sửa khối Hero Trang chủ
          </h2>
          <p className="mt-1 text-xs text-muted">
            Khung xem trước bên trái cập nhật trực tiếp theo nội dung bạn nhập (nhãn nhỏ, mô tả, 3 chỉ số và ảnh Hero).
          </p>

          <div className="mt-4 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="overflow-hidden rounded-2xl bg-navy p-5 text-white shadow-sm">
              <div className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr] sm:items-center">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-navy-light px-3 py-1 text-[11px] font-bold text-accent">
                    <QrCode className="size-3.5 shrink-0" aria-hidden="true" />
                    {form.hero_badge.trim() || "EZ WASH × BLINKPAY"}
                  </span>
                  <div className="text-lg font-extrabold leading-tight">
                    <span className="block text-white">HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ</span>
                    <span className="mt-1 block text-cta">VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200">
                    {form.hero_subtitle.trim() ||
                      "Khách tự quét mã QR, máy tự vận hành. Doanh thu về trực tiếp tài khoản chủ điểm rửa xe, quản lý mọi nơi trên điện thoại."}
                  </p>
                  <dl className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3">
                    {form.hero_stats.slice(0, 3).map((stat, idx) => (
                      <div key={idx} className="min-w-0">
                        <dt className="truncate text-[10px] text-slate-300">
                          {stat.label || "chỉ số"}
                        </dt>
                        <dd className="text-sm font-extrabold text-cta">
                          {stat.value || "0"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="overflow-hidden rounded-xl border border-white/15 bg-navy-light">
                  <SmartImage
                    publicId={previewImage}
                    alt="Xem trước ảnh Hero trang chủ"
                    aspectClass="aspect-[4/3]"
                    sizes="280px"
                  />
                </div>
              </div>
              <p className="mt-3 text-[11px] text-slate-300">
                Ghi chú: Tiêu đề H1 đồ họa lớn trên Trang chủ đang được khóa giao diện; nhãn nhỏ, mô tả, 3 chỉ số và ảnh Hero được đồng bộ trực tiếp từ đây.
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label htmlFor="h-badge" className={ADMIN_LABEL}>
                  Nhãn nhỏ đầu Hero (Eyebrow Badge)
                </label>
                <input
                  id="h-badge"
                  value={form.hero_badge}
                  onChange={(e) => setForm((prev) => ({ ...prev, hero_badge: e.target.value }))}
                  placeholder="EZ WASH × BLINKPAY"
                  className={ADMIN_INPUT}
                />
              </div>

              <div>
                <label htmlFor="h-subtitle" className={ADMIN_LABEL}>
                  Đoạn mô tả dưới tiêu đề Hero
                </label>
                <textarea
                  id="h-subtitle"
                  rows={3}
                  value={form.hero_subtitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, hero_subtitle: e.target.value }))}
                  className={ADMIN_INPUT}
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {form.hero_stats.map((stat, idx) => (
                  <div key={idx} className="space-y-1.5 rounded-xl border border-line bg-surface-alt p-2.5">
                    <p className="text-[11px] font-bold text-navy">Chỉ số #{idx + 1}</p>
                    <input
                      value={stat.value}
                      onChange={(e) => updateStat(idx, "value", e.target.value)}
                      placeholder="15.000+"
                      aria-label={`Giá trị chỉ số Hero ${idx + 1}`}
                      className={ADMIN_INPUT}
                    />
                    <input
                      value={stat.label}
                      onChange={(e) => updateStat(idx, "label", e.target.value)}
                      placeholder="giao dịch/tháng"
                      aria-label={`Nhãn chỉ số Hero ${idx + 1}`}
                      className={ADMIN_INPUT}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <ImageUploader
              label="Ảnh Hero trang chủ"
              value={form.hero_image_public_id}
              onChange={(val) => setForm((prev) => ({ ...prev, hero_image_public_id: val }))}
              folder="ruaxe24h/site"
              aspectClass="aspect-[4/3]"
              hint="Khuyến nghị tỷ lệ 4:3. Để trống sẽ dùng ảnh mặc định /images/hero-he-thong-rua-xe.jpg."
            />
          </div>
        </section>

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">
            3 Thẻ Chi phí minh bạch (Trang chủ)
          </h2>
          <p className="mt-1 text-xs text-muted">
            Chỉnh trực tiếp nội dung và xem trước thẻ giá hiển thị ở khối Chi phí minh bạch.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {form.pricing.map((item, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-line bg-surface-alt p-3.5">
                <div className="rounded-xl border border-line bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
                    {item.name || `Hạng mục #${idx + 1}`}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-navy">
                    {item.value || "0 đ"}{" "}
                    <span className="text-xs font-semibold text-muted">{item.unit}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-muted">{item.note}</p>
                </div>

                <input
                  value={item.name}
                  onChange={(e) => updatePricing(idx, "name", e.target.value)}
                  placeholder="Tên hạng mục"
                  aria-label={`Tên hạng mục ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={item.value}
                    onChange={(e) => updatePricing(idx, "value", e.target.value)}
                    placeholder="Từ 5.000.000 đ"
                    aria-label={`Mức giá ${idx + 1}`}
                    className={ADMIN_INPUT}
                  />
                  <input
                    value={item.unit}
                    onChange={(e) => updatePricing(idx, "unit", e.target.value)}
                    placeholder="/ máy"
                    aria-label={`Đơn vị ${idx + 1}`}
                    className={ADMIN_INPUT}
                  />
                </div>
                <textarea
                  rows={2}
                  value={item.note}
                  onChange={(e) => updatePricing(idx, "note", e.target.value)}
                  placeholder="Ghi chú ngắn"
                  aria-label={`Ghi chú ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">
            Lưu xong sẽ cập nhật ngay Hero, 3 chỉ số và 3 thẻ chi phí trên Trang chủ.
          </p>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isPending ? "Đang lưu..." : "Lưu nội dung Trang chủ"}
          </button>
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={`${ADMIN_CARD} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <MapPin className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-navy">Điểm vận hành hiển thị trên Trang chủ</p>
              <p className="text-xs text-muted">Hiện có {stationsCount} điểm trong cơ sở dữ liệu.</p>
            </div>
          </div>
          <button type="button" onClick={onOpenReviewsTab} className={`${ADMIN_BTN_SECONDARY} text-xs`}>
            Quản lý ngay
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className={`${ADMIN_CARD} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <HelpCircle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-navy">Câu hỏi thường gặp (FAQ Trang chủ)</p>
              <p className="text-xs text-muted">Hiện có {homeFaqsCount} câu hỏi phạm vi Trang chủ.</p>
            </div>
          </div>
          <Link href="/admin/content" className={`${ADMIN_BTN_SECONDARY} text-xs`}>
            Mở mục FAQ
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <PageSectionStrip
        title="Bật / tắt 8 khối trên Trang chủ (/)"
        sections={sections}
        onSectionUpdated={onSectionUpdated}
      />
    </div>
  );
}
