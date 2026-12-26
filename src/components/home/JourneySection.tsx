import {
  ArrowRight,
  Cpu,
  Headset,
  Landmark,
  MonitorSmartphone,
  Phone,
  QrCode,
  Wrench,
} from "lucide-react";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getHomeJourneyDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface JourneySectionProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const STEP_ICON_MAP = {
  cpu: Cpu,
  wrench: Wrench,
  qr: QrCode,
  monitor: MonitorSmartphone,
  landmark: Landmark,
  headset: Headset,
} as const;
const STEP_ICONS = [Cpu, Wrench, QrCode, MonitorSmartphone, Landmark, Headset] as const;

export default function JourneySection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: JourneySectionProps) {
  const data = mergeSectionData(getHomeJourneyDefaultData(settings), overrides);
  const cta1Href = sanitizeStudioHref(data.ctaCard1Href, "#tu-van");
  const cta2Href = sanitizeStudioHref(data.ctaCard2Href, "#tu-van");

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const cta1Edit = studioEditAttr(onSelectField, "cta_card_1", activeField);
  const cta2Edit = studioEditAttr(onSelectField, "cta_card_2", activeField);

  return (
    <div className="bg-navy py-14 text-white md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-navy-light text-accent">
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-slate-200">
            {data.description}
          </p>
        </div>

        <ol className="mt-10 grid gap-5 md:mt-12 md:grid-cols-2 lg:grid-cols-3">
          {data.steps.map((step, idx) => {
            const Icon =
              STEP_ICON_MAP[step.icon as keyof typeof STEP_ICON_MAP] ??
              STEP_ICONS[idx % STEP_ICONS.length];
            const stepEdit = studioEditAttr(onSelectField, `steps:${idx}`, activeField);
            return (
              <li
                key={`${idx}-${step.num}`}
                {...stepEdit}
                className={`flex flex-col rounded-2xl border border-white/10 bg-navy-light/70 p-6 transition-colors duration-200 hover:border-accent/40 ${stepEdit.className}`.trim()}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-bold tracking-widest text-accent">{step.num}</span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-cta">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold leading-snug text-white">{step.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-200">{step.desc}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div
            {...cta1Edit}
            className={`flex flex-col justify-between rounded-3xl bg-cta p-6 text-navy shadow-md md:p-8 ${cta1Edit.className}`.trim()}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-navy/80">{data.ctaCard1Eyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-snug tracking-[-0.01em]">
                {data.ctaCard1Title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-navy/90 md:text-base">
                {data.ctaCard1Description}
              </p>
            </div>
            <a
              href={cta1Href}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-navy-light sm:w-fit"
            >
              {data.ctaCard1Label}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div
            {...cta2Edit}
            className={`flex flex-col justify-between rounded-3xl bg-white p-6 text-navy shadow-md md:p-8 ${cta2Edit.className}`.trim()}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-muted">{data.ctaCard2Eyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-snug tracking-[-0.01em]">
                {data.ctaCard2Title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted md:text-base">
                {data.ctaCard2Description}
              </p>
            </div>
            <a href={cta2Href} className="btn-cta mt-6 w-full sm:w-fit">
              <Phone className="size-5 shrink-0" aria-hidden="true" />
              {data.ctaCard2Label}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
