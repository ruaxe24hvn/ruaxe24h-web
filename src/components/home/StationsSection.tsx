import { ExternalLink, MapPin, Wrench } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import type { Station } from "@/types/database";

export interface StationsSectionProps {
  stations: readonly Station[];
}

const REGIONS = [
  { id: "bac", label: "Miền Bắc · Hà Nội", x: 112, y: 54 },
  { id: "trung", label: "Miền Trung · Đà Nẵng", x: 146, y: 132 },
  { id: "dongnam", label: "TP.HCM & Đông Nam Bộ", x: 124, y: 214 },
  { id: "taynam", label: "Miền Tây · Cần Thơ", x: 98, y: 244 },
] as const;

export default function StationsSection({ stations }: StationsSectionProps) {
  const visibleStations = stations.slice(0, 4);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-bold uppercase leading-snug tracking-[0.06em] text-navy">
              <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
              Mạng lưới thực tế toàn quốc
            </p>
            <h2 className="mt-4 font-display text-2xl font-extrabold uppercase leading-[1.35] tracking-normal text-navy md:text-4xl md:leading-[1.3]">
              60+ ĐIỂM RỬA XE ĐANG VẬN HÀNH ỔN ĐỊNH
            </h2>
            <p className="mt-4 max-w-xl text-base leading-[1.7] text-muted">
              Hệ thống thanh toán QR BlinkPay đã được lắp đặt và vận hành xuyên suốt từ Bắc vào Nam, đáp ứng tốt điều kiện ngoài trời và lưu lượng cao.
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm font-semibold text-navy sm:grid-cols-2 sm:gap-3">
              {REGIONS.map((r) => (
                <li key={r.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-2.5">
                  <span className="size-2.5 shrink-0 rounded-full bg-cta" aria-hidden="true" />
                  <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center rounded-3xl border border-line bg-white p-6 shadow-sm">
            <svg
              viewBox="0 0 260 290"
              className="h-64 w-full max-w-[260px]"
              role="img"
              aria-label="Bản đồ Việt Nam đánh dấu 4 khu vực triển khai điểm rửa xe tự phục vụ"
            >
              <path
                d="M102 20 L132 32 L144 58 L128 84 L138 106 L160 134 L168 168 L156 202 L134 226 L112 246 L94 268 L80 250 L88 228 L114 210 L128 182 L126 144 L112 114 L96 86 L84 62 L90 36 Z"
                fill="#E6F5FE"
                stroke="#0095E8"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {REGIONS.map((r) => (
                <g key={r.id}>
                  <circle cx={r.x} cy={r.y} r="10" fill="#F27121" fillOpacity="0.22" />
                  <circle cx={r.x} cy={r.y} r="5" fill="#F27121" stroke="#08243E" strokeWidth="2" />
                  <text
                    x={r.x + 14}
                    y={r.y + 4}
                    fill="#08243E"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {r.label.split(" · ")[1] ?? r.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {visibleStations.length > 0 ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleStations.map((st) => (
              <li
                key={st.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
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
                        className="inline-flex min-h-8 items-center gap-1 text-navy hover:text-cta-hover"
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
        ) : (
          <p className="mt-10 rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
            Danh sách các điểm rửa xe tiêu biểu đang được cập nhật từ hệ thống quản trị.
          </p>
        )}
      </div>
    </div>
  );
}
