import { Award, MapPin, MessageSquareQuote, PlayCircle, Star } from "lucide-react";
import type { Review, SiteSettings } from "@/types/database";

export interface ReviewsHeroProps {
  settings: SiteSettings;
  reviews: readonly Review[];
  stationsCount: number;
}

const ANCHORS = [
  { label: "Điểm tiêu biểu", href: "#diem-tieu-bieu", icon: MapPin },
  { label: "Tất cả đánh giá", href: "#tat-ca-danh-gia", icon: MessageSquareQuote },
  { label: "Video", href: "#video-thuc-te", icon: PlayCircle },
  { label: "Google Maps", href: "#google-maps", icon: Star },
] as const;

export default function ReviewsHero({ settings, reviews, stationsCount }: ReviewsHeroProps) {
  const avg =
    settings.google_rating && settings.google_rating > 0
      ? settings.google_rating
      : reviews.length > 0
        ? reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length
        : 5;
  const formattedAvg = avg.toFixed(1).replace(".", ",");
  const count = settings.google_review_count ?? reviews.length;

  return (
    <div className="bg-navy text-white">
      <div className="container-site py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <Award className="size-4" aria-hidden="true" />
              Phản hồi thực tế từ chủ điểm rửa xe
            </p>
            <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
              ĐÁNH GIÁ KHÁCH HÀNG & ĐIỂM VẬN HÀNH THỰC TẾ
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
              Trải nghiệm thực tế từ các chủ điểm rửa xe tự phục vụ đã triển khai hệ thống thanh toán QR BlinkPay cùng {settings.brand_name}.
            </p>
          </div>

          <div className="rounded-3xl border border-white/15 bg-navy-light/85 p-6 shadow-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">Đánh giá trên Google Maps</p>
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
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cta mt-5 w-full"
            >
              Xem hồ sơ trên Google Maps
            </a>
          </div>
        </div>

        <nav aria-label="Điều hướng nhanh trang đánh giá" className="mt-10 border-t border-white/15 pt-5">
          <ul className="flex flex-wrap gap-2.5">
            {ANCHORS.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-navy-light/80 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:border-cta hover:text-cta"
                >
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
