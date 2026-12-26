"use client";

import { useState } from "react";
import { MapPin, RotateCcw } from "lucide-react";
import StationsCarousel from "@/components/home/StationsCarousel";
import { STATIONS_MAP_EMBED_URL } from "@/lib/default-data";
import { getRegionLabel, getStationRegion, STATION_REGIONS, type StationRegion } from "@/lib/station-regions";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { Station } from "@/types/database";

export interface StationsSectionProps {
  stations: readonly Station[];
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

type RegionFilter = StationRegion | "all";

const FILTERS: readonly { id: RegionFilter; label: string }[] = [{ id: "all", label: "Toàn quốc" }, ...STATION_REGIONS];

const MAP_PAINT_DELAY_MS = 700;
// Google My Maps không cho tắt thanh tiêu đề, nên iframe cao hơn khung đúng bằng thanh này để nó bị cắt đi.
const MAP_HEADER_HEIGHT_PX = STATIONS_MAP_EMBED_URL ? 68 : 0;

function buildMapUrl(filter: RegionFilter): string {
  const region = STATION_REGIONS.find((r) => r.id === filter);
  if (STATIONS_MAP_EMBED_URL) {
    return region ? `${STATIONS_MAP_EMBED_URL}&ll=${region.center}&z=${region.zoom}` : STATIONS_MAP_EMBED_URL;
  }
  const view = region ? `q=${region.center}&z=${region.zoom}` : "q=Vietnam&z=5";
  return `https://www.google.com/maps?${view}&hl=vi&output=embed`;
}

export default function StationsSection({
  stations,
  overrides,
  onSelectField,
  activeField,
}: StationsSectionProps) {
  const [filter, setFilter] = useState<RegionFilter>("all");
  // Bản đồ các miền đã xem, miền vừa chọn nằm cuối và phủ lên trên. Giữ lại để không phải tải lại iframe.
  const [mapStack, setMapStack] = useState<readonly RegionFilter[]>(["all"]);
  const [readyMaps, setReadyMaps] = useState<readonly RegionFilter[]>(["all"]);
  // Tăng số này để tạo lại iframe của một miền, đưa bản đồ về trạng thái ban đầu.
  const [mapVersions, setMapVersions] = useState<Partial<Record<RegionFilter, number>>>({});
  const visibleStations = filter === "all" ? stations : stations.filter((st) => getStationRegion(st) === filter);

  const eyebrow = pickOverride(overrides, "eyebrow", "Mạng lưới thực tế toàn quốc");
  const title = pickOverride(overrides, "title", "60+ ĐIỂM RỬA XE ĐANG VẬN HÀNH ỔN ĐỊNH");
  const description = pickOverride(
    overrides,
    "description",
    "Hệ thống thanh toán QR BlinkPay đã được lắp đặt và vận hành xuyên suốt từ Bắc vào Nam, đáp ứng tốt điều kiện ngoài trời và lưu lượng cao.",
  );
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  function selectFilter(id: RegionFilter) {
    setFilter(id);
    setMapStack((prev) => [...prev.filter((x) => x !== id), id]);
  }

  // Nút quay lại của Google nằm trong thanh tiêu đề đã bị cắt, nên cần nút riêng để thoát khung thông tin của ghim.
  function resetMap() {
    setReadyMaps((prev) => prev.filter((x) => x !== filter));
    setMapVersions((prev) => ({ ...prev, [filter]: (prev[filter] ?? 0) + 1 }));
  }

  function handleMapLoad(id: RegionFilter) {
    // Chờ thêm một nhịp cho Google vẽ xong nền bản đồ rồi mới hiện, tránh chớp nền xám.
    window.setTimeout(() => setReadyMaps((prev) => (prev.includes(id) ? prev : [...prev, id])), MAP_PAINT_DELAY_MS);
  }

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div {...headerEdit} className={headerEdit.className}>
              <p className="eyebrow-pill bg-accent-soft text-navy">
                <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                {eyebrow}
              </p>
              <h2 className="heading-section mt-4 text-navy">
                {title}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-[1.7] text-muted">
                {description}
              </p>
            </div>
            <div role="group" aria-label="Lọc điểm rửa xe theo miền" className="mt-6 grid grid-cols-2 gap-2.5 text-sm font-semibold sm:gap-3">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectFilter(f.id)}
                    className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200 ${
                      active ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:bg-accent-soft"
                    }`}
                  >
                    <span className="size-2.5 shrink-0 rounded-full bg-cta" aria-hidden="true" />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative isolate h-96 overflow-hidden rounded-3xl border border-line bg-white shadow-sm md:h-[480px]">
            {FILTERS.filter((f) => mapStack.includes(f.id)).map((f) => (
              <iframe
                key={`${f.id}-${mapVersions[f.id] ?? 0}`}
                title={`Bản đồ các điểm rửa xe tự phục vụ: ${f.label}`}
                src={buildMapUrl(f.id)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                inert={filter !== f.id}
                onLoad={() => handleMapLoad(f.id)}
                style={{ zIndex: mapStack.indexOf(f.id), height: `calc(100% + ${MAP_HEADER_HEIGHT_PX}px)` }}
                className={`absolute inset-x-0 bottom-0 w-full border-0 transition-opacity duration-500 motion-reduce:transition-none ${
                  readyMaps.includes(f.id) ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            {MAP_HEADER_HEIGHT_PX > 0 && (
              <button
                type="button"
                onClick={resetMap}
                aria-label="Đặt lại bản đồ"
                title="Đặt lại bản đồ"
                className="absolute right-3 top-3 z-10 flex size-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold text-navy shadow-md transition-colors duration-200 hover:bg-accent-soft sm:w-auto sm:px-3.5"
              >
                <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {visibleStations.length > 0 ? (
          // Đổi miền thì tạo lại dải thẻ để quay về thẻ đầu tiên.
          <StationsCarousel
            key={filter}
            stations={visibleStations}
            summary={`${visibleStations.length} điểm ${filter === "all" ? "trên toàn quốc" : `tại ${getRegionLabel(filter)}`}`}
          />
        ) : (
          <p className="mt-10 rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
            {filter === "all"
              ? "Danh sách các điểm rửa xe tiêu biểu đang được cập nhật."
              : `Danh sách điểm rửa xe ${getRegionLabel(filter)} đang được cập nhật.`}
          </p>
        )}
      </div>
    </div>
  );
}
