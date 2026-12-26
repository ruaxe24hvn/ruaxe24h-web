import { MessageCircle, Phone, UserCheck } from "lucide-react";
import type { ResolvedRegionalRep } from "@/lib/contact-helpers";
import { getContactRegionalRepsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface ContactRegionalRepsProps {
  reps: readonly ResolvedRegionalRep[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ContactRegionalReps({
  reps,
  overrides,
  onSelectField,
  activeField,
}: ContactRegionalRepsProps) {
  const data = mergeSectionData(getContactRegionalRepsDefaultData(), overrides);

  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const buttonsAttr = studioEditAttr(onSelectField, "buttons", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          className={`max-w-2xl ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <UserCheck className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">{data.description}</p>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {reps.map((rep) => (
            <li
              key={rep.name}
              className="flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-extrabold text-cta">
                    {rep.name.trim().split(/\s+/).pop()?.charAt(0) ?? "E"}
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-navy">{rep.name}</h3>
                    <p className="text-xs font-semibold text-muted">{rep.region}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted">
                  {data.hotlineLabelPrefix} <strong className="text-navy">{rep.phoneDisplay}</strong>
                </p>
              </div>

              <div
                className={`mt-6 grid grid-cols-2 gap-2.5 ${buttonsAttr.className}`}
                onClick={buttonsAttr.onClick}
                title={buttonsAttr.title}
                data-studio-field={buttonsAttr["data-studio-field"]}
              >
                <a href={rep.phoneHref} className="btn-cta w-full px-3 text-sm">
                  <Phone className="size-4" aria-hidden="true" />
                  {data.callButtonLabel}
                </a>
                <a
                  href={rep.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-white px-3 text-sm font-bold text-navy transition-colors duration-200 hover:bg-navy hover:text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {data.zaloButtonLabel}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
