import { ArrowRight, Banknote, Phone, QrCode, Radio } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { normalizePhoneHref, resolveHeroStats } from "@/lib/page-helpers";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface HeroSectionProps {
  settings: SiteSettings;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const DEFAULT_HERO_IMAGE = "/images/hero-he-thong-rua-xe.jpg";

const FEATURE_PILLS = [
  { icon: QrCode, label: "Quét QR mọi ngân hàng" },
  { icon: Banknote, label: "Tiền về thẳng tài khoản" },
  { icon: Radio, label: "Giám sát từ xa 24/7" },
] as const;

export default function HeroSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: HeroSectionProps) {
  const stats = resolveHeroStats(settings);
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const heroPublicId = pickOverride(
    overrides,
    "heroImage",
    settings.hero_image_public_id?.trim() || DEFAULT_HERO_IMAGE,
  );
  const heroAlt = pickOverride(
    overrides,
    "heroImageAlt",
    "Mô phỏng khoang rửa xe tự phục vụ tích hợp bộ điều khiển thanh toán QR Rửa xe 24h by EZ Wash",
  );
  const badgeText = pickOverride(overrides, "badge", settings.hero_badge || "EZ WASH × BLINKPAY");
  const titleText = pickOverride(overrides, "title", "HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ");
  const highlightTitleText = pickOverride(
    overrides,
    "highlightTitle",
    "VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA",
  );
  const subtitleText = pickOverride(
    overrides,
    "subtitle",
    settings.hero_subtitle ||
      "Khách tự quét mã QR, máy tự vận hành. Doanh thu về trực tiếp tài khoản chủ điểm rửa xe, quản lý mọi nơi trên điện thoại.",
  );
  const primaryLabel = pickOverride(
    overrides,
    "primaryCtaLabel",
    "Tính chi phí cho điểm rửa xe của tôi",
  );
  const primaryHref = pickOverride(overrides, "primaryCtaHref", "#tu-van");
  const secondaryLabel = pickOverride(
    overrides,
    "secondaryCtaLabel",
    `Gọi ${settings.phone_display}`,
  );
  const secondaryHref = pickOverride(overrides, "secondaryCtaHref", phoneHref);

  const badgeEdit = studioEditAttr(onSelectField, "badge", activeField);
  const titleEdit = studioEditAttr(onSelectField, "title", activeField);
  const subEdit = studioEditAttr(onSelectField, "subtitle", activeField);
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
            {badgeText}
          </p>

          <h1 {...titleEdit} className={`heading-hero ${titleEdit.className}`.trim()}>
            <span className="block text-white">{titleText}</span>
            <span className="mt-3.5 block text-cta">{highlightTitleText}</span>
          </h1>

          <p
            {...subEdit}
            className={`max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg ${subEdit.className}`.trim()}
          >
            {subtitleText}
          </p>

          <ul className="flex flex-wrap gap-2.5">
            {FEATURE_PILLS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-light/80 px-3.5 py-2 text-xs font-semibold leading-snug text-slate-100 sm:text-sm"
              >
                <Icon className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>

          <div className="border-t border-white/15 pt-6">
            <dl className="grid grid-cols-3 gap-3 sm:gap-6">
              {stats.slice(0, 3).map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-[11px] font-medium leading-snug text-slate-300 sm:text-sm">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-extrabold leading-tight tracking-normal text-white sm:text-2xl md:text-3xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={primaryHref}
              {...primaryEdit}
              className={`btn-cta w-full sm:w-auto ${primaryEdit.className}`.trim()}
            >
              {primaryLabel}
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={secondaryHref}
              {...secondaryEdit}
              className={`btn-ghost w-full sm:w-auto ${secondaryEdit.className}`.trim()}
            >
              <Phone className="size-5 shrink-0" aria-hidden="true" />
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
            sizes="(max-width: 1024px) 100vw, 44vw"
            className="rounded-2xl bg-navy"
            imgClassName="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
