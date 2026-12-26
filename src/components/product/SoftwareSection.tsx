import { CheckCircle2, LayoutDashboard, Smartphone, UserCheck } from "lucide-react";
import { getProductSoftwareDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface SoftwareSectionProps {
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const SIDE_ICON_MAP = {
  smartphone: Smartphone,
  dashboard: LayoutDashboard,
} as const;
const SIDE_ICONS = [Smartphone, LayoutDashboard] as const;

export default function SoftwareSection({
  overrides,
  onSelectField,
  activeField,
}: SoftwareSectionProps = {}) {
  const data = mergeSectionData(getProductSoftwareDefaultData(), overrides);
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <UserCheck className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {data.description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {data.sides.map((side, idx) => {
            const Icon =
              SIDE_ICON_MAP[side.icon as keyof typeof SIDE_ICON_MAP] ??
              SIDE_ICONS[idx % SIDE_ICONS.length];
            const accentBg = idx % 2 === 1 ? "bg-navy text-white" : "bg-accent-soft text-navy";
            const sideEdit = studioEditAttr(onSelectField, `sides:${idx}`, activeField);
            const points = Array.isArray(side.points) ? side.points : [];
            return (
              <article
                key={`${idx}-${side.title}`}
                {...sideEdit}
                className={`flex flex-col rounded-3xl border border-line bg-white p-6 shadow-sm md:p-8 ${sideEdit.className}`.trim()}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${accentBg}`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">{side.badge}</p>
                    <h3 className="text-xl font-extrabold text-navy md:text-2xl">{side.title}</h3>
                  </div>
                </div>

                <ul className="mt-6 space-y-3.5">
                  {points.map((point, pIdx) => (
                    <li key={`${pIdx}-${point}`} className="flex items-start gap-3 text-sm leading-relaxed text-ink md:text-base">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
