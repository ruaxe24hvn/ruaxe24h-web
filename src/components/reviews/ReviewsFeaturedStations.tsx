import { ExternalLink, MapPin, Wrench } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import type { Station } from "@/types/database";

export default function ReviewsFeaturedStations({ stations }: { stations: readonly Station[] }) {
  const featured = stations.slice(0, 4);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <MapPin className="size-4 text-accent" aria-hidden="true" />
            Công trình đã bàn giao
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            ĐIỂM RỬA XE TIÊU BIỂU
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">
            Các điểm rửa xe tự phục vụ vận hành ổn định 24/7 trên nhiều tỉnh thành, hỗ trợ chủ điểm theo dõi doanh thu trực tiếp trên điện thoại.
          </p>
        </div>

        {featured.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-line bg-surface-alt p-6 text-center text-sm text-muted">
            Danh sách các điểm rửa xe tiêu biểu đang được đồng bộ từ hệ thống quản trị.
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
                        className="inline-flex min-h-9 items-center gap-1 text-navy hover:text-cta-hover"
                      >
                        Bản đồ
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
