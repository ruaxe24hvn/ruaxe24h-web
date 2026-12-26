import { MessageSquareQuote, Star } from "lucide-react";
import { getReviewsListDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Review } from "@/types/database";

export interface ReviewsListSectionProps {
  reviews: readonly Review[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function ReviewsListSection({
  reviews,
  overrides,
  onSelectField,
  activeField,
}: ReviewsListSectionProps) {
  const data = mergeSectionData(getReviewsListDefaultData(), overrides);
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
            <MessageSquareQuote className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow} ({reviews.length})
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
        </div>

        {reviews.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-line bg-surface-alt p-6 text-center text-sm text-muted">
            {data.emptyText}
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => {
              const stars = Math.max(1, Math.min(5, Math.round(rev.rating || 5)));
              return (
                <li
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-surface-alt p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-1" aria-label={`Đánh giá ${stars} trên 5 sao`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`size-4 ${idx < stars ? "fill-cta text-cta" : "text-slate-300"}`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-ink md:text-base">
                      &ldquo;{rev.content}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 border-t border-line pt-4">
                    <p className="text-sm font-extrabold text-navy">{rev.customer_name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {[rev.role_or_location, rev.station_name].filter(Boolean).join(" · ") || data.defaultRoleLabel}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
