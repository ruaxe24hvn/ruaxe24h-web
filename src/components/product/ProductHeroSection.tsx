import Link from "next/link";
import { ArrowRight, QrCode, SlidersHorizontal } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface ProductHeroSectionProps {
  settings: SiteSettings;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const DEFAULT_HERO_IMAGE = "/images/hero-he-thong-rua-xe.jpg";

export default function ProductHeroSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: ProductHeroSectionProps) {
  const heroPublicId = pickOverride(
    overrides,
    "heroImage",
    settings.hero_image_public_id?.trim() || DEFAULT_HERO_IMAGE,
  );
  const heroAlt = pickOverride(
    overrides,
    "heroImageAlt",
    "Bộ điều khiển thanh toán QR BlinkPay cho máy rửa xe tự phục vụ",
  );
  const badge = pickOverride(overrides, "badge", "Thiết bị BlinkPay · Chuẩn rửa xe tự phục vụ");
  const title = pickOverride(overrides, "title", "BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE");
  const description = pickOverride(
    overrides,
    "description",
    "Nâng cấp máy rửa xe 1 pha hoặc 3 pha sang vận hành tự phục vụ 24/7. Khách quét VietQR trên mọi ứng dụng ngân hàng, tiền về thẳng tài khoản chủ điểm ngay lập tức.",
  );
  const priceLabel = pickOverride(overrides, "priceLabel", "Chi phí thiết bị");
  const priceValue = pickOverride(overrides, "priceValue", "Từ 5.000.000 đ / máy");
  const primaryLabel = pickOverride(overrides, "primaryCtaLabel", "Nhận báo giá");
  const primaryHref = pickOverride(overrides, "primaryCtaHref", "/lien-he#form-lien-he");
  const secondaryLabel = pickOverride(overrides, "secondaryCtaLabel", "Chọn cấu hình");
  const secondaryHref = pickOverride(overrides, "secondaryCtaHref", "#cau-hinh");

  const badgeEdit = studioEditAttr(onSelectField, "badge", activeField);
  const titleEdit = studioEditAttr(onSelectField, "title", activeField);
  const descEdit = studioEditAttr(onSelectField, "description", activeField);
  const priceEdit = studioEditAttr(onSelectField, "price", activeField);
  const primaryEdit = studioEditAttr(onSelectField, "primary_cta", activeField);
  const secondaryEdit = studioEditAttr(onSelectField, "secondary_cta", activeField);
  const imageEdit = studioEditAttr(onSelectField, "image", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site grid gap-10 pb-14 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12">
        <div className="space-y-6">
          <p
            {...badgeEdit}
            className={`eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent ${badgeEdit.className}`.trim()}
          >
            <QrCode className="size-4 shrink-0" aria-hidden="true" />
            {badge}
          </p>

          <h1 {...titleEdit} className={`heading-hero ${titleEdit.className}`.trim()}>
            {title}
          </h1>

          <p
            {...descEdit}
            className={`max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg ${descEdit.className}`.trim()}
          >
            {description}
          </p>

          <div
            {...priceEdit}
            className={`inline-flex flex-wrap items-baseline gap-2 rounded-2xl border border-white/15 bg-navy-light/80 px-5 py-3.5 ${priceEdit.className}`.trim()}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-accent">{priceLabel}</span>
            <span className="font-display text-2xl font-extrabold text-cta md:text-3xl">{priceValue}</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={primaryHref}
              {...primaryEdit}
              className={`btn-cta w-full sm:w-auto ${primaryEdit.className}`.trim()}
            >
              {primaryLabel}
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </Link>
            <a
              href={secondaryHref}
              {...secondaryEdit}
              className={`btn-ghost w-full sm:w-auto ${secondaryEdit.className}`.trim()}
            >
              <SlidersHorizontal className="size-5 shrink-0" aria-hidden="true" />
              {secondaryLabel}
            </a>
          </div>
        </div>

        <div
          {...imageEdit}
          className={`rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl ${imageEdit.className}`.trim()}
        >
          <SmartImage
            publicId={heroPublicId}
            alt={heroAlt}
            width={1200}
            height={900}
            priority
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="rounded-2xl bg-navy"
            imgClassName="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
