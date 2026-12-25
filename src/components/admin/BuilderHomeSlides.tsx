"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, HelpCircle, Loader2, MapPin, QrCode, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import SlideDeck, { type SlideItem } from "@/components/admin/SlideDeck";
import SmartImage from "@/components/media/SmartImage";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { HeroStat, PageSectionRow } from "@/types/database";

export interface HomePricingCardValues {
  name: string;
  value: string;
  unit: string;
  note: string;
}

export interface HomeBuilderValues {
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_stats: HeroStat[];
  hero_image_public_id: string;
  pricing: HomePricingCardValues[];
}

interface BuilderHomeSlidesProps {
  initial: HomeBuilderValues;
  sections: readonly PageSectionRow[];
  stationsCount: number;
  homeFaqsCount: number;
  onSectionUpdated: (updated: PageSectionRow) => void;
  onOpenReviewsCategory: () => void;
}

export default function BuilderHomeSlides({
  initial,
  sections,
  stationsCount,
  homeFaqsCount,
  onSectionUpdated,
  onOpenReviewsCategory,
}: BuilderHomeSlidesProps) {
  const [form, setForm] = useState<HomeBuilderValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateStat(idx: number, field: "value" | "label", value: string) {
    setForm((prev) => ({
      ...prev,
      hero_stats: prev.hero_stats.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  }

  function updatePricing(idx: number, field: keyof HomePricingCardValues, value: string) {
    setForm((prev) => ({
      ...prev,
      pricing: prev.pricing.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  }

  function savePatch(patch: Partial<HomeBuilderValues>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(patch);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  const previewImage = form.hero_image_public_id.trim() || "/images/hero-he-thong-rua-xe.jpg";

  const slides: SlideItem[] = [
    {
      id: "home-hero-copy",
      badge: "Slide 01 · Mở đầu Trang chủ",
      title: "Hero & 3 chỉ số",
      subtitle: "Chỉnh nhãn badge, đoạn mô tả và 3 chỉ số nổi bật kèm khung xem trước trực quan.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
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
                        <dt className="truncate text-[10px] text-slate-300">{stat.label || "chỉ số"}</dt>
                        <dd className="text-sm font-extrabold text-cta">{stat.value || "0"}</dd>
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
            </div>

            <div className="space-y-3.5">
              <div>
                <label htmlFor="sbh-badge" className={ADMIN_LABEL}>Nhãn nhỏ đầu Hero (Badge)</label>
                <input
                  id="sbh-badge"
                  value={form.hero_badge}
                  onChange={(e) => setForm((prev) => ({ ...prev, hero_badge: e.target.value }))}
                  placeholder="EZ WASH × BLINKPAY"
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="sbh-sub" className={ADMIN_LABEL}>Đoạn mô tả Hero</label>
                <textarea
                  id="sbh-sub"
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

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                savePatch({
                  hero_badge: form.hero_badge,
                  hero_subtitle: form.hero_subtitle,
                  hero_stats: form.hero_stats,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu nội dung Hero & Chỉ số"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "home-hero-image",
      badge: "Slide 02 · Hình ảnh Trang chủ",
      title: "Ảnh Hero",
      subtitle: "Tải ảnh trực tiếp từ máy tính hoặc dán link ảnh trực tiếp (`https://...` / `/images/...`).",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="mx-auto max-w-2xl space-y-3">
            <ImageUploader
              label="Ảnh đại diện Hero Trang chủ"
              value={form.hero_image_public_id}
              onChange={(val) => setForm((prev) => ({ ...prev, hero_image_public_id: val }))}
              folder="ruaxe24h/site"
              aspectClass="aspect-[4/3]"
              hint="Khuyến nghị tỷ lệ 4:3, ảnh thực tế hệ thống BlinkPay tại trạm rửa xe."
            />
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, hero_image_public_id: "/images/hero-he-thong-rua-xe.jpg" }))
              }
              className={`${ADMIN_BTN_SECONDARY} text-xs`}
            >
              Khôi phục ảnh mặc định (/images/hero-he-thong-rua-xe.jpg)
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() => savePatch({ hero_image_public_id: form.hero_image_public_id })}
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu ảnh Hero"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "home-pricing",
      badge: "Slide 03 · Chi phí minh bạch",
      title: "3 Thẻ Chi phí",
      subtitle: "Bố cục thoáng rộng giúp chỉnh tên hạng mục, mức giá, đơn vị và mô tả mà không bị cắt chữ.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="grid gap-5 lg:grid-cols-3">
            {form.pricing.map((item, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-line bg-surface-alt p-4">
                <div className="rounded-xl border border-line bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
                    {item.name || `Hạng mục #${idx + 1}`}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-navy">
                    {item.value || "0 đ"}{" "}
                    <span className="text-xs font-semibold text-muted">{item.unit}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.note}</p>
                </div>

                <div>
                  <label className={ADMIN_LABEL}>Tên hạng mục</label>
                  <input
                    value={item.name}
                    onChange={(e) => updatePricing(idx, "name", e.target.value)}
                    placeholder="Tên hạng mục"
                    className={ADMIN_INPUT}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL}>Mức giá hiển thị</label>
                  <input
                    value={item.value}
                    onChange={(e) => updatePricing(idx, "value", e.target.value)}
                    placeholder="Từ 5.000.000 đ"
                    className={ADMIN_INPUT}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL}>Đơn vị</label>
                  <input
                    value={item.unit}
                    onChange={(e) => updatePricing(idx, "unit", e.target.value)}
                    placeholder="/ máy"
                    className={ADMIN_INPUT}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea
                    rows={3}
                    value={item.note}
                    onChange={(e) => updatePricing(idx, "note", e.target.value)}
                    placeholder="Mô tả ngắn gọn về hạng mục chi phí..."
                    className={ADMIN_INPUT}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() => savePatch({ pricing: form.pricing })}
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu 3 thẻ Chi phí"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "home-blocks",
      badge: "Slide 04 · Bố cục hiển thị",
      title: "8 Khối Trang chủ",
      subtitle: "Bật hoặc tắt độc lập từng khối trên Máy tính và Di động, kèm lối tắt Điểm lắp & FAQ.",
      content: (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-accent shadow-xs">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-navy">Điểm vận hành</p>
                  <p className="text-xs text-muted">{stationsCount} điểm đang có trên hệ thống.</p>
                </div>
              </div>
              <button type="button" onClick={onOpenReviewsCategory} className={`${ADMIN_BTN_SECONDARY} text-xs`}>
                Mở mục <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-accent shadow-xs">
                  <HelpCircle className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-navy">FAQ Trang chủ</p>
                  <p className="text-xs text-muted">{homeFaqsCount} câu hỏi phạm vi Trang chủ.</p>
                </div>
              </div>
              <Link href="/admin/content" className={`${ADMIN_BTN_SECONDARY} text-xs`}>
                Quản lý FAQ <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <PageSectionStrip
            title="Bật / tắt 8 khối trên Trang chủ (/)"
            sections={sections}
            onSectionUpdated={onSectionUpdated}
          />
        </div>
      ),
    },
  ];

  return <SlideDeck slides={slides} />;
}
