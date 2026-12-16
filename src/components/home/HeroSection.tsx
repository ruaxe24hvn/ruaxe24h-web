import { ArrowRight, Banknote, Phone, QrCode, Radio } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { BRAND } from "@/lib/default-data";
import { normalizePhoneHref, resolveHeroStats } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export interface HeroSectionProps {
  settings: SiteSettings;
}

const FEATURE_PILLS = [
  { icon: QrCode, label: "Quét QR mọi ngân hàng" },
  { icon: Banknote, label: "Tiền về thẳng tài khoản" },
  { icon: Radio, label: "Giám sát từ xa 24/7" },
] as const;

export default function HeroSection({ settings }: HeroSectionProps) {
  const stats = resolveHeroStats(settings);
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const heroPublicId = settings.hero_image_public_id?.trim() || BRAND.logo;
  const isFallbackLogo = heroPublicId === BRAND.logo;

  return (
    <div className="bg-navy text-white">
      <div className="container-site grid gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <QrCode className="size-4" aria-hidden="true" />
            {settings.hero_badge || "EZ WASH × BLINKPAY"}
          </p>

          <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
            <span className="block text-white">HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ</span>
            <span className="mt-1.5 block text-cta">VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
            {settings.hero_subtitle ||
              "Khách tự quét mã QR, máy tự vận hành. Doanh thu về trực tiếp tài khoản chủ điểm rửa xe, quản lý mọi nơi trên điện thoại."}
          </p>

          <ul className="flex flex-wrap gap-2.5">
            {FEATURE_PILLS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-light/80 px-3.5 py-1.5 text-sm font-medium text-slate-100"
              >
                <Icon className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>

          <div className="border-t border-white/15 pt-5">
            <dl className="grid grid-cols-3 gap-3 sm:gap-4">
              {stats.slice(0, 3).map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-xs font-medium text-slate-300 md:text-sm">{item.label}</dt>
                  <dd className="mt-0.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl md:text-3xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <a href="#tinh-chi-phi" className="btn-cta">
              Tính chi phí cho điểm rửa xe của tôi
              <ArrowRight className="size-5" aria-hidden="true" />
            </a>
            <a href={phoneHref} className="btn-ghost">
              <Phone className="size-5" aria-hidden="true" />
              Gọi {settings.phone_display}
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl">
          <SmartImage
            publicId={heroPublicId}
            alt="Hệ thống thanh toán QR cho điểm rửa xe tự phục vụ Rửa xe 24h by EZ Wash"
            priority
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="rounded-2xl bg-navy"
            imgClassName={isFallbackLogo ? "object-contain p-8" : "object-cover"}
          />
        </div>
      </div>
    </div>
  );
}
