import { Clock, Headset, Mail, Phone, ShieldCheck } from "lucide-react";
import LeadForm, { type LeadFormType } from "@/components/shared/LeadForm";
import { normalizePhoneHref } from "@/lib/page-helpers";
import { studioEditAttr } from "@/lib/studio/system-sections";

export interface LeadBannerProps {
  eyebrow: string;
  title: string;
  description: string;
  leadType: LeadFormType;
  sourcePage: string;
  phoneDisplay: string;
  email: string;
  officeHours: string;
  supportHours: string;
  prefillNote?: string;
  prefillProvince?: string;
  payload?: Record<string, unknown> | null;
  departments?: readonly string[];
  submitLabel?: string;
  hotlineCardLabel?: string;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

/** Khung banner Navy bo góc lớn (trái: thông tin + hotline, phải: thẻ trắng chứa LeadForm). */
export default function LeadBanner({
  eyebrow,
  title,
  description,
  leadType,
  sourcePage,
  phoneDisplay,
  email,
  officeHours,
  supportHours,
  prefillNote,
  prefillProvince,
  payload,
  departments,
  submitLabel,
  hotlineCardLabel = "Hotline & Zalo tư vấn trực tiếp",
  onSelectField,
  activeField,
  isStudioPreview = false,
}: LeadBannerProps) {
  const phoneHref = normalizePhoneHref(phoneDisplay);
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const formEdit = studioEditAttr(onSelectField, "form_cta", activeField);

  return (
    <div className="bg-surface-alt pb-24 pt-14 md:pt-20 lg:pb-20">
      <div className="container-site">
        <div className="overflow-hidden rounded-3xl bg-navy p-5 text-white shadow-lg sm:p-6 md:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-10">
            <div className="space-y-5">
              <div {...headerEdit} className={`space-y-5 ${headerEdit.className}`.trim()}>
                <p className="eyebrow-pill bg-navy-light text-accent">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  {eyebrow}
                </p>
                <h2 className="heading-section">
                  {title}
                </h2>
                <p className="text-base leading-[1.7] text-slate-200">{description}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-navy-light/70 p-5">
                <p
                  {...headerEdit}
                  className={`text-xs font-semibold uppercase tracking-wider text-accent ${headerEdit.className}`.trim()}
                >
                  {hotlineCardLabel}
                </p>
                <a
                  href={phoneHref}
                  className="mt-2 inline-flex min-h-11 items-center gap-2.5 text-2xl font-extrabold text-cta transition-colors duration-200 hover:text-white md:text-3xl"
                >
                  <Phone className="size-6 shrink-0" aria-hidden="true" />
                  {phoneDisplay}
                </a>
                <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                    <a href={`mailto:${email}`} className="hover:text-cta">{email}</a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Clock className="size-4 shrink-0 text-accent" aria-hidden="true" />
                    {officeHours}
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Headset className="size-4 shrink-0 text-accent" aria-hidden="true" />
                    {supportHours}
                  </li>
                </ul>
              </div>
            </div>

            <div
              {...formEdit}
              className={`rounded-2xl bg-white p-6 text-ink shadow-md md:p-8 ${formEdit.className}`.trim()}
            >
              <div className={isStudioPreview ? "pointer-events-none" : ""}>
                <LeadForm
                  key={`${prefillNote ?? ""}::${prefillProvince ?? ""}`}
                  leadType={leadType}
                  sourcePage={sourcePage}
                  prefillNote={prefillNote}
                  prefillProvince={prefillProvince}
                  payload={payload}
                  departments={departments}
                  submitLabel={submitLabel}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
