import { CheckCircle2, CreditCard, Sparkles } from "lucide-react";
import { getProductPaymentTermsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface PaymentTermsSectionProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function PaymentTermsSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PaymentTermsSectionProps) {
  const data = mergeSectionData(getProductPaymentTermsDefaultData(settings), overrides);

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const plan1Edit = studioEditAttr(onSelectField, "plan1", activeField);
  const plan2Edit = studioEditAttr(onSelectField, "plan2", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <CreditCard className="size-4 text-accent" aria-hidden="true" />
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
          <article
            {...plan1Edit}
            className={`rounded-3xl border border-line bg-white p-6 shadow-sm md:p-8 ${plan1Edit.className}`.trim()}
          >
            <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              {data.plan1Badge}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">{data.plan1Title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted md:text-base">
              {data.plan1Bullets.map((line, idx) => (
                <li key={`${idx}-${line}`} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </article>

          <article
            {...plan2Edit}
            className={`rounded-3xl border border-accent/50 bg-white p-6 shadow-sm md:p-8 ${plan2Edit.className}`.trim()}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cta px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {data.plan2Badge}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">{data.plan2Title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink md:text-base">{data.plan2PromoText}</p>
            {data.plan2Bullets.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                {data.plan2Bullets.map((line, idx) => (
                  <li key={`${idx}-${line}`} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-3 text-xs font-medium text-muted">
              {data.plan2Footnote}
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
