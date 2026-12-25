"use client";

import Image from "next/image";
import {
  Building2,
  EyeOff,
  FileText,
  HelpCircle,
  Lock,
  MapPin,
  Package,
  Phone,
  PlayCircle,
  QrCode,
  Star,
} from "lucide-react";
import BrowserBrandingPreview from "@/components/admin/BrowserBrandingPreview";
import type { StudioBlockDef, StudioPageDef } from "@/components/admin/studio/studio-config";
import SmartImage from "@/components/media/SmartImage";
import { BRAND } from "@/lib/default-data";
import { resolveMediaUrl } from "@/lib/site-meta";
import type { HeroStat, PageSectionRow } from "@/types/database";

export interface StudioDraftState {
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
  hero_badge: string;
  hero_subtitle: string;
  hero_stats: HeroStat[];
  hero_image_public_id: string;
  pricing: Array<{ name: string; value: string; unit: string; note: string }>;
  full_payment_promo: string;
  google_rating: string;
  google_review_count: string;
  phone_display: string;
  email: string;
  legal_name: string;
  tax_id: string;
  address: string;
  maps_url: string;
  office_hours: string;
  support_hours: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
  departments: Array<{ name: string; description: string; phone: string; email: string }>;
  regional_reps: Array<{
    name: string;
    region: string;
    phone_display: string;
    zalo_url: string;
    email: string;
  }>;
  models_single_image: string;
  models_chain_image: string;
}

interface StudioCanvasPreviewProps {
  page: StudioPageDef;
  block: StudioBlockDef;
  device: "desktop" | "mobile";
  sectionRow?: PageSectionRow;
  draft: StudioDraftState;
  counts: {
    products: number;
    newProducts: number;
    posts: number;
    roadmapPosts: number;
    stations: number;
    reviews: number;
    videos: number;
    homeFaqs: number;
    productFaqs: number;
    shopFaqs: number;
  };
  onEnableCurrentDevice: () => void;
}

export default function StudioCanvasPreview({
  page,
  block,
  device,
  sectionRow,
  draft,
  counts,
  onEnableCurrentDevice,
}: StudioCanvasPreviewProps) {
  const isHiddenOnDevice = sectionRow
    ? device === "desktop"
      ? !sectionRow.show_desktop
      : !sectionRow.show_mobile
    : false;

  const isMobile = device === "mobile";
  const heroImage = draft.hero_image_public_id.trim() || "/images/hero-he-thong-rua-xe.jpg";
  const faviconUrl = resolveMediaUrl(
    draft.favicon_public_id,
    "/favicon.ico",
    "f_png,q_auto,w_64,h_64,c_fill",
  );
  const activeSocials = [
    draft.zalo_url.trim() ? "Zalo" : null,
    draft.facebook_url.trim() ? "Facebook" : null,
    draft.tiktok_url.trim() ? "TikTok" : null,
    draft.youtube_url.trim() ? "YouTube" : null,
  ].filter((x): x is string => Boolean(x));

  function renderBlockCanvas() {
    switch (block.id) {
      case "branding_meta":
        return (
          <BrowserBrandingPreview
            brandName={draft.brand_name}
            brandTagline={draft.brand_tagline}
            siteTitle={draft.site_title}
            siteTitleTemplate={draft.site_title_template}
            siteDescription={draft.site_description}
            faviconPublicId={draft.favicon_public_id}
          />
        );

      case "branding_media":
        return (
          <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-[0.8fr_1.2fr]"}`}>
            <div className="space-y-3 rounded-2xl border border-line bg-surface-alt p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Xem trước Favicon</p>
              <div className="flex items-end gap-4">
                {[16, 32, 56].map((sz) => (
                  <div key={sz} className="flex flex-col items-center gap-1.5">
                    <span className="flex items-center justify-center rounded-lg border border-line bg-white p-1.5 shadow-xs">
                      <Image
                        src={faviconUrl}
                        alt={`Favicon ${sz}px`}
                        width={sz}
                        height={sz}
                        unoptimized
                        className="rounded-sm object-cover"
                      />
                    </span>
                    <span className="text-[10px] font-semibold text-muted">{sz}px</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <SmartImage
                publicId={draft.og_image_public_id.trim() || BRAND.logo}
                alt="Xem trước ảnh chia sẻ OG"
                aspectClass="aspect-[1200/630]"
                sizes="480px"
              />
              <div className="border-t border-line bg-surface-alt px-4 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">www.ruaxe24h.vn</p>
                <p className="truncate text-sm font-extrabold text-navy">
                  {draft.site_title.trim() || `${draft.brand_name} ${draft.brand_tagline}`.trim()}
                </p>
              </div>
            </div>
          </div>
        );

      case "branding_socials":
      case "reviews_social_channels":
        return (
          <div className="space-y-3 rounded-2xl bg-navy p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-wide text-accent">
              4 kênh mạng xã hội ({activeSocials.length}/4 đang hiển thị)
            </p>
            <div className="flex flex-wrap gap-2.5">
              {[
                { name: "Zalo", url: draft.zalo_url },
                { name: "Facebook", url: draft.facebook_url },
                { name: "TikTok", url: draft.tiktok_url },
                { name: "YouTube", url: draft.youtube_url },
              ].map((ch) => {
                const active = Boolean(ch.url.trim());
                return (
                  <span
                    key={ch.name}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                      active
                        ? "border-cta bg-cta text-navy"
                        : "border-white/20 bg-navy-light/60 text-slate-400"
                    }`}
                  >
                    {ch.name}: {active ? "Đang hiện" : "Tự ẩn"}
                  </span>
                );
              })}
            </div>
          </div>
        );

      case "global_header":
        return (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-navy px-4 py-3 text-white shadow-sm">
            <div className="flex items-center gap-2.5">
              <Image src={BRAND.logo} alt={BRAND.name} width={34} height={34} className="size-8 rounded-lg" />
              <span className="text-sm font-extrabold italic">
                Rửa xe <span className="text-cta">24h</span>
              </span>
            </div>
            {!isMobile ? (
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-200">
                <span>Trang chủ</span>
                <span>Sản phẩm</span>
                <span>Cửa hàng</span>
                <span>Bài viết</span>
                <span>Đánh giá</span>
                <span>Liên hệ</span>
              </div>
            ) : null}
            <span className="rounded-lg bg-cta px-3 py-1.5 text-xs font-extrabold text-navy">
              {draft.phone_display}
            </span>
          </div>
        );

      case "global_footer":
        return (
          <div className={`grid gap-4 rounded-2xl bg-navy p-5 text-slate-200 ${isMobile ? "grid-cols-1" : "grid-cols-4"}`}>
            <div>
              <p className="text-sm font-extrabold italic text-white">Rửa xe <span className="text-cta">24h</span></p>
              <p className="mt-1 text-[11px] text-slate-300">{draft.legal_name}</p>
            </div>
            <div className="text-[11px]">
              <p className="font-bold text-white">Điều hướng</p>
              <p className="mt-1">Trang chủ · Sản phẩm · Cửa hàng</p>
            </div>
            <div className="text-[11px]">
              <p className="font-bold text-white">Liên hệ</p>
              <p className="mt-1">{draft.phone_display}</p>
              <p className="truncate">{draft.email}</p>
            </div>
            <div className="text-[11px]">
              <p className="font-bold text-white">Chính sách</p>
              <p className="mt-1">Bảo mật · Bảo hành</p>
            </div>
          </div>
        );

      case "global_floating":
        return (
          <div className="relative flex h-32 items-center justify-center rounded-2xl border border-dashed border-line bg-surface-alt text-xs text-muted">
            Mô phỏng góc phải màn hình khi hiển thị nút nổi
            <div className="absolute bottom-3 right-3 flex flex-col gap-2">
              <span className="rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-white shadow">Zalo</span>
              <span className="rounded-full bg-cta px-3 py-1.5 text-xs font-bold text-navy shadow">Gọi ngay</span>
            </div>
          </div>
        );

      case "home_hero":
        return (
          <div className="overflow-hidden rounded-2xl bg-navy p-5 text-white">
            <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-[1.15fr_0.85fr] md:items-center"}`}>
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-navy-light px-3 py-1 text-[11px] font-bold text-accent">
                  <QrCode className="size-3.5" aria-hidden="true" />
                  {draft.hero_badge.trim() || "EZ WASH × BLINKPAY"}
                </span>
                <p className="text-lg font-extrabold leading-tight">
                  <span className="block text-white">HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ</span>
                  <span className="mt-1 block text-cta">VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA</span>
                </p>
                <p className="text-xs leading-relaxed text-slate-200">
                  {draft.hero_subtitle.trim() || "Khách tự quét mã QR, máy tự vận hành."}
                </p>
                <dl className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3">
                  {draft.hero_stats.slice(0, 3).map((s, i) => (
                    <div key={i}>
                      <dt className="truncate text-[10px] text-slate-300">{s.label}</dt>
                      <dd className="text-sm font-extrabold text-cta">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="overflow-hidden rounded-xl border border-white/15 bg-navy-light">
                <SmartImage publicId={heroImage} alt="Xem trước Hero" aspectClass="aspect-[4/3]" sizes="320px" />
              </div>
            </div>
          </div>
        );

      case "home_models":
        return (
          <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
            {[
              { title: "Một hoặc vài máy rửa xe", badge: "Quy mô 1 – 5 máy", img: draft.models_single_image },
              { title: "Chuỗi nhiều điểm rửa xe", badge: "Quy mô nhiều chi nhánh", img: draft.models_chain_image },
            ].map((card) => (
              <div key={card.title} className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
                <SmartImage publicId={card.img || null} alt={card.title} aspectClass="aspect-[16/10]" sizes="300px" />
                <div className="p-3.5">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-bold text-navy">{card.badge}</span>
                  <p className="mt-1.5 text-sm font-extrabold text-navy">{card.title}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case "home_pricing":
        return (
          <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "md:grid-cols-3"}`}>
            {draft.pricing.map((p, idx) => (
              <div key={idx} className="rounded-2xl border border-line bg-white p-4 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wide text-accent">{p.name}</p>
                <p className="mt-1 text-xl font-extrabold text-navy">
                  {p.value} <span className="text-xs font-semibold text-muted">{p.unit}</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{p.note}</p>
              </div>
            ))}
          </div>
        );

      case "product_hero":
        return (
          <div className="overflow-hidden rounded-2xl bg-navy p-5 text-white">
            <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-[1.1fr_0.9fr] md:items-center"}`}>
              <div className="space-y-2.5">
                <span className="inline-block rounded-full border border-accent/40 bg-navy-light px-3 py-1 text-[11px] font-bold text-accent">
                  Thiết bị BlinkPay · Chuẩn rửa xe tự phục vụ
                </span>
                <p className="text-lg font-extrabold leading-tight">
                  BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE
                </p>
                <span className="inline-block rounded-xl bg-navy-light px-3.5 py-2 text-sm font-extrabold text-cta">
                  Từ 5.000.000 đ / máy
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border border-white/15">
                <SmartImage publicId={heroImage} alt="Hero sản phẩm" aspectClass="aspect-[4/3]" sizes="280px" />
              </div>
            </div>
          </div>
        );

      case "product_payment_terms":
        return (
          <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-xs font-bold uppercase text-muted">Đặt cọc linh hoạt</p>
              <p className="mt-1 text-lg font-extrabold text-navy">30% / 70%</p>
              <p className="mt-1 text-xs text-muted">70% còn lại thanh toán sau khi chạy thử nghiệm thu.</p>
            </div>
            <div className="rounded-2xl border border-cta/40 bg-cta/10 p-4">
              <p className="text-xs font-bold uppercase text-cta-hover">Thanh toán trước 100%</p>
              <p className="mt-1 text-sm font-bold text-navy">
                {draft.full_payment_promo.trim() || "Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh."}
              </p>
            </div>
          </div>
        );

      case "reviews_hero": {
        const ratingNum = Number(draft.google_rating);
        const displayRating = Number.isFinite(ratingNum) && ratingNum > 0 ? ratingNum.toFixed(1).replace(".", ",") : "5,0";
        const displayCount = draft.google_review_count.trim() || String(counts.reviews);
        return (
          <div className={`grid gap-4 rounded-2xl bg-navy p-5 text-white ${isMobile ? "grid-cols-1" : "md:grid-cols-[1.15fr_0.85fr] md:items-center"}`}>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-accent">Phản hồi thực tế</p>
              <p className="mt-1 text-lg font-extrabold">ĐÁNH GIÁ KHÁCH HÀNG & ĐIỂM VẬN HÀNH THỰC TẾ</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-navy-light p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-accent">Đánh giá trên Google Maps</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-3xl font-extrabold text-cta">{displayRating}</span>
                <div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-cta text-cta" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-200">
                    {displayCount} nhận xét · {counts.stations} điểm tiêu biểu
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case "contact_info_cards":
        return (
          <div className="space-y-3">
            <div className={`grid gap-3 rounded-2xl bg-navy p-4 text-white ${isMobile ? "grid-cols-1" : "grid-cols-2 md:grid-cols-4"}`}>
              <div>
                <p className="text-[10px] font-bold uppercase text-accent">Hotline & Zalo</p>
                <p className="mt-0.5 text-sm font-extrabold">{draft.phone_display}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-accent">Email</p>
                <p className="mt-0.5 truncate text-xs font-bold">{draft.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-accent">Giờ hành chính</p>
                <p className="mt-0.5 text-xs font-bold">{draft.office_hours}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-accent">Hỗ trợ kỹ thuật</p>
                <p className="mt-0.5 text-xs font-bold text-cta">{draft.support_hours}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="size-5 text-navy" aria-hidden="true" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-accent">{draft.bank_name}</p>
                  <p className="font-mono text-sm font-extrabold text-navy">{draft.bank_account_number}</p>
                </div>
              </div>
              <p className="text-xs font-bold text-navy">{draft.bank_account_holder}</p>
            </div>
          </div>
        );

      case "contact_departments":
        return (
          <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
            {draft.departments.map((d, i) => (
              <div key={i} className="rounded-xl border border-line bg-white p-3.5">
                <p className="text-xs font-extrabold text-navy">{d.name}</p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{d.description}</p>
                <p className="mt-1.5 text-[11px] font-semibold text-accent">{d.phone} · {d.email}</p>
              </div>
            ))}
          </div>
        );

      case "contact_regional_reps":
        return (
          <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
            {draft.regional_reps.map((r, i) => (
              <div key={i} className="rounded-xl border border-line bg-white p-3.5">
                <p className="text-xs font-extrabold text-navy">{r.name}</p>
                <p className="text-[11px] text-muted">{r.region || "Toàn quốc"}</p>
                <p className="mt-1 text-[11px] font-semibold text-accent">{r.phone_display}</p>
              </div>
            ))}
          </div>
        );

      case "contact_office_map":
      case "reviews_google_maps":
        return (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-alt p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-navy text-cta">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-navy">{draft.legal_name}</p>
                <p className="truncate text-[11px] text-muted">{draft.address}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-lg bg-cta px-3 py-1.5 text-xs font-extrabold text-navy">
              Mở Google Maps
            </span>
          </div>
        );

      default: {
        const metaMap: Record<string, { icon: typeof Package; countText: string }> = {
          home_stations: { icon: MapPin, countText: `${counts.stations} điểm vận hành đang hiển thị` },
          home_faq: { icon: HelpCircle, countText: `${counts.homeFaqs} câu hỏi FAQ Trang chủ` },
          product_configurator: { icon: Package, countText: `Lấy trực tiếp ${counts.products} sản phẩm từ bảng products` },
          product_accessories: { icon: Package, countText: "Hiển thị 3 thiết bị/phụ kiện đầu tiên từ bảng products" },
          product_faq: { icon: HelpCircle, countText: `${counts.productFaqs} câu hỏi FAQ Sản phẩm` },
          shop_new_arrivals: { icon: Package, countText: `${counts.newProducts} sản phẩm gắn nhãn Mới` },
          shop_catalog: { icon: Package, countText: `${counts.products} thiết bị & phụ kiện trong Cửa hàng` },
          shop_faq: { icon: HelpCircle, countText: `${counts.shopFaqs} câu hỏi FAQ Cửa hàng` },
          blog_roadmap: { icon: FileText, countText: `${counts.roadmapPosts} bài trong Lộ trình đọc 4 bước` },
          blog_latest_posts: { icon: FileText, countText: `${counts.posts} bài viết trên hệ thống` },
          reviews_featured_stations: { icon: MapPin, countText: `${counts.stations} điểm lắp thực tế` },
          reviews_all_reviews: { icon: Star, countText: `${counts.reviews} đánh giá khách hàng` },
          reviews_videos: { icon: PlayCircle, countText: `${counts.videos} video YouTube (0 video sẽ tự ẩn)` },
          home_lead_form: { icon: Phone, countText: `Hotline: ${draft.phone_display} · Email: ${draft.email}` },
          contact_contact_form: { icon: Phone, countText: `Gửi về ${draft.email} & Telegram` },
        };
        const info = metaMap[block.id];
        const Icon = info?.icon ?? QrCode;
        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-alt p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-navy">{block.label}</p>
                <p className="text-xs text-muted">{info?.countText ?? block.summary}</p>
              </div>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-accent shadow-xs">
              Khối thực tế trên {page.publicHref}
            </span>
          </div>
        );
      }
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-slate-100 shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-slate-200/80 px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-red-400" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-amber-400" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
        </div>
        <div className="flex max-w-sm flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[11px] font-medium text-muted">
          <Lock className="size-3 shrink-0 text-emerald-600" aria-hidden="true" />
          <span className="truncate">https://www.ruaxe24h.vn{page.publicHref}</span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-navy">
          {isMobile ? "Mobile · 390px" : "Desktop"}
        </span>
      </div>

      {isHiddenOnDevice ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <EyeOff className="size-4 shrink-0" aria-hidden="true" />
            Khối &ldquo;{block.label}&rdquo; đang TẮT trên {isMobile ? "Di động" : "Máy tính"}.
          </span>
          <button
            type="button"
            onClick={onEnableCurrentDevice}
            className="rounded-lg bg-navy px-3 py-1 text-[11px] font-bold text-white hover:bg-navy-light"
          >
            Bật hiển thị ngay
          </button>
        </div>
      ) : null}

      <div className="p-4">
        <div
          className={`mx-auto transition-all duration-200 ${
            isMobile
              ? "max-w-[390px] rounded-2xl border border-line bg-white p-3 shadow-md"
              : "w-full"
          } ${isHiddenOnDevice ? "opacity-55" : "opacity-100"}`}
        >
          {renderBlockCanvas()}
        </div>
      </div>
    </div>
  );
}
