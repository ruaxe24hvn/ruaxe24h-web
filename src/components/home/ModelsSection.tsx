import { ArrowRight, Building2, Layers, Store } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { resolveHomeModelsData } from "@/lib/studio/system-defaults";
import {
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { PageSectionRow } from "@/types/database";

export interface ModelsSectionProps {
  section?: PageSectionRow;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const CARD_ICONS = [Store, Building2] as const;

export default function ModelsSection({
  section,
  overrides,
  onSelectField,
  activeField,
}: ModelsSectionProps) {
  const data = resolveHomeModelsData(section, overrides);
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {data.description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-2">
          {data.cards.map((card, idx) => {
            const Icon = CARD_ICONS[idx % CARD_ICONS.length];
            const cardEdit = studioEditAttr(onSelectField, `cards:${idx}`, activeField);
            const cardHref = sanitizeStudioHref(card.ctaHref || "#tu-van", "#tu-van");

            return (
              <article
                key={`${idx}-${card.title}`}
                {...cardEdit}
                className={`flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md ${cardEdit.className}`.trim()}
              >
                <div className="p-4 pb-0">
                  <SmartImage
                    publicId={card.image || null}
                    alt={card.imageAlt || card.title}
                    aspectClass="aspect-[16/10]"
                    sizes="(max-width: 768px) 100vw, 48vw"
                    className="rounded-2xl"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold leading-none text-navy">
                    <Icon className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {card.badge}
                  </span>
                  <h3 className="mt-3.5 font-display text-xl font-extrabold leading-snug text-navy md:text-2xl">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted md:text-base">{card.description}</p>
                  <a
                    href={cardHref}
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-navy transition-colors duration-200 hover:text-cta-hover"
                  >
                    {card.ctaLabel}
                    <ArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
