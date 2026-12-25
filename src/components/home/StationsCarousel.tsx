"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Wrench } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import type { Station } from "@/types/database";

const NAV_BUTTON =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-navy transition-colors duration-200 hover:bg-accent-soft disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white";

/** Dải thẻ trượt ngang: vuốt trên điện thoại, bấm nút trên máy tính. Vừa đủ một khung thì ẩn nút. */
export default function StationsCarousel({ stations, summary }: { stations: readonly Station[]; summary: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const start = list.scrollLeft <= 4;
      const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [stations.length]);

  function scrollPage(direction: 1 | -1) {
    const list = listRef.current;
    if (!list) return;
    const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
    list.scrollBy({ left: direction * (list.clientWidth + gap) });
  }

  return (
    <div className="mt-10">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm font-semibold text-muted">{summary}</p>
        {edges.start && edges.end ? null : (
          <div className="flex gap-2">
            <button type="button" onClick={() => scrollPage(-1)} disabled={edges.start} aria-label="Xem các điểm trước" className={NAV_BUTTON}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollPage(1)} disabled={edges.end} aria-label="Xem các điểm tiếp theo" className={NAV_BUTTON}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label="Danh sách điểm rửa xe"
        className="mt-3 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {stations.map((st) => (
          <li
            key={st.id}
            className="flex shrink-0 basis-[85%] snap-start flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-3.75rem)/4)]"
          >
            <SmartImage
              publicId={st.image_public_id}
              alt={st.name}
              aspectClass="aspect-[4/3]"
              sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="flex flex-1 flex-col p-5">
              {st.province ? (
                <span className="w-fit rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-navy">{st.province}</span>
              ) : null}
              <h3 className="mt-2.5 text-base font-extrabold text-navy">{st.name}</h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted md:text-sm">{st.address}</p>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-xs font-semibold text-navy">
                <span className="inline-flex items-center gap-1.5">
                  <Wrench className="size-3.5 text-accent" aria-hidden="true" />
                  {st.bays_count ? `${st.bays_count} khoang rửa` : "Đang vận hành"}
                </span>
                {st.maps_url ? (
                  <a href={st.maps_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-navy hover:text-cta-hover">
                    Bản đồ
                    <ExternalLink className="size-3.5 text-accent" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
