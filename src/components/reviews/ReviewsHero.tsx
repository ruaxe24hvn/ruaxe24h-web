import { Award, MapPin, MessageSquareQuote, PlayCircle, Star } from "lucide-react";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getReviewsHeroDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Review, SiteSettings } from "@/types/database";

export interface ReviewsHeroProps {
  settings: SiteSettings;
  reviews: readonly Review[];
  stationsCount: number;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const ANCHOR_ICON_MAP = {
  map_pin: MapPin,
  quote: MessageSquareQuote,
  play: PlayCircle,
  star: Star,
} as const;
const ANCHOR_ICONS = [MapPin, MessageSquareQuote, PlayCircle, Star] as const;

export default function ReviewsHero({
  settings,
  reviews,
  stationsCount,
  overrides,
  onSelectField,
  activeField,
}: ReviewsHeroProps) {
  const avg =
    settings.google_rating && settings.google_rating > 0
      ? settings.google_rating
      : reviews.length > 0
        ? reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        : 5;
  const formattedAvg = avg.toFixed(1).replace(".", ",");
  const count = settings.google_review_count ?? reviews.length;

  const data = mergeSectionData(getReviewsHeroDefaultData(settings), overrides);
  const mapsHref = sanitizeStudioHref(data.mapsButtonHref, settings.maps_url);

  const eyebrowAttr = studioEditAttr(onSelectField, "eyebrow", activeField);
  const titleAttr = studioEditAttr(onSelectField, "title", activeField);
  const descAttr = studioEditAttr(onSelectField, "description", activeField);
  const ratingAttr = studioEditAttr(onSelectField, "rating_card", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site pb-14 pt-12 md:pb-20 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-5">
            <p
              className={`eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent ${eyebrowAttr.className}`}
              onClick={eyebrowAttr.onClick}
              title={eyebrowAttr.title}
              data-studio-field={eyebrowAttr["data-studio-field"]}
            >
              <Award className="size-4 shrink-0" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h1
              className={`heading-hero ${titleAttr.className}`}
              onClick={titleAttr.onClick}
              title={titleAttr.title}
              data-studio-field={titleAttr["data-studio-field"]}
            >
              {data.title}
            </h1>
            <p
              className={`max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg ${descAttr.className}`}
              onClick={descAttr.onClick}
              title={descAttr.title}
              data-studio-field={descAttr["data-studio-field"]}
            >
              {data.description}
            </p>
          </div>

          <div
            className={`rounded-3xl border border-white/15 bg-navy-light/85 p-6 shadow-xl ${ratingAttr.className}`}
            onClick={ratingAttr.onClick}
            title={ratingAttr.title}
            data-studio-field={ratingAttr["data-studio-field"]}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-accent">{data.ratingBoxLabel}</p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-cta md:text-5xl">{formattedAvg}</span>
              <div>
                <div className="flex items-center gap-1" aria-label={`Điểm trung bình ${formattedAvg} trên 5 sao`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="size-5 fill-cta text-cta" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-1 text-xs text-slate-200">
                  {count > 0 ? `${count} nhận xét xác thực` : "Đang đồng bộ nhận xét"} · {stationsCount > 0 ? `${stationsCount} điểm tiêu biểu` : "60+ điểm vận hành"}
                </p>
              </div>
            </div>
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cta mt-5 w-full"
            >
              {data.mapsButtonLabel}
            </a>
          </div>
        </div>

        <nav aria-label="Điều hướng nhanh trang đánh giá" className="mt-10 border-t border-white/15 pt-5">
          <ul className="flex flex-wrap gap-2.5">
            {data.anchors.map((anchor, idx) => {
              const Icon =
                ANCHOR_ICON_MAP[anchor.icon as keyof typeof ANCHOR_ICON_MAP] ??
                ANCHOR_ICONS[idx % ANCHOR_ICONS.length];
              const anchorAttr = studioEditAttr(onSelectField, `anchors:${idx}`, activeField);
              return (
                <li key={`${idx}-${anchor.href}`}>
                  <a
                    href={sanitizeStudioHref(anchor.href, "#diem-tieu-bieu")}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-navy-light/80 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:border-cta hover:text-cta ${anchorAttr.className}`}
                    onClick={anchorAttr.onClick}
                    title={anchorAttr.title}
                    data-studio-field={anchorAttr["data-studio-field"]}
                  >
                    <Icon className="size-4 text-accent" aria-hidden="true" />
                    {anchor.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
