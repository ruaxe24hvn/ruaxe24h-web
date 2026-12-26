"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, EyeOff, Monitor, Smartphone } from "lucide-react";
import type { StudioPageRecord } from "@/lib/studio/schema";
import StudioRenderer from "@/lib/studio/StudioRenderer";
import type { StudioSystemData } from "@/lib/studio/system-sections";

interface StudioDraftPreviewProps {
  page: StudioPageRecord;
  systemData?: StudioSystemData;
}

export default function StudioDraftPreview({ page, systemData }: StudioDraftPreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const isMobile = device === "mobile";

  const visibleBlocks = page.draft_blocks.filter((b) =>
    isMobile ? b.visibleMobile : b.visibleDesktop,
  );
  const hiddenCount = page.draft_blocks.length - visibleBlocks.length;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Thanh banner nhỏ cố định trên cùng */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-navy text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex shrink-0 items-center rounded-full bg-cta px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-navy">
              Xem trước bản Nháp
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{page.title}</p>
              <p className="truncate font-mono text-[11px] text-accent">{page.slug}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hiddenCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-navy-light px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                <EyeOff className="size-3.5 shrink-0" aria-hidden="true" />
                Ẩn {hiddenCount} khối trên {isMobile ? "Mobile" : "Desktop"}
              </span>
            ) : null}

            <div
              role="group"
              aria-label="Chọn khung hình xem trước"
              className="inline-flex rounded-xl border border-white/20 bg-navy-light p-0.5"
            >
              <button
                type="button"
                aria-pressed={!isMobile}
                onClick={() => setDevice("desktop")}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  !isMobile ? "bg-white text-navy" : "text-slate-200 hover:text-white"
                }`}
              >
                <Monitor className="size-3.5" aria-hidden="true" />
                Desktop
              </button>
              <button
                type="button"
                aria-pressed={isMobile}
                onClick={() => setDevice("mobile")}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  isMobile ? "bg-white text-navy" : "text-slate-200 hover:text-white"
                }`}
              >
                <Smartphone className="size-3.5" aria-hidden="true" />
                Mobile
              </button>
            </div>

            <Link
              href={`/admin/site-builder?slug=${encodeURIComponent(page.slug)}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white hover:text-navy"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Quay lại Studio
            </Link>
          </div>
        </div>
      </header>

      <div className={isMobile ? "px-3 py-6" : ""}>
        <div
          className={
            isMobile
              ? "mx-auto w-full max-w-[390px] overflow-hidden rounded-3xl border border-line bg-white shadow-xl"
              : "w-full bg-white"
          }
        >
          {visibleBlocks.length === 0 ? (
            <div className="mx-auto max-w-lg px-6 py-24 text-center">
              <p className="text-lg font-extrabold text-navy">
                Không có khối hiển thị trên {isMobile ? "Mobile (390px)" : "Desktop (1280px)"}
              </p>
              <p className="mt-2 text-sm text-muted">
                Bản nháp hiện chưa có block nào hoặc tất cả block đều đang tắt hiển thị trên thiết bị này. Hãy quay lại Studio để bổ sung và bấm Lưu nháp.
              </p>
            </div>
          ) : (
            <StudioRenderer
              blocks={visibleBlocks}
              pageSlug={page.slug}
              disableJsonLd
              systemData={systemData}
            />
          )}
        </div>
      </div>
    </div>
  );
}
