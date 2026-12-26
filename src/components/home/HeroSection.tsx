import { ArrowRight, Banknote, Phone, QrCode, Radio } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getHomeHeroDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface HeroSectionProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const PILL_ICON_MAP = {
  qr: QrCode,
  banknote: Banknote,
  radio: Radio,
} as const;

const PILL_ICONS = [QrCode, Banknote, Radio] as const;

export default function HeroSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: HeroSectionProps) {
  const data = mergeSectionData(getHomeHeroDefaultData(settings), overrides);
  const primaryHref = sanitizeStudioHref(data.primaryCtaHref, "#tu-van");
  const secondaryHref = sanitizeStudioHref(data.secondaryCtaHref, "#tu-van");

  const badgeEdit = studioEditAttr(onSelectField, "badge", activeField);
  const titleEdit = studioEditAttr(onSelectField, "title", activeField);
  const subEdit = studioEditAttr(onSelectField, "subtitle", activeField);
  const primaryEdit = studioEditAttr(onSelectField, "primary_cta", activeField);
  const secondaryEdit = studioEditAttr(onSelectField, "secondary_cta", activeField);
  const imageEdit = studioEditAttr(onSelectField, "image", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site grid gap-10 pb-14 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12">
        <div className="space-y-6">
          <p
            {...badgeEdit}
            className={`eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent ${badgeEdit.className}`.trim()}
          >
            <QrCode className="size-4 shrink-0" aria-hidden="true" />
            {data.badge}
          </p>

          <h1 {...titleEdit} className={`heading-hero ${titleEdit.className}`.trim()}>
            <span className="block text-white">{data.title}</span>
            <span className="mt-3.5 block text-cta">{data.highlightTitle}</span>
          </h1>

          <p
            {...subEdit}
            className={`max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg ${subEdit.className}`.trim()}
          >
            {data.subtitle}
          </p>

          <ul className="flex flex-wrap gap-2.5">
            {data.pills.map((pill, idx) => {
              const Icon =
                PILL_ICON_MAP[pill.icon as keyof typeof PILL_ICON_MAP] ??
                PILL_ICONS[idx % PILL_ICONS.length];
              const pillEdit = studioEditAttr(onSelectField, `pills:${idx}`, activeField);
              return (
                <li
                  key={`${idx}-${pill.label}`}
                  {...pillEdit}
                  className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-light/80 px-3.5 py-2 text-xs font-semibold leading-snug text-slate-100 sm:text-sm ${pillEdit.className}`.trim()}
                >
                  <Icon className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {pill.label}
                </li>
              );
            })}
          </ul>

          <div className="border-t border-white/15 pt-6">
            <dl className="grid grid-cols-3 gap-3 sm:gap-6">
              {data.stats.slice(0, 4).map((item, idx) => {
                const statEdit = studioEditAttr(onSelectField, `stats:${idx}`, activeField);
                return (
                  <div
                    key={`${idx}-${item.label}`}
                    {...statEdit}
                    className={`min-w-0 ${statEdit.className}`.trim()}
                  >
                    <dt className="text-[11px] font-medium leading-snug text-slate-300 sm:text-sm">
                      {item.label}
                    </dt>
                    <dd className="mt-1.5 font-display text-lg font-extrabold leading-tight tracking-normal text-white sm:text-2xl md:text-3xl">
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={primaryHref}
              {...primaryEdit}
              className={`btn-cta w-full sm:w-auto ${primaryEdit.className}`.trim()}
            >
              {data.primaryCtaLabel}
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={secondaryHref}
              {...secondaryEdit}
              className={`btn-ghost w-full sm:w-auto ${secondaryEdit.className}`.trim()}
            >
              <Phone className="size-5 shrink-0" aria-hidden="true" />
              {data.secondaryCtaLabel}
            </a>
          </div>
        </div>

        <div
          {...imageEdit}
          className={`rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl ${imageEdit.className}`.trim()}
        >
          <SmartImage
            publicId={data.heroImage}
            alt={data.heroImageAlt}
            width={1200}
            height={900}
            priority
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 44vw"
            className="rounded-2xl bg-navy"
            imgClassName="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
