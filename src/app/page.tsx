import Link from "next/link";
import { BadgePercent, Banknote, CheckCircle2, Phone, QrCode, ShieldCheck, Truck, Wrench } from "lucide-react";
import SectionGate from "@/components/layout/SectionGate";
import { HERO_STATS, POLICIES } from "@/lib/default-data";
import { getPageSectionsMap, getPricingConfig, getSiteSettings } from "@/lib/queries";

const PRICING_ICONS = [QrCode, Wrench, BadgePercent] as const;

const HERO_POINTS = [
  { icon: Banknote, text: POLICIES.cashflow },
  { icon: Truck, text: POLICIES.delivery },
  { icon: ShieldCheck, text: POLICIES.warranty },
] as const;

export default async function HomePage() {
  const [settings, sections, { packages }] = await Promise.all([
    getSiteSettings(),
    getPageSectionsMap("home"),
    getPricingConfig(),
  ]);

  const hero = sections.home_hero;
  const stats = sections.home_stats;
  const pricing = sections.home_pricing;

  const phoneHref = `tel:${settings.phone_display.replace(/\D/g, "")}`;
  const heroStats = settings.hero_stats?.length ? settings.hero_stats : HERO_STATS;

  return (
    <>
      <SectionGate
        id="hero"
        showDesktop={hero?.show_desktop}
        showMobile={hero?.show_mobile}
        className="bg-navy text-white"
      >
        <div className="container-site grid gap-10 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-navy-light px-3 py-1 text-sm font-semibold text-accent">
              <QrCode className="size-4" aria-hidden />
              {settings.hero_badge || "Thanh toán QR với thiết bị BlinkPay"}
            </p>
            <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">
              {settings.hero_title ? (
                settings.hero_title
              ) : (
                <>
                  Trọn bộ hệ thống <span className="text-cta">rửa xe tự phục vụ</span> vận hành 24/7
                </>
              )}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
              {settings.hero_subtitle ||
                "Khách tự quét QR, tự rửa xe. Chủ điểm nhận tiền ngay vào tài khoản ngân hàng, không cần nhân viên thu ngân."}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/lien-he" className="btn-cta">
                Nhận tư vấn miễn phí
              </Link>
              <a href={phoneHref} className="btn-ghost">
                <Phone className="size-5" aria-hidden />
                Gọi {settings.phone_display}
              </a>
            </div>
          </div>
          <ul className="space-y-3 rounded-2xl bg-navy-light p-5 md:p-6">
            {HERO_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 text-sm leading-relaxed text-slate-100 md:text-base">
                <Icon className="mt-0.5 size-5 shrink-0 text-cta" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </SectionGate>

      <SectionGate
        id="chi-so"
        showDesktop={stats?.show_desktop}
        showMobile={stats?.show_mobile}
        className="bg-surface-alt"
      >
        <div className="container-site py-10 md:py-14">
          <h2 className="sr-only">Chỉ số vận hành</h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {heroStats.map((s) => (
              <li
                key={s.label}
                className="rounded-2xl border border-line bg-white p-6 text-center shadow-sm"
              >
                <p className="text-3xl font-extrabold text-navy md:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-muted md:text-base">{s.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </SectionGate>

      <SectionGate
        id="chi-phi"
        showDesktop={pricing?.show_desktop}
        showMobile={pricing?.show_mobile}
        className="bg-white"
      >
        <div className="container-site py-14 md:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-navy-light">Chi phí minh bạch</p>
            <h2 className="mt-2 text-2xl font-bold text-navy md:text-4xl">Biết trước mọi khoản phí</h2>
            <p className="mt-3 text-muted">Không phí ẩn. {POLICIES.payment}</p>
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {packages.map((p, i) => {
              const Icon = PRICING_ICONS[i % PRICING_ICONS.length];
              return (
                <li
                  key={p.id}
                  className="flex flex-col rounded-2xl border border-line bg-surface-alt p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-accent-soft text-navy">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-navy">{p.name}</h3>
                  <p className="mt-2 text-muted">
                    {p.prefix ? <span className="mr-1 text-sm">{p.prefix}</span> : null}
                    <span className="text-3xl font-extrabold text-navy">{p.price_label}</span>
                    <span className="ml-1 text-sm">{p.unit}</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-muted">
            <CheckCircle2 className="size-5 shrink-0 text-navy" aria-hidden />
            {POLICIES.cashflow}
          </p>
        </div>
      </SectionGate>
    </>
  );
}
