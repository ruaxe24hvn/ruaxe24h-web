"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Layers,
  Loader2,
  Monitor,
  Plus,
  PlusCircle,
  Smartphone,
} from "lucide-react";
import EditableSlideView from "@/components/admin/studio/EditableSlideView";
import { getBlockDisplayMeta } from "@/lib/studio/registry";
import type { StudioBlock } from "@/lib/studio/schema";
import type { StudioSystemData } from "@/lib/studio/system-sections";

type ZoomMode = "fit" | 0.85 | 1;

interface StudioSlideCanvasProps {
  blocks: readonly StudioBlock[];
  activeSlideIndex: number;
  pageSlug: string;
  device: "desktop" | "mobile";
  activeSection: string | null;
  revisionCount: number;
  saveStatus: "saved" | "dirty" | "saving";
  systemData: StudioSystemData;
  onChangeDevice: (device: "desktop" | "mobile") => void;
  onSelectSlideIndex: (index: number) => void;
  onOpenSlidesDrawer: (tab: "list" | "add") => void;
  onChangeBlock: (next: StudioBlock) => void;
  onSelectSection: (sectionKey: string) => void;
  onAddFirstSlide: () => void;
}

export default function StudioSlideCanvas({
  blocks,
  activeSlideIndex,
  pageSlug,
  device,
  activeSection,
  revisionCount,
  saveStatus,
  systemData,
  onChangeDevice,
  onSelectSlideIndex,
  onOpenSlidesDrawer,
  onChangeBlock,
  onSelectSection,
  onAddFirstSlide,
}: StudioSlideCanvasProps) {
  const [zoomMode, setZoomMode] = useState<ZoomMode>("fit");
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(900);
  const [frameHeight, setFrameHeight] = useState(540);

  const isMobile = device === "mobile";
  const targetWidth = isMobile ? 390 : 1280;
  const activeBlock = blocks[activeSlideIndex] ?? null;
  const activeMeta = activeBlock ? getBlockDisplayMeta(activeBlock) : null;
  const isLastSlide = blocks.length > 0 && activeSlideIndex >= blocks.length - 1;
  const hiddenOnCurrent = activeBlock
    ? isMobile
      ? !activeBlock.visibleMobile
      : !activeBlock.visibleDesktop
    : false;

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      if (w > 0) setStageWidth(w);
    });
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const h = entry.target.scrollHeight;
      if (h > 0) setFrameHeight(h);
    });
    ro.observe(frameEl);
    return () => ro.disconnect();
  }, [activeBlock?.id, device]);

  const availableWidth = Math.max(280, stageWidth - 32);
  const scale =
    zoomMode === "fit"
      ? Math.min(1, Math.max(0.32, availableWidth / targetWidth))
      : zoomMode;

  const scaledWidth = Math.round(targetWidth * scale);
  const scaledHeight = Math.max(360, Math.round(frameHeight * scale));

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {/* Thanh điều khiển Canvas trên cùng */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line bg-white px-3.5 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {activeBlock && activeMeta ? (
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-7 min-w-8 shrink-0 items-center justify-center rounded-lg bg-navy px-2 text-xs font-extrabold text-white">
                {String(activeSlideIndex + 1).padStart(2, "0")}
              </span>
              <span className="truncate text-sm font-extrabold text-navy">
                {activeMeta.label}
              </span>
            </div>
          ) : (
            <span className="text-sm font-extrabold text-navy">Chưa có slide nào</span>
          )}

          <button
            type="button"
            onClick={() => onOpenSlidesDrawer("list")}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-2.5 text-xs font-bold text-navy transition-colors hover:border-[#0095E8] hover:bg-accent-soft/60"
          >
            <Layers className="size-3.5 text-accent" aria-hidden="true" />
            Danh sách slide ({blocks.length})
          </button>

          <button
            type="button"
            onClick={() => onOpenSlidesDrawer("add")}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-accent bg-accent-soft px-2.5 text-xs font-extrabold text-navy transition-colors hover:bg-accent hover:text-white"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Thêm slide
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pill chuyển Máy tính / Điện thoại */}
          <div
            role="group"
            aria-label="Chuyển khung nhìn thiết bị"
            className="inline-flex rounded-full border border-line bg-surface-alt p-0.5"
          >
            <button
              type="button"
              aria-pressed={!isMobile}
              onClick={() => onChangeDevice("desktop")}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors ${
                !isMobile ? "bg-navy text-white shadow-xs" : "text-muted hover:text-navy"
              }`}
            >
              <Monitor className="size-3.5" aria-hidden="true" />
              Máy tính
            </button>
            <button
              type="button"
              aria-pressed={isMobile}
              onClick={() => onChangeDevice("mobile")}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors ${
                isMobile ? "bg-navy text-white shadow-xs" : "text-muted hover:text-navy"
              }`}
            >
              <Smartphone className="size-3.5" aria-hidden="true" />
              Điện thoại
            </button>
          </div>

          {/* Pill Zoom */}
          <div
            role="group"
            aria-label="Tỷ lệ thu phóng slide"
            className="inline-flex rounded-full border border-line bg-surface-alt p-0.5"
          >
            {(
              [
                { value: "fit", label: "Vừa khung" },
                { value: 0.85, label: "85%" },
                { value: 1, label: "100%" },
              ] as const
            ).map((opt) => {
              const active = zoomMode === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setZoomMode(opt.value)}
                  className={`min-h-8 rounded-full px-2.5 text-xs font-bold transition-colors ${
                    active ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Khung hiển thị Slide Focus ở giữa */}
      <div
        ref={stageRef}
        className="relative max-h-[68vh] min-h-[480px] flex-1 overflow-auto bg-slate-100/90 p-4"
      >
        {!activeBlock ? (
          <div className="mx-auto flex min-h-[400px] max-w-lg flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center shadow-sm">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <PlusCircle className="size-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-navy">
              Trang chưa có slide nào
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Bắt đầu với slide Trang bìa (Hero) hoặc mở thư viện 8 block chuẩn Rửa xe 24h by EZ Wash.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" onClick={onAddFirstSlide} className="btn-cta text-sm">
                <PlusCircle className="size-4" aria-hidden="true" />
                Thêm Trang bìa (Hero)
              </button>
              <button
                type="button"
                onClick={() => onOpenSlidesDrawer("add")}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-4 text-sm font-bold text-navy hover:border-accent"
              >
                Chọn từ 8 block
              </button>
            </div>
          </div>
        ) : (
          <div
            className="mx-auto"
            style={{ width: scaledWidth, minHeight: scaledHeight }}
          >
            <div
              ref={frameRef}
              style={{
                width: targetWidth,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
              className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl"
            >
              {hiddenOnCurrent ? (
                <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950">
                  <EyeOff className="size-4 shrink-0" aria-hidden="true" />
                  Slide này đang tắt hiển thị trên {isMobile ? "Điện thoại (390px)" : "Máy tính (1280px)"}. Bạn vẫn có thể chỉnh sửa bình thường.
                </div>
              ) : null}

              <div className={hiddenOnCurrent ? "opacity-55" : ""}>
                <EditableSlideView
                  key={activeBlock.id}
                  block={activeBlock}
                  pageSlug={pageSlug}
                  activeSection={activeSection}
                  systemData={systemData}
                  onChangeBlock={onChangeBlock}
                  onSelectSection={onSelectSection}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Thanh điều hướng dưới cùng của Canvas */}
      <div className="border-t border-line bg-white px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={blocks.length === 0 || activeSlideIndex <= 0}
            onClick={() => onSelectSlideIndex(Math.max(0, activeSlideIndex - 1))}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3.5 text-xs font-bold text-navy transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Slide trước
          </button>

          <p className="text-center text-[11px] font-medium text-muted">
            {blocks.length > 0 ? (
              <>
                <strong className="text-navy">
                  Slide {activeSlideIndex + 1} / {blocks.length}
                </strong>
                {" · Nhấp trực tiếp vào chữ trên slide để sửa · "}
                <kbd className="rounded border border-line bg-surface-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-navy">
                  Ctrl+S
                </kbd>
                {" để lưu"}
              </>
            ) : (
              "Bấm + Thêm slide để bắt đầu thiết kế trang"
            )}
          </p>

          {blocks.length === 0 || isLastSlide ? (
            <button
              type="button"
              onClick={() => onOpenSlidesDrawer("add")}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-navy px-4 text-xs font-bold text-white transition-colors hover:bg-navy-light"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Thêm slide
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectSlideIndex(Math.min(blocks.length - 1, activeSlideIndex + 1))}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-navy px-4 text-xs font-bold text-white transition-colors hover:bg-navy-light"
            >
              Slide tiếp
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Chân trang góc phải dưới: trạng thái lưu & số phiên bản */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2 text-[11px] text-muted">
          <span>
            Khung hình: <strong className="text-navy">{targetWidth}px</strong> · Tỷ lệ hiển thị:{" "}
            <strong className="text-navy">{Math.round(scale * 100)}%</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            {saveStatus === "saving" ? (
              <Loader2 className="size-3 animate-spin text-accent" aria-hidden="true" />
            ) : saveStatus === "saved" ? (
              <CheckCircle2 className="size-3 text-emerald-600" aria-hidden="true" />
            ) : (
              <span className="size-2 rounded-full bg-cta" aria-hidden="true" />
            )}
            <span className={saveStatus === "dirty" ? "font-bold text-navy" : ""}>
              {saveStatus === "saving"
                ? "Đang lưu..."
                : saveStatus === "dirty"
                  ? "Chưa lưu"
                  : "Đã lưu"}
            </span>
            <span aria-hidden="true">·</span>
            <span>Lưu trữ: Supabase · Phiên bản {revisionCount}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
