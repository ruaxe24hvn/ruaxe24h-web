import { Briefcase, Handshake, Headset, Mail, Phone, Wrench } from "lucide-react";
import type { ResolvedDepartment } from "@/lib/contact-helpers";
import { getContactDepartmentsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

const ICONS = [Briefcase, Wrench, Headset, Handshake] as const;

export interface ContactDepartmentsProps {
  departments: readonly ResolvedDepartment[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ContactDepartments({
  departments,
  overrides,
  onSelectField,
  activeField,
}: ContactDepartmentsProps) {
  const data = mergeSectionData(getContactDepartmentsDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div
          className={`max-w-2xl ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Briefcase className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {departments.map((dept, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <li
                key={dept.name}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface-alt p-6 shadow-sm"
              >
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-navy">{dept.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{dept.description}</p>
                </div>

                <div className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm font-semibold text-navy">
                  <a href={dept.phoneHref} className="flex min-h-11 items-center gap-2 hover:text-cta-hover">
                    <Phone className="size-4 text-accent" aria-hidden="true" />
                    {dept.phoneDisplay}
                  </a>
                  <a href={`mailto:${dept.email}`} className="flex min-h-11 items-center gap-2 break-all hover:text-cta-hover">
                    <Mail className="size-4 text-accent" aria-hidden="true" />
                    {dept.email}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
