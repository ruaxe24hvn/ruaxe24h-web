import { ExternalLink, Landmark, MapPin } from "lucide-react";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getContactOfficeMapDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface ContactOfficeMapProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ContactOfficeMap({
  settings,
  overrides,
  onSelectField,
  activeField,
}: ContactOfficeMapProps) {
  const mapQuery = encodeURIComponent(`${settings.legal_name}, ${settings.address}`);
  const embedSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
  const data = mergeSectionData(getContactOfficeMapDefaultData(settings), overrides);
  const directionsHref = sanitizeStudioHref(data.directionsHref, settings.maps_url);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div className="space-y-5">
            <div
              className={`space-y-5 ${headerAttr.className}`}
              onClick={headerAttr.onClick}
              title={headerAttr.title}
              data-studio-field={headerAttr["data-studio-field"]}
            >
              <p className="eyebrow-pill bg-accent-soft text-navy">
                <MapPin className="size-4 text-accent" aria-hidden="true" />
                {data.eyebrow}
              </p>
              <h2 className="heading-section text-navy">{data.title}</h2>
            </div>
            <dl className="space-y-3 rounded-2xl border border-line bg-surface-alt p-5 text-sm">
              <div className="flex items-start gap-3">
                <Landmark className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">{settings.legal_name}</dt>
                  <dd className="text-muted">{data.taxIdPrefix} {settings.tax_id}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">{data.addressLabel}</dt>
                  <dd className="text-muted">{settings.address}</dd>
                </div>
              </div>
            </dl>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn-cta w-fit ${headerAttr.className}`}
              onClick={headerAttr.onClick}
              title={headerAttr.title}
              data-studio-field={headerAttr["data-studio-field"]}
            >
              {data.directionsLabel}
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl border border-line bg-surface-alt shadow-sm">
            <iframe
              title={`Bản đồ văn phòng ${settings.legal_name}`}
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full border-0 md:h-[380px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
