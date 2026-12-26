import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, Phone } from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getReviewsGoogleMapsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface ReviewsGoogleMapsCtaProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ReviewsGoogleMapsCta({
  settings,
  overrides,
  onSelectField,
  activeField,
}: ReviewsGoogleMapsCtaProps) {
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const data = mergeSectionData(getReviewsGoogleMapsDefaultData(settings), overrides);
  const mapsButtonHref = sanitizeStudioHref(data.mapsButtonHref, settings.maps_url);
  const consultButtonHref = sanitizeStudioHref(data.consultButtonHref, "/lien-he");

  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const ctaAttr = studioEditAttr(onSelectField, "cta", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="rounded-3xl bg-navy p-8 text-white shadow-lg md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div
              className={`space-y-4 ${headerAttr.className}`}
              onClick={headerAttr.onClick}
              title={headerAttr.title}
              data-studio-field={headerAttr["data-studio-field"]}
            >
              <p className="eyebrow-pill bg-navy-light text-accent">
                <MapPin className="size-4" aria-hidden="true" />
                {data.eyebrow}
              </p>
              <h2 className="heading-section">{data.title}</h2>
              <p className="text-base leading-relaxed text-slate-200">{data.description}</p>
            </div>

            <div
              className={`flex flex-col gap-3 ${ctaAttr.className}`}
              onClick={ctaAttr.onClick}
              title={ctaAttr.title}
              data-studio-field={ctaAttr["data-studio-field"]}
            >
              <a
                href={mapsButtonHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cta w-full"
              >
                {data.mapsButtonLabel}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              <Link href={consultButtonHref} className="btn-ghost w-full">
                {data.consultButtonLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href={phoneHref}
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-cta hover:text-white"
              >
                <Phone className="size-4" aria-hidden="true" />
                {data.hotlineLabelPrefix} {settings.phone_display}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
