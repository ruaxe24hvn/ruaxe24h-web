import { BadgePercent, CheckCircle2, QrCode, Server, Truck, Zap } from "lucide-react";
import { resolvePricingOverview } from "@/lib/page-helpers";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface PricingOverviewSectionProps {
  settings: SiteSettings;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const CARD_ICONS = [QrCode, Server, BadgePercent] as const;

const HIGHLIGHTS = [
  { icon: Zap, text: "Tương thích mọi máy rửa xe cao áp 1 pha và 3 pha trên thị trường." },
  { icon: Truck, text: "Giao và lắp đặt hoàn thiện trong 3–5 ngày toàn quốc." },
  { icon: CheckCircle2, text: "Miễn phí chi phí lắp đặt khu vực nội thành TP.HCM và Hà Nội." },
] as const;

export default function PricingOverviewSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PricingOverviewSectionProps) {
  const baseCards = resolvePricingOverview(settings);
  const cards = baseCards.map((item, idx) => {
    const n = idx + 1;
    return {
      label: pickOverride(overrides, `card${n}Label`, item.label),
      value: pickOverride(overrides, `card${n}Value`, item.value),
      unit: pickOverride(overrides, `card${n}Unit`, item.unit),
      note: pickOverride(overrides, `card${n}Note`, item.note),
    };
  });

  const eyebrow = pickOverride(overrides, "eyebrow", "Chi phí minh bạch");
  const title = pickOverride(overrides, "title", "BIẾT TRƯỚC MỌI KHOẢN CHI PHÍ");
  const description = pickOverride(
    overrides,
    "description",
    "Không phí ẩn, không giữ tiền doanh thu. Tiền khách quét QR về trực tiếp tài khoản ngân hàng chủ điểm rửa xe.",
  );
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {description}
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3">
          {cards.map((item, idx) => {
            const Icon = CARD_ICONS[idx % CARD_ICONS.length];
            const isFeatured = idx === 0;
            const cardEdit = studioEditAttr(onSelectField, `card${idx + 1}`, activeField);
            return (
              <li
                key={`${idx}-${item.label}`}
                {...cardEdit}
                className={`flex flex-col rounded-2xl border p-6 shadow-sm transition-shadow duration-200 hover:shadow-md md:p-7 ${
                  isFeatured ? "border-accent/50 bg-accent-soft/35" : "border-line bg-surface-alt"
                } ${cardEdit.className}`.trim()}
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
