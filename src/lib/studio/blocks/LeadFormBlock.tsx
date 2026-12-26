import { Clock, Headset, Mail, Phone, ShieldCheck } from "lucide-react";
import LeadForm from "@/components/shared/LeadForm";
import { NAP } from "@/lib/default-data";
import type { StudioBlockByType } from "@/lib/studio/schema";

interface LeadFormBlockProps {
  block: StudioBlockByType<"lead_form">;
  pageSlug?: string;
}

export default function LeadFormBlock({ block, pageSlug = "/" }: LeadFormBlockProps) {
  const { props } = block;
  const isSoft = props.theme === "soft";

  return (
    <div className={`@container ${isSoft ? "bg-white" : "bg-surface-alt"}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div
          className={`overflow-hidden rounded-3xl p-5 shadow-lg @md:p-8 @3xl:p-12 ${
            isSoft
              ? "border border-line bg-surface-alt text-navy"
              : "bg-navy text-white"
          }`}
        >
          <div className="grid gap-8 @3xl:grid-cols-[0.95fr_1.05fr] @3xl:items-start @3xl:gap-10">
            <div className="space-y-5">
              {props.eyebrow ? (
                <p
                  className={`eyebrow-pill ${
                    isSoft ? "bg-accent-soft text-navy" : "bg-navy-light text-accent"
                  }`}
                >
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  {props.eyebrow}
                </p>
              ) : null}

              <h2 className="heading-section">{props.title}</h2>

              {props.description ? (
                <p
                  className={`text-base leading-[1.7] ${
                    isSoft ? "text-muted" : "text-slate-200"
                  }`}
                >
                  {props.description}
                </p>
              ) : null}

              {props.showContactInfo ? (
                <div
                  className={`rounded-2xl border p-5 ${
                    isSoft
                      ? "border-line bg-white"
                      : "border-white/10 bg-navy-light/70"
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Hotline & Zalo tư vấn trực tiếp
                  </p>
                  <a
                    href={NAP.phoneHref}
                    className={`mt-2 inline-flex min-h-11 items-center gap-2.5 text-2xl font-extrabold transition-colors duration-200 @md:text-3xl ${
                      isSoft
                        ? "text-navy hover:text-cta-hover"
                        : "text-cta hover:text-white"
                    }`}
                  >
                    <Phone className="size-6 shrink-0" aria-hidden="true" />
                    {NAP.phoneDisplay}
                  </a>
                  <ul
                    className={`mt-4 space-y-2 border-t pt-4 text-sm ${
                      isSoft
                        ? "border-line text-muted"
                        : "border-white/10 text-slate-200"
                    }`}
                  >
                    <li className="flex items-center gap-2.5">
                      <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                      <a href={NAP.emailHref} className="hover:text-cta">
                        {NAP.email}
                      </a>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Clock className="size-4 shrink-0 text-accent" aria-hidden="true" />
                      {NAP.officeHours}
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Headset className="size-4 shrink-0 text-accent" aria-hidden="true" />
                      {NAP.supportHours}
                    </li>
                  </ul>
                </div>
              ) : null}
            </div>

            <div
              className={`rounded-2xl bg-white p-6 text-ink shadow-md @md:p-8 ${
                isSoft ? "border border-line" : ""
              }`}
            >
              <LeadForm
                leadType={props.leadType}
                sourcePage={pageSlug}
                prefillNote={props.prefillNote}
                submitLabel={props.submitLabel.trim() || undefined}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
