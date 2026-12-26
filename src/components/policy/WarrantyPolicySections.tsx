import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import {
  getWarrantyPolicyFooterDefaultData,
  getWarrantyPolicyHeaderDefaultData,
  resolveWarrantyPolicyTermsData,
} from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

interface PolicySectionProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export function WarrantyPolicyHeader({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PolicySectionProps) {
  const data = mergeSectionData(getWarrantyPolicyHeaderDefaultData(settings), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white pb-6 pt-12 md:pb-8 md:pt-16">
      <div className="container-site max-w-4xl">
        <nav aria-label="Đường dẫn" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-navy">{data.breadcrumbHome}</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="font-semibold text-navy">{data.breadcrumbCurrent}</span>
        </nav>

        <header
          className={`rounded-3xl bg-navy p-8 text-white md:p-10 ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-navy-light text-accent">
            <ShieldCheck className="size-4" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h1 className="heading-section mt-4">{data.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 md:text-base">{data.description}</p>
        </header>
      </div>
    </div>
  );
}

export function WarrantyPolicyTerms({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PolicySectionProps) {
  const data = resolveWarrantyPolicyTermsData(settings, overrides);

  return (
    <div className="bg-white py-4">
      <div className="container-site max-w-4xl">
        <div className="space-y-8">
          {data.clauses.map((sec, idx) => {
            const clauseAttr = studioEditAttr(onSelectField, `clauses:${idx}`, activeField);
            return (
              <section
                key={`${idx}-${sec.title}`}
                className={`rounded-2xl border border-line bg-surface-alt p-6 ${clauseAttr.className}`}
                onClick={clauseAttr.onClick}
                title={clauseAttr.title}
                data-studio-field={clauseAttr["data-studio-field"]}
              >
                <h2 className="text-lg font-extrabold text-navy md:text-xl">{sec.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink md:text-base">{sec.body}</p>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function WarrantyPolicyFooter({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PolicySectionProps) {
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const data = mergeSectionData(getWarrantyPolicyFooterDefaultData(), overrides);
  const supportNote = typeof overrides?.supportNote === "string" ? overrides.supportNote.trim() : "";
  const footerAttr = studioEditAttr(onSelectField, "footer", activeField);

  return (
    <div className="bg-white pb-12 pt-6 md:pb-16 md:pt-8">
      <div className="container-site max-w-4xl">
        <footer
          className={`rounded-2xl border border-line bg-white p-6 text-sm text-muted ${footerAttr.className}`}
          onClick={footerAttr.onClick}
          title={footerAttr.title}
          data-studio-field={footerAttr["data-studio-field"]}
        >
          <p className="font-extrabold text-navy">{data.footerTitle}</p>
          <p className="mt-1">{settings.legal_name} · MST: {settings.tax_id}</p>
          <p className="mt-1">Địa chỉ: {settings.address}</p>
          <p className="mt-1">
            {data.hotlineLabel}{" "}
            <a href={phoneHref} className="font-bold text-navy underline">
              {settings.phone_display}
            </a>{" "}
            · Email:{" "}
            <a href={`mailto:${settings.email}`} className="font-bold text-navy underline">
              {settings.email}
            </a>
          </p>
          {supportNote ? <p className="mt-2 text-xs leading-relaxed text-muted">{supportNote}</p> : null}
        </footer>
      </div>
    </div>
  );
}
