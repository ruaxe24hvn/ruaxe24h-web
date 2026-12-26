import { ExternalLink, MapPin, Wrench } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { getReviewsFeaturedStationsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Station } from "@/types/database";

export interface ReviewsFeaturedStationsProps {
  stations: readonly Station[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ReviewsFeaturedStations({
  stations,
  overrides,
  onSelectField,
  activeField,
}: ReviewsFeaturedStationsProps) {
  const featured = stations.slice(0, 4);
  const data = mergeSectionData(getReviewsFeaturedStationsDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const labelsAttr = studioEditAttr(onSelectField, "labels", activeField);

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
            <MapPin className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">{data.description}</p>
        </div>

        {featured.length === 0 ? (
          <p
            className={`mt-8 rounded-2xl border border-line bg-surface-alt p-6 text-center text-sm text-muted ${labelsAttr.className}`}
            onClick={labelsAttr.onClick}
            title={labelsAttr.title}
            data-studio-field={labelsAttr["data-studio-field"]}
          >
            {data.emptyText}
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((st) => (
              <li
                key={st.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-alt shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <SmartImage
                  publicId={st.image_public_id}
                  alt={st.name}
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="flex flex-1 flex-col p-5">
                  {st.province ? (
                    <span className="w-fit rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-navy">
                      {st.province}
                    </span>
                  ) : null}
                  <h3 className="mt-2.5 text-base font-extrabold text-navy">{st.name}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted md:text-sm">{st.address}</p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-xs font-semibold text-navy">
                    <span className="inline-flex items-center gap-1.5">
                      <Wrench className="size-3.5 text-accent" aria-hidden="true" />
                      {st.bays_count ? `${st.bays_count} khoang rửa` : "Đang vận hành"}
                    </span>
                    {st.maps_url ? (
                      <a
                        href={st.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-9 items-center gap-1 text-navy hover:text-cta-hover ${labelsAttr.className}`}
                        onClick={labelsAttr.onClick}
                        title={labelsAttr.title}
                        data-studio-field={labelsAttr["data-studio-field"]}
                      >
                        {data.mapLinkLabel}
                        <ExternalLink className="size-3.5 text-accent" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
