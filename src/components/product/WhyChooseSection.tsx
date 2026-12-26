import { Banknote, Building2, Headset, Landmark, MonitorSmartphone, QrCode } from "lucide-react";
import { getProductWhyChooseDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface WhyChooseSectionProps {
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const REASON_ICON_MAP = {
  qr: QrCode,
  banknote: Banknote,
  monitor: MonitorSmartphone,
  building: Building2,
  landmark: Landmark,
  headset: Headset,
} as const;
const REASON_ICONS = [QrCode, Banknote, MonitorSmartphone, Building2, Landmark, Headset] as const;

export default function WhyChooseSection({
  overrides,
  onSelectField,
  activeField,
}: WhyChooseSectionProps = {}) {
  const data = mergeSectionData(getProductWhyChooseDefaultData(), overrides);
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-navy py-14 text-white md:py-20">
      <div className="container-site">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div
            {...headerEdit}
            className={`space-y-4 lg:sticky lg:top-28 ${headerEdit.className}`.trim()}
          >
            <p className="eyebrow-pill bg-navy-light text-accent">
              {data.eyebrow}
            </p>
            <h2 className="heading-section">
              {data.title}
            </h2>
            <p className="text-base leading-relaxed text-slate-200">
              {data.description}
            </p>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2">
            {data.reasons.map((reason, idx) => {
              const Icon =
                REASON_ICON_MAP[reason.icon as keyof typeof REASON_ICON_MAP] ??
                REASON_ICONS[idx % REASON_ICONS.length];
              const reasonEdit = studioEditAttr(onSelectField, `reasons:${idx}`, activeField);
              return (
                <li
                  key={`${idx}-${reason.num}`}
                  {...reasonEdit}
                  className={`flex flex-col rounded-2xl border border-white/10 bg-navy-light/70 p-6 transition-colors duration-200 hover:border-accent/40 ${reasonEdit.className}`.trim()}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-sm font-extrabold text-cta">{reason.num}</span>
                    <span className="flex size-10 items-center justify-center rounded-xl bg-navy text-accent">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-white md:text-lg">{reason.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{reason.desc}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
