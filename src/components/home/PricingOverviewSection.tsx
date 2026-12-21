import { BadgePercent, CheckCircle2, QrCode, Server, Truck, Zap } from "lucide-react";
import { resolvePricingOverview } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export interface PricingOverviewSectionProps {
  settings: SiteSettings;
}

const CARD_ICONS = [QrCode, Server, BadgePercent] as const;

const HIGHLIGHTS = [
  { icon: Zap, text: "Tương thích mọi máy rửa xe cao áp 1 pha và 3 pha trên thị trường." },
  { icon: Truck, text: "Giao và lắp đặt hoàn thiện trong 3–5 ngày toàn quốc." },
  { icon: CheckCircle2, text: "Miễn phí chi phí lắp đặt khu vực nội thành TP.HCM và Hà Nội." },
] as const;

export default function PricingOverviewSection({ settings }: PricingOverviewSectionProps) {
  const cards = resolvePricingOverview(settings);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-bold uppercase leading-snug tracking-[0.06em] text-navy">
            Chi phí minh bạch
          </p>
          <h2 className="mt-4 font-display text-2xl font-extrabold uppercase leading-[1.35] tracking-normal text-navy md:text-4xl md:leading-[1.3]">
            BIẾT TRƯỚC MỌI KHOẢN CHI PHÍ
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            Không phí ẩn, không giữ tiền doanh thu. Tiền khách quét QR về trực tiếp tài khoản ngân hàng chủ điểm rửa xe.
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3">
          {cards.map((item, idx) => {
            const Icon = CARD_ICONS[idx % CARD_ICONS.length];
            const isFeatured = idx === 0;
            return (
              <li
                key={item.label}
                className={`flex flex-col rounded-2xl border p-6 shadow-sm transition-shadow duration-200 hover:shadow-md md:p-7 ${
                  isFeatured ? "border-accent/50 bg-accent-soft/35" : "border-line bg-surface-alt"
                }`}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                  <Icon className="size-6 text-accent" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-base font-bold uppercase leading-snug tracking-[0.02em] text-navy">
                  {item.label}
                </h3>
                <p className="mt-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="font-display text-2xl font-extrabold leading-tight text-navy md:text-3xl">
                    {item.value}
                  </span>
                  {item.unit ? <span className="text-sm font-medium text-muted">{item.unit}</span> : null}
                </p>
                {item.note ? <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{item.note}</p> : null}
              </li>
            );
          })}
        </ul>

        <ul className="mt-8 grid gap-4 rounded-2xl border border-line bg-surface-alt p-5 md:grid-cols-3 md:p-6">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
              <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
