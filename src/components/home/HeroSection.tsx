import { ArrowRight, Banknote, Phone, QrCode, Radio } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { normalizePhoneHref, resolveHeroStats } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export interface HeroSectionProps {
  settings: SiteSettings;
}

const DEFAULT_HERO_IMAGE = "/images/hero-he-thong-rua-xe.jpg";

const FEATURE_PILLS = [
  { icon: QrCode, label: "Quét QR mọi ngân hàng" },
  { icon: Banknote, label: "Tiền về thẳng tài khoản" },
  { icon: Radio, label: "Giám sát từ xa 24/7" },
] as const;

export default function HeroSection({ settings }: HeroSectionProps) {
  const stats = resolveHeroStats(settings);
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const heroPublicId = settings.hero_image_public_id?.trim() || DEFAULT_HERO_IMAGE;

  return (
    <div className="bg-gradient-to-b from-[#061b30] via-navy to-navy text-white">
      <div className="container-site grid gap-10 pb-14 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-navy-light/90 px-3.5 py-1.5 text-xs font-bold uppercase leading-snug tracking-[0.06em] text-accent">
            <QrCode className="size-4 shrink-0" aria-hidden="true" />
            {settings.hero_badge || "EZ WASH × BLINKPAY"}
          </p>

          <h1 className="font-display text-[1.75rem] font-extrabold uppercase leading-[1.34] tracking-normal sm:text-4xl sm:leading-[1.3] lg:text-[2.65rem] lg:leading-[1.28]">
            <span className="block text-white">HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ</span>
            <span className="mt-3 block text-cta">VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA</span>
          </h1>

          <p className="max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg">
            {settings.hero_subtitle ||
              "Khách tự quét mã QR, máy tự vận hành. Doanh thu về trực tiếp tài khoản chủ điểm rửa xe, quản lý mọi nơi trên điện thoại."}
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
            <a href="#tinh-chi-phi" className="btn-cta w-full sm:w-auto">
              Tính chi phí cho điểm rửa xe của tôi
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </a>
            <a href={phoneHref} className="btn-ghost w-full sm:w-auto">
              <Phone className="size-5 shrink-0" aria-hidden="true" />
              Gọi {settings.phone_display}
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl">
          <SmartImage
            publicId={heroPublicId}
            alt="Mô phỏng khoang rửa xe tự phục vụ tích hợp bộ điều khiển thanh toán QR Rửa xe 24h by EZ Wash"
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
