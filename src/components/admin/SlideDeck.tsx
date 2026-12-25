"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, LayoutList, Presentation } from "lucide-react";

export interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  content: ReactNode;
}

interface SlideDeckProps {
  slides: readonly SlideItem[];
  initialIndex?: number;
  activeIndex?: number;
  onIndexChange?: (idx: number) => void;
}

export default function SlideDeck({
  slides,
  initialIndex = 0,
  activeIndex,
  onIndexChange,
}: SlideDeckProps) {
  const [internalIndex, setInternalIndex] = useState(() =>
    Math.max(0, Math.min(initialIndex, Math.max(0, slides.length - 1))),
  );
  const [viewMode, setViewMode] = useState<"slide" | "all">("slide");

  const maxIdx = Math.max(0, slides.length - 1);
  const currentIdx = Math.max(0, Math.min(activeIndex ?? internalIndex, maxIdx));
  const currentSlide = slides[currentIdx];

  function goTo(nextIdx: number) {
    const clamped = Math.max(0, Math.min(nextIdx, maxIdx));
    if (onIndexChange) onIndexChange(clamped);
    else setInternalIndex(clamped);
  }

  if (slides.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Chọn cụm nội dung">
            {slides.map((slide, idx) => {
              const active = viewMode === "slide" && idx === currentIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setViewMode("slide");
                    goTo(idx);
                  }}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
                    active
                      ? "border-cta bg-cta text-navy shadow-xs"
                      : "border-line bg-surface-alt text-navy hover:border-accent hover:bg-accent-soft/60"
                  }`}
                >
                  <span
                    className={`flex size-5 items-center justify-center rounded-md text-[10px] font-extrabold ${
                      active ? "bg-navy text-white" : "bg-white text-accent"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{slide.title}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {viewMode === "slide" ? (
              <span className="rounded-full bg-surface-alt px-3 py-1 text-xs font-bold text-muted">
                Cụm {currentIdx + 1} / {slides.length}
              </span>
            ) : null}
            <div className="inline-flex rounded-xl border border-line bg-surface-alt p-1">
              <button
                type="button"
                onClick={() => setViewMode("slide")}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold ${
                  viewMode === "slide" ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                }`}
              >
                <Presentation className="size-3.5" aria-hidden="true" />
                Dạng Slide
              </button>
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold ${
                  viewMode === "all" ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                }`}
              >
                <LayoutList className="size-3.5" aria-hidden="true" />
                Xem tất cả
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "slide" && currentSlide ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-2 border-b border-line pb-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-accent">
                  {currentSlide.badge ?? `Cụm nội dung ${String(currentIdx + 1).padStart(2, "0")}`}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-navy">{currentSlide.title}</h2>
                <p className="mt-0.5 text-xs text-muted">{currentSlide.subtitle}</p>
              </div>
            </div>
            {currentSlide.content}
          </div>

          {slides.length > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => goTo(currentIdx - 1)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3.5 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Cụm trước
              </button>

              <div className="flex items-center gap-2" aria-label="Tiến độ các cụm nội dung">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Đi tới cụm ${idx + 1}: ${slide.title}`}
                    aria-current={idx === currentIdx ? "step" : undefined}
                    onClick={() => goTo(idx)}
                    className={`h-2.5 rounded-full transition-all duration-200 ${
                      idx === currentIdx ? "w-7 bg-cta" : "w-2.5 bg-slate-300 hover:bg-accent"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={currentIdx >= maxIdx}
                onClick={() => goTo(currentIdx + 1)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-navy px-3.5 text-xs font-bold text-white transition-colors hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-45"
              >
                Cụm tiếp theo
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-5">
          {slides.map((slide, idx) => (
            <div key={slide.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
              <div className="mb-5 border-b border-line pb-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-accent">
                  {slide.badge ?? `Cụm nội dung ${String(idx + 1).padStart(2, "0")}`}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-navy">{slide.title}</h2>
                <p className="mt-0.5 text-xs text-muted">{slide.subtitle}</p>
              </div>
              {slide.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
