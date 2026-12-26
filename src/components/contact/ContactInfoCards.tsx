import { Clock, Headset, Mail, MapPin, Phone } from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import { getContactInfoCardsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface ContactInfoCardsProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ContactInfoCards({
  settings,
  overrides,
  onSelectField,
  activeField,
}: ContactInfoCardsProps) {
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const data = mergeSectionData(getContactInfoCardsDefaultData(settings), overrides);

  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const cardTitlesAttr = studioEditAttr(onSelectField, "card_titles", activeField);
  const captionsAttr = studioEditAttr(onSelectField, "captions", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site pb-14 pt-12 md:pb-20 md:pt-16">
        <div
          className={`max-w-3xl space-y-5 ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent">
            <Headset className="size-4 shrink-0" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h1 className="heading-hero">{data.title}</h1>
          <p className="text-base leading-[1.7] text-slate-200 md:text-lg">{data.description}</p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Phone className="size-5" aria-hidden="true" />
            </span>
            <p
              className={`mt-4 text-xs font-bold uppercase tracking-wider text-accent ${cardTitlesAttr.className}`}
              onClick={cardTitlesAttr.onClick}
              title={cardTitlesAttr.title}
              data-studio-field={cardTitlesAttr["data-studio-field"]}
            >
              {data.phoneCardTitle}
            </p>
            <a
              href={phoneHref}
              className="mt-1 inline-flex min-h-11 items-center text-lg font-extrabold text-white hover:text-cta"
            >
              {settings.phone_display}
            </a>
            <p
              className={`text-xs text-slate-300 ${captionsAttr.className}`}
              onClick={captionsAttr.onClick}
              title={captionsAttr.title}
              data-studio-field={captionsAttr["data-studio-field"]}
            >
              {data.phoneCaption}
            </p>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <p
              className={`mt-4 text-xs font-bold uppercase tracking-wider text-accent ${cardTitlesAttr.className}`}
              onClick={cardTitlesAttr.onClick}
              title={cardTitlesAttr.title}
              data-studio-field={cardTitlesAttr["data-studio-field"]}
            >
              {data.emailCardTitle}
            </p>
            <a
              href={`mailto:${settings.email}`}
              className="mt-1 inline-flex min-h-11 items-center break-all text-base font-extrabold text-white hover:text-cta"
            >
              {settings.email}
            </a>
            <p
              className={`text-xs text-slate-300 ${captionsAttr.className}`}
              onClick={captionsAttr.onClick}
              title={captionsAttr.title}
              data-studio-field={captionsAttr["data-studio-field"]}
            >
              {data.emailCaption}
            </p>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <MapPin className="size-5" aria-hidden="true" />
            </span>
            <p
              className={`mt-4 text-xs font-bold uppercase tracking-wider text-accent ${cardTitlesAttr.className}`}
              onClick={cardTitlesAttr.onClick}
              title={cardTitlesAttr.title}
              data-studio-field={cardTitlesAttr["data-studio-field"]}
            >
              {data.addressCardTitle}
            </p>
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm font-bold leading-relaxed text-white hover:text-cta"
            >
              {settings.address}
            </a>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Clock className="size-5" aria-hidden="true" />
            </span>
            <p
              className={`mt-4 text-xs font-bold uppercase tracking-wider text-accent ${cardTitlesAttr.className}`}
              onClick={cardTitlesAttr.onClick}
              title={cardTitlesAttr.title}
              data-studio-field={cardTitlesAttr["data-studio-field"]}
            >
              {data.hoursCardTitle}
            </p>
            <p className="mt-1 text-sm font-extrabold text-white">{settings.office_hours}</p>
            <p className="mt-1 text-sm font-bold text-cta">{settings.support_hours}</p>
          </li>
        </ul>
      </div>
    </div>
  );
}
