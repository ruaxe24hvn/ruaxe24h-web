import { ArrowRight, TrendingUp } from "lucide-react";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getHomeCashlessChartDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface CashlessChartSectionProps {
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function CashlessChartSection({
  overrides,
  onSelectField,
  activeField,
}: CashlessChartSectionProps = {}) {
  const data = mergeSectionData(getHomeCashlessChartDefaultData(), overrides);
  const ctaHref = sanitizeStudioHref(data.ctaHref, "#tu-van");
  const colsCount = Math.max(2, Math.min(10, data.chartBars.length));

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const chartEdit = studioEditAttr(onSelectField, "chart", activeField);
  const ctaEdit = studioEditAttr(onSelectField, "cta", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div {...headerEdit} className={`max-w-2xl ${headerEdit.className}`.trim()}>
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <TrendingUp className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {data.description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 lg:grid-cols-[1.85fr_1fr] lg:items-stretch">
          <div className="flex flex-col justify-between rounded-3xl border border-accent/20 bg-accent-soft/60 p-5 sm:p-6 md:p-8">
            <div {...chartEdit} className={`flex flex-wrap items-center justify-between gap-2 ${chartEdit.className}`.trim()}>
              <h3 className="font-display text-base font-extrabold uppercase leading-snug text-navy md:text-lg">
                {data.chartTitle}
              </h3>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy">
                {data.chartUnit}
              </span>
            </div>

            <div
              style={{ gridTemplateColumns: `repeat(${colsCount}, minmax(0, 1fr))` }}
              className="mt-8 grid h-64 items-end gap-2 border-b border-navy/15 pb-3 sm:gap-5"
            >
              {data.chartBars.map((bar, idx) => {
                const heightPct = Math.max(4, Math.min(100, Number(bar.index) || 10));
                const barEdit = studioEditAttr(onSelectField, `chart_bars:${idx}`, activeField);
                return (
                  <div
                    key={`${idx}-${bar.year}`}
                    {...barEdit}
                    className={`flex h-full min-w-0 flex-col items-center justify-end gap-2 ${barEdit.className}`.trim()}
                  >
                    <span className="text-[11px] font-bold text-navy sm:text-xs">{bar.label}</span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-16 rounded-t-xl transition-colors duration-200 ${
                        bar.highlight ? "bg-navy" : "bg-accent"
                      }`}
                      aria-label={`Năm ${bar.year}: mức ${bar.label}`}
                    />
                  </div>
                );
              })}
            </div>

            <div
              style={{ gridTemplateColumns: `repeat(${colsCount}, minmax(0, 1fr))` }}
              className="mt-3 grid gap-2 text-center sm:gap-5"
            >
              {data.chartBars.map((bar, idx) => (
                <span
                  key={`${idx}-${bar.year}`}
                  className={`text-[11px] font-bold sm:text-sm ${bar.highlight ? "text-navy" : "text-muted"}`}
                >
                  {bar.year}
                </span>
              ))}
            </div>

            <p {...chartEdit} className={`mt-6 text-xs leading-relaxed text-muted ${chartEdit.className}`.trim()}>
              {data.chartNote}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {data.metrics.map((card, idx) => {
              const metricEdit = studioEditAttr(onSelectField, `metrics:${idx}`, activeField);
              return (
                <div
                  key={`${idx}-${card.value}`}
                  {...metricEdit}
                  className={`rounded-2xl border border-line bg-surface-alt p-5 ${metricEdit.className}`.trim()}
                >
                  <p className="text-2xl font-extrabold text-navy md:text-3xl">{card.value}</p>
                  <p className="mt-1 text-sm font-bold text-navy">{card.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{card.desc}</p>
                </div>
              );
            })}

            <div {...ctaEdit} className={`mt-auto rounded-2xl bg-navy p-5 text-white ${ctaEdit.className}`.trim()}>
              <p className="text-sm font-semibold leading-relaxed text-slate-200">
                {data.ctaDescription}
              </p>
              <a
                href={ctaHref}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-cta transition-colors duration-200 hover:text-white"
              >
                {data.ctaLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
