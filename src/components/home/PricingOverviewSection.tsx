import { BadgePercent, CheckCircle2, QrCode, Server, Truck, Zap } from "lucide-react";
import { resolveHomePricingData } from "@/lib/studio/system-defaults";
import {
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface PricingOverviewSectionProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const CARD_ICON_MAP = {
  qr: QrCode,
  server: Server,
  percent: BadgePercent,
} as const;
const CARD_ICONS = [QrCode, Server, BadgePercent] as const;

const HIGHLIGHT_ICON_MAP = {
  zap: Zap,
  truck: Truck,
  check: CheckCircle2,
} as const;
const HIGHLIGHT_ICONS = [Zap, Truck, CheckCircle2] as const;

export default function PricingOverviewSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PricingOverviewSectionProps) {
  const data = resolveHomePricingData(settings, overrides);
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {data.description}
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3">
          {data.cards.map((item, idx) => {
            const Icon =
              CARD_ICON_MAP[item.icon as keyof typeof CARD_ICON_MAP] ??
              CARD_ICONS[idx % CARD_ICONS.length];
            const isFeatured = Boolean(item.featured);
            const cardEdit = studioEditAttr(onSelectField, `cards:${idx}`, activeField);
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
          {data.highlights.map((hl, idx) => {
            const Icon =
              HIGHLIGHT_ICON_MAP[hl.icon as keyof typeof HIGHLIGHT_ICON_MAP] ??
              HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            const hlEdit = studioEditAttr(onSelectField, `highlights:${idx}`, activeField);
            return (
              <li
                key={`${idx}-${hl.text}`}
                {...hlEdit}
                className={`flex items-start gap-3 text-sm leading-relaxed text-ink ${hlEdit.className}`.trim()}
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <span>{hl.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
