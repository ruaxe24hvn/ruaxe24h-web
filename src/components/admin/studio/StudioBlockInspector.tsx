"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Loader2, Monitor, Save, Smartphone } from "lucide-react";
import { updateSectionConfigAction } from "@/app/admin/actions/sections";
import { updateSiteSettingsPatchAction, type SiteSettingsPatchInput } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import type { StudioDraftState } from "@/components/admin/studio/StudioCanvasPreview";
import type { StudioBlockDef } from "@/components/admin/studio/studio-config";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";
import type {
  FaqItem,
  PageSectionRow,
  Post,
  Product,
  Review,
  Station,
  VideoItem,
} from "@/types/database";

function ManagerSkeleton() {
  return <div className="h-48 animate-pulse rounded-2xl border border-line bg-surface-alt" />;
}

const ProductsManager = dynamic(() => import("@/components/admin/ProductsManager"), {
  loading: ManagerSkeleton,
});
const PostsManager = dynamic(() => import("@/components/admin/PostsManager"), {
  loading: ManagerSkeleton,
});
const ContentManager = dynamic(() => import("@/components/admin/ContentManager"), {
  loading: ManagerSkeleton,
});

interface StudioBlockInspectorProps {
  block: StudioBlockDef;
  sectionRow?: PageSectionRow;
  draft: StudioDraftState;
  onDraftChange: (patch: Partial<StudioDraftState>) => void;
  onToggleSection: (field: "show_desktop" | "show_mobile") => void;
  products: readonly Product[];
  posts: readonly Post[];
  stations: readonly Station[];
  reviews: readonly Review[];
  videos: readonly VideoItem[];
  faqs: readonly FaqItem[];
}

export default function StudioBlockInspector({
  block,
  sectionRow,
  draft,
  onDraftChange,
  onToggleSection,
  products,
  posts,
  stations,
  reviews,
  videos,
  faqs,
}: StudioBlockInspectorProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function saveSettings(patch: SiteSettingsPatchInput) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(patch);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  function saveModelsImages() {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSectionConfigAction({
        key: "home_models",
        page: "home",
        label: sectionRow?.label || "Mô hình vận hành",
        sort_order: sectionRow?.sort_order ?? 2,
        show_desktop: sectionRow?.show_desktop,
        show_mobile: sectionRow?.show_mobile,
        config: {
          single_image_public_id: draft.models_single_image.trim() || null,
          chain_image_public_id: draft.models_chain_image.trim() || null,
        },
      });
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  const saveBar = (label: string, onSave: () => void) => (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
      <p className="text-xs text-muted">Lưu xong hệ thống tự làm mới cache trang công khai.</p>
      <button type="button" disabled={isPending} onClick={onSave} className="btn-cta disabled:opacity-60">
        {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
        {isPending ? "Đang lưu..." : label}
      </button>
    </div>
  );

  function renderFields() {
    switch (block.id) {
      case "branding_meta":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="st-title" className={ADMIN_LABEL}>Tiêu đề trang chủ mặc định (title)</label>
                <input
                  id="st-title"
                  value={draft.site_title}
                  onChange={(e) => onDraftChange({ site_title: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="st-title-tpl" className={ADMIN_LABEL}>Mẫu tiêu đề trang con (giữ %s)</label>
                <input
                  id="st-title-tpl"
                  value={draft.site_title_template}
                  onChange={(e) => onDraftChange({ site_title_template: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="st-brand" className={ADMIN_LABEL}>Tên thương hiệu</label>
                <input
                  id="st-brand"
                  value={draft.brand_name}
                  onChange={(e) => onDraftChange({ brand_name: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="st-tagline" className={ADMIN_LABEL}>Phụ đề thương hiệu</label>
                <input
                  id="st-tagline"
                  value={draft.brand_tagline}
                  onChange={(e) => onDraftChange({ brand_tagline: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="st-desc" className={ADMIN_LABEL}>Mô tả SEO mặc định</label>
                <textarea
                  id="st-desc"
                  rows={3}
                  value={draft.site_description}
                  onChange={(e) => onDraftChange({ site_description: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
            </div>
            {saveBar("Lưu Tiêu đề & SEO", () =>
              saveSettings({
                brand_name: draft.brand_name,
                brand_tagline: draft.brand_tagline,
                site_title: draft.site_title,
                site_title_template: draft.site_title_template,
                site_description: draft.site_description,
              }),
            )}
          </div>
        );

      case "branding_media":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <ImageUploader
                  label="Favicon website"
                  value={draft.favicon_public_id}
                  onChange={(val) => onDraftChange({ favicon_public_id: val })}
                  folder="ruaxe24h/site"
                  aspectClass="aspect-square"
                  hint="Khuyến nghị ảnh vuông 64×64 hoặc 512×512 (PNG/ICO)."
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onDraftChange({ favicon_public_id: "/favicon.ico" })} className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}>
                    Dùng /favicon.ico
                  </button>
                  <button type="button" onClick={() => onDraftChange({ favicon_public_id: BRAND.logo })} className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}>
                    Dùng logo Rửa xe 24h
                  </button>
                </div>
              </div>
              <ImageUploader
                label="Ảnh chia sẻ OG (Zalo / Facebook)"
                value={draft.og_image_public_id}
                onChange={(val) => onDraftChange({ og_image_public_id: val })}
                folder="ruaxe24h/site"
                aspectClass="aspect-[1200/630]"
                hint="Kích thước chuẩn 1200×630px."
              />
            </div>
            {saveBar("Lưu Favicon & Ảnh OG", () =>
              saveSettings({
                favicon_public_id: draft.favicon_public_id,
                og_image_public_id: draft.og_image_public_id,
              }),
            )}
          </div>
        );

      case "branding_socials":
      case "reviews_social_channels":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="st-zalo" className={ADMIN_LABEL}>Link Zalo</label>
                <input id="st-zalo" value={draft.zalo_url} onChange={(e) => onDraftChange({ zalo_url: e.target.value })} placeholder="https://zalo.me/0818050721" className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-fb" className={ADMIN_LABEL}>Link Facebook</label>
                <input id="st-fb" value={draft.facebook_url} onChange={(e) => onDraftChange({ facebook_url: e.target.value })} placeholder="https://facebook.com/..." className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-tt" className={ADMIN_LABEL}>Link TikTok</label>
                <input id="st-tt" value={draft.tiktok_url} onChange={(e) => onDraftChange({ tiktok_url: e.target.value })} placeholder="https://tiktok.com/@..." className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-yt" className={ADMIN_LABEL}>Link YouTube</label>
                <input id="st-yt" value={draft.youtube_url} onChange={(e) => onDraftChange({ youtube_url: e.target.value })} placeholder="https://youtube.com/@..." className={ADMIN_INPUT} />
              </div>
            </div>
            {saveBar("Lưu 4 kênh Mạng xã hội", () =>
              saveSettings({
                zalo_url: draft.zalo_url,
                facebook_url: draft.facebook_url,
                tiktok_url: draft.tiktok_url,
                youtube_url: draft.youtube_url,
              }),
            )}
          </div>
        );

      case "home_hero":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="st-hbadge" className={ADMIN_LABEL}>Nhãn nhỏ đầu Hero (Eyebrow Badge)</label>
                <input id="st-hbadge" value={draft.hero_badge} onChange={(e) => onDraftChange({ hero_badge: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="st-hsub" className={ADMIN_LABEL}>Đoạn mô tả Hero</label>
                <textarea id="st-hsub" rows={3} value={draft.hero_subtitle} onChange={(e) => onDraftChange({ hero_subtitle: e.target.value })} className={ADMIN_INPUT} />
              </div>
              {draft.hero_stats.slice(0, 3).map((stat, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                  <p className="text-[11px] font-bold text-navy">Chỉ số Hero #{idx + 1}</p>
                  <input
                    value={stat.value}
                    onChange={(e) =>
                      onDraftChange({
                        hero_stats: draft.hero_stats.map((item, i) =>
                          i === idx ? { ...item, value: e.target.value } : item,
                        ),
                      })
                    }
                    placeholder="15.000+"
                    className={ADMIN_INPUT}
                  />
                  <input
                    value={stat.label}
                    onChange={(e) =>
                      onDraftChange({
                        hero_stats: draft.hero_stats.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item,
                        ),
                      })
                    }
                    placeholder="giao dịch/tháng"
                    className={ADMIN_INPUT}
                  />
                </div>
              ))}
            </div>
            <ImageUploader
              label="Ảnh Hero (dùng chung Trang chủ & Sản phẩm)"
              value={draft.hero_image_public_id}
              onChange={(val) => onDraftChange({ hero_image_public_id: val })}
              folder="ruaxe24h/site"
              aspectClass="aspect-[4/3]"
              hint="Để trống sẽ dùng /images/hero-he-thong-rua-xe.jpg."
            />
            {saveBar("Lưu khối Hero", () =>
              saveSettings({
                hero_badge: draft.hero_badge,
                hero_subtitle: draft.hero_subtitle,
                hero_stats: draft.hero_stats,
                hero_image_public_id: draft.hero_image_public_id,
              }),
            )}
          </div>
        );

      case "home_models":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUploader
                label="Ảnh thẻ 1: Một hoặc vài máy (1–5 máy)"
                value={draft.models_single_image}
                onChange={(val) => onDraftChange({ models_single_image: val })}
                folder="ruaxe24h/models"
                aspectClass="aspect-[16/10]"
              />
              <ImageUploader
                label="Ảnh thẻ 2: Chuỗi nhiều điểm rửa xe"
                value={draft.models_chain_image}
                onChange={(val) => onDraftChange({ models_chain_image: val })}
                folder="ruaxe24h/models"
                aspectClass="aspect-[16/10]"
              />
            </div>
            {saveBar("Lưu 2 ảnh Mô hình vận hành", saveModelsImages)}
          </div>
        );

      case "home_pricing":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              {draft.pricing.map((item, idx) => (
                <div key={idx} className="space-y-2.5 rounded-2xl border border-line bg-surface-alt p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-accent">Thẻ giá #{idx + 1}</p>
                  <input
                    value={item.name}
                    onChange={(e) =>
                      onDraftChange({
                        pricing: draft.pricing.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p)),
                      })
                    }
                    placeholder="Tên hạng mục"
                    className={ADMIN_INPUT}
                  />
                  <input
                    value={item.value}
                    onChange={(e) =>
                      onDraftChange({
                        pricing: draft.pricing.map((p, i) => (i === idx ? { ...p, value: e.target.value } : p)),
                      })
                    }
                    placeholder="Từ 5.000.000 đ"
                    className={ADMIN_INPUT}
                  />
                  <input
                    value={item.unit}
                    onChange={(e) =>
                      onDraftChange({
                        pricing: draft.pricing.map((p, i) => (i === idx ? { ...p, unit: e.target.value } : p)),
                      })
                    }
                    placeholder="/ máy"
                    className={ADMIN_INPUT}
                  />
                  <textarea
                    rows={3}
                    value={item.note}
                    onChange={(e) =>
                      onDraftChange({
                        pricing: draft.pricing.map((p, i) => (i === idx ? { ...p, note: e.target.value } : p)),
                      })
                    }
                    placeholder="Mô tả ngắn"
                    className={ADMIN_INPUT}
                  />
                </div>
              ))}
            </div>
            {saveBar("Lưu 3 thẻ Chi phí", () => saveSettings({ pricing: draft.pricing }))}
          </div>
        );

      case "product_hero":
        return (
          <div className="space-y-4">
            <p className="rounded-xl bg-accent-soft/60 px-4 py-2.5 text-xs font-medium text-navy">
              Lưu ý: Khối Hero trang Sản phẩm dùng chung ảnh Hero chính với Trang chủ.
            </p>
            <ImageUploader
              label="Ảnh Hero (dùng chung Trang chủ & Sản phẩm)"
              value={draft.hero_image_public_id}
              onChange={(val) => onDraftChange({ hero_image_public_id: val })}
              folder="ruaxe24h/site"
              aspectClass="aspect-[4/3]"
            />
            {saveBar("Lưu ảnh Hero", () => saveSettings({ hero_image_public_id: draft.hero_image_public_id }))}
          </div>
        );

      case "product_payment_terms":
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="st-promo" className={ADMIN_LABEL}>Ưu đãi thanh toán trước 100%</label>
              <textarea
                id="st-promo"
                rows={3}
                value={draft.full_payment_promo}
                onChange={(e) => onDraftChange({ full_payment_promo: e.target.value })}
                placeholder="Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh..."
                className={ADMIN_INPUT}
              />
            </div>
            {saveBar("Lưu ưu đãi 100%", () => saveSettings({ full_payment_promo: draft.full_payment_promo }))}
          </div>
        );

      case "reviews_hero":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="st-rating" className={ADMIN_LABEL}>Điểm sao Google Maps (1 – 5)</label>
                <input
                  id="st-rating"
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  value={draft.google_rating}
                  onChange={(e) => onDraftChange({ google_rating: e.target.value })}
                  placeholder="5.0"
                  className={ADMIN_INPUT}
                />
              </div>
              <div>
                <label htmlFor="st-rcount" className={ADMIN_LABEL}>Số lượt nhận xét Google Maps</label>
                <input
                  id="st-rcount"
                  type="number"
                  min={0}
                  step="1"
                  value={draft.google_review_count}
                  onChange={(e) => onDraftChange({ google_review_count: e.target.value })}
                  placeholder="Để trống để tự đếm theo đánh giá"
                  className={ADMIN_INPUT}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="st-rmaps" className={ADMIN_LABEL}>Đường dẫn Google Maps</label>
                <input
                  id="st-rmaps"
                  value={draft.maps_url}
                  onChange={(e) => onDraftChange({ maps_url: e.target.value })}
                  className={ADMIN_INPUT}
                />
              </div>
            </div>
            {saveBar("Lưu đánh giá Google Maps", () =>
              saveSettings({
                google_rating: draft.google_rating.trim() ? Number(draft.google_rating) : null,
                google_review_count: draft.google_review_count.trim()
                  ? Math.round(Number(draft.google_review_count))
                  : null,
                maps_url: draft.maps_url,
              }),
            )}
          </div>
        );

      case "contact_info_cards":
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="st-phone" className={ADMIN_LABEL}>Hotline & Zalo</label>
                <input id="st-phone" value={draft.phone_display} onChange={(e) => onDraftChange({ phone_display: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-email" className={ADMIN_LABEL}>Email liên hệ</label>
                <input id="st-email" type="email" value={draft.email} onChange={(e) => onDraftChange({ email: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-legal" className={ADMIN_LABEL}>Tên pháp nhân</label>
                <input id="st-legal" value={draft.legal_name} onChange={(e) => onDraftChange({ legal_name: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-tax" className={ADMIN_LABEL}>Mã số thuế</label>
                <input id="st-tax" value={draft.tax_id} onChange={(e) => onDraftChange({ tax_id: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="st-addr" className={ADMIN_LABEL}>Địa chỉ đầy đủ</label>
                <input id="st-addr" value={draft.address} onChange={(e) => onDraftChange({ address: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-office" className={ADMIN_LABEL}>Giờ hành chính</label>
                <input id="st-office" value={draft.office_hours} onChange={(e) => onDraftChange({ office_hours: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-support" className={ADMIN_LABEL}>Giờ hỗ trợ kỹ thuật</label>
                <input id="st-support" value={draft.support_hours} onChange={(e) => onDraftChange({ support_hours: e.target.value })} className={ADMIN_INPUT} />
              </div>
            </div>
            <div className="grid gap-4 rounded-xl border border-line bg-surface-alt p-4 sm:grid-cols-3">
              <div>
                <label htmlFor="st-bname" className={ADMIN_LABEL}>Ngân hàng</label>
                <input id="st-bname" value={draft.bank_name} onChange={(e) => onDraftChange({ bank_name: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-bno" className={ADMIN_LABEL}>Số tài khoản</label>
                <input id="st-bno" value={draft.bank_account_number} onChange={(e) => onDraftChange({ bank_account_number: e.target.value })} className={`${ADMIN_INPUT} font-mono`} />
              </div>
              <div>
                <label htmlFor="st-bholder" className={ADMIN_LABEL}>Chủ tài khoản</label>
                <input id="st-bholder" value={draft.bank_account_holder} onChange={(e) => onDraftChange({ bank_account_holder: e.target.value })} className={ADMIN_INPUT} />
              </div>
            </div>
            {saveBar("Lưu Liên hệ & Ngân hàng", () =>
              saveSettings({
                phone_display: draft.phone_display,
                email: draft.email,
                legal_name: draft.legal_name,
                tax_id: draft.tax_id,
                address: draft.address,
                office_hours: draft.office_hours,
                support_hours: draft.support_hours,
                bank_name: draft.bank_name,
                bank_account_number: draft.bank_account_number,
                bank_account_holder: draft.bank_account_holder,
              }),
            )}
          </div>
        );

      case "contact_departments":
        return (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {draft.departments.map((d, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                  <input
                    value={d.name}
                    onChange={(e) =>
                      onDraftChange({
                        departments: draft.departments.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)),
                      })
                    }
                    placeholder="Tên bộ phận"
                    className={`${ADMIN_INPUT} font-bold`}
                  />
                  <input
                    value={d.description}
                    onChange={(e) =>
                      onDraftChange({
                        departments: draft.departments.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)),
                      })
                    }
                    placeholder="Mô tả"
                    className={ADMIN_INPUT}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={d.phone}
                      onChange={(e) =>
                        onDraftChange({
                          departments: draft.departments.map((x, i) => (i === idx ? { ...x, phone: e.target.value } : x)),
                        })
                      }
                      placeholder="Hotline"
                      className={ADMIN_INPUT}
                    />
                    <input
                      value={d.email}
                      onChange={(e) =>
                        onDraftChange({
                          departments: draft.departments.map((x, i) => (i === idx ? { ...x, email: e.target.value } : x)),
                        })
                      }
                      placeholder="Email"
                      className={ADMIN_INPUT}
                    />
                  </div>
                </div>
              ))}
            </div>
            {saveBar("Lưu 4 Bộ phận hỗ trợ", () => saveSettings({ departments: draft.departments }))}
          </div>
        );

      case "contact_regional_reps":
        return (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {draft.regional_reps.map((r, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                  <input value={r.name} onChange={(e) => onDraftChange({ regional_reps: draft.regional_reps.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)) })} placeholder="Họ tên" className={`${ADMIN_INPUT} font-bold`} />
                  <input value={r.region} onChange={(e) => onDraftChange({ regional_reps: draft.regional_reps.map((x, i) => (i === idx ? { ...x, region: e.target.value } : x)) })} placeholder="Khu vực" className={ADMIN_INPUT} />
                  <input value={r.phone_display} onChange={(e) => onDraftChange({ regional_reps: draft.regional_reps.map((x, i) => (i === idx ? { ...x, phone_display: e.target.value } : x)) })} placeholder="Số điện thoại" className={ADMIN_INPUT} />
                  <input value={r.zalo_url} onChange={(e) => onDraftChange({ regional_reps: draft.regional_reps.map((x, i) => (i === idx ? { ...x, zalo_url: e.target.value } : x)) })} placeholder="Link Zalo" className={ADMIN_INPUT} />
                  <input value={r.email} onChange={(e) => onDraftChange({ regional_reps: draft.regional_reps.map((x, i) => (i === idx ? { ...x, email: e.target.value } : x)) })} placeholder="Email" className={ADMIN_INPUT} />
                </div>
              ))}
            </div>
            {saveBar("Lưu 3 Đại diện khu vực", () => saveSettings({ regional_reps: draft.regional_reps }))}
          </div>
        );

      case "contact_office_map":
      case "reviews_google_maps":
        return (
          <div className="space-y-4">
            <div className="grid gap-4">
              <div>
                <label htmlFor="st-maps-only" className={ADMIN_LABEL}>Đường dẫn Google Maps</label>
                <input id="st-maps-only" value={draft.maps_url} onChange={(e) => onDraftChange({ maps_url: e.target.value })} className={ADMIN_INPUT} />
              </div>
              <div>
                <label htmlFor="st-addr-only" className={ADMIN_LABEL}>Địa chỉ hiển thị</label>
                <input id="st-addr-only" value={draft.address} onChange={(e) => onDraftChange({ address: e.target.value })} className={ADMIN_INPUT} />
              </div>
            </div>
            {saveBar("Lưu bản đồ & địa chỉ", () => saveSettings({ maps_url: draft.maps_url, address: draft.address }))}
          </div>
        );

      case "product_configurator":
      case "product_accessories":
      case "shop_catalog":
      case "shop_new_arrivals":
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent-soft/60 px-4 py-2.5 text-xs text-navy">
              <span>Khối này lấy dữ liệu trực tiếp từ bảng <strong>products</strong> (không dùng bảng gói giá cũ).</span>
              <Link href="/admin/products" className="inline-flex items-center gap-1 font-bold text-accent hover:text-navy">
                Mở tab riêng <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ProductsManager initialProducts={products} />
          </div>
        );

      case "blog_latest_posts":
      case "blog_roadmap":
        return (
          <div className="space-y-3">
            <div className="flex justify-end">
              <Link href="/admin/posts" className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}>
                Mở tab Bài viết riêng <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <PostsManager initialPosts={posts} />
          </div>
        );

      case "home_stations":
      case "home_faq":
      case "product_faq":
      case "shop_faq":
      case "reviews_featured_stations":
      case "reviews_all_reviews":
      case "reviews_videos":
        return (
          <div className="space-y-3">
            <div className="flex justify-end">
              <Link href="/admin/content" className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 text-xs`}>
                Mở tab Nội dung riêng <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ContentManager
              initialStations={stations}
              initialReviews={reviews}
              initialVideos={videos}
              initialFaqs={faqs}
            />
          </div>
        );

      default:
        return (
          <div className="rounded-xl border border-line bg-surface-alt p-4 text-xs leading-relaxed text-muted">
            Khối <strong className="text-navy">{block.label}</strong> sử dụng bố cục cố định của thiết kế chuẩn EZ Wash để bảo toàn tốc độ tải và cấu trúc SEO. Bạn có thể bật/tắt độc lập trên Máy tính và Di động bằng 2 nút ở góc trên bên phải thẻ này.
          </div>
        );
    }
  }

  return (
    <section className={`${ADMIN_CARD} space-y-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-accent">
            Trình chỉnh sửa thuộc tính khối
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">{block.label}</h2>
          <p className="mt-0.5 text-xs text-muted">{block.summary}</p>
        </div>

        {sectionRow ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSection("show_desktop")}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                sectionRow.show_desktop
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-line bg-surface-alt text-muted"
              }`}
            >
              <Monitor className="size-3.5" aria-hidden="true" />
              Desktop: {sectionRow.show_desktop ? "Hiện" : "Ẩn"}
            </button>
            <button
              type="button"
              onClick={() => onToggleSection("show_mobile")}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                sectionRow.show_mobile
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-line bg-surface-alt text-muted"
              }`}
            >
              <Smartphone className="size-3.5" aria-hidden="true" />
              Mobile: {sectionRow.show_mobile ? "Hiện" : "Ẩn"}
            </button>
          </div>
        ) : null}
      </div>

      <AdminFeedback feedback={feedback} />
      {renderFields()}
    </section>
  );
}
