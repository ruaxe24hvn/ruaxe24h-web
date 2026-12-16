import Link from "next/link";
import { ArrowRight, MessageSquareQuote, Star } from "lucide-react";
import type { Review } from "@/types/database";

export interface ProductReviewsSectionProps {
  reviews: readonly Review[];
}

export default function ProductReviewsSection({ reviews }: ProductReviewsSectionProps) {
  const featured = reviews.filter((r) => r.is_featured);
  const visible = (featured.length > 0 ? featured : reviews).slice(0, 3);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <MessageSquareQuote className="size-4 text-accent" aria-hidden="true" />
              Phản hồi thực tế
            </p>
            <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
              ĐÁNH GIÁ TỪ CHỦ ĐIỂM RỬA XE
            </h2>
          </div>

          <Link
            href="/danh-gia"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-surface-alt"
          >
            Xem tất cả đánh giá
            <ArrowRight className="size-4 text-accent" aria-hidden="true" />
          </Link>
        </div>

        {visible.length > 0 ? (
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {visible.map((rev) => {
              const stars = Math.max(1, Math.min(5, Math.round(rev.rating || 5)));
              return (
                <li
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-surface-alt p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-1" aria-label={`Đánh giá ${stars} trên 5 sao`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-4 ${i < stars ? "fill-cta text-cta" : "text-slate-300"}`}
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
                      {[rev.role_or_location, rev.station_name].filter(Boolean).join(" · ") || "Chủ điểm rửa xe tự phục vụ"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-10 rounded-2xl border border-line bg-surface-alt p-6 text-center text-sm text-muted">
            Đánh giá từ khách hàng đang được đồng bộ từ hệ thống quản trị.
          </p>
        )}
      </div>
    </div>
  );
}
