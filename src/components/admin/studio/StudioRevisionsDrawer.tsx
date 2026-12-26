"use client";

import { History, Loader2, Rocket, RotateCcw, X } from "lucide-react";
import { formatDateTimeVi } from "@/lib/admin-helpers";
import type { StudioPageRevisionRecord } from "@/lib/studio/schema";

interface StudioRevisionsDrawerProps {
  open: boolean;
  pageTitle: string;
  pageSlug: string;
  revisions: readonly StudioPageRevisionRecord[];
  loading: boolean;
  errorMessage: string | null;
  isBusy: boolean;
  onClose: () => void;
  onRestore: (revisionId: string, mode: "draft" | "publish") => void;
}

export default function StudioRevisionsDrawer({
  open,
  pageTitle,
  pageSlug,
  revisions,
  loading,
  errorMessage,
  isBusy,
  onClose,
  onRestore,
}: StudioRevisionsDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-revisions-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        aria-label="Đóng lịch sử phiên bản"
        onClick={onClose}
        className="absolute inset-0 bg-navy/55"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-alt px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-navy text-cta">
              <History className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="studio-revisions-title" className="text-base font-extrabold text-navy">
                Lịch sử & Hoàn tác
              </h2>
              <p className="truncate text-xs text-muted">
                {pageTitle} (<span className="font-mono">{pageSlug}</span>) · tối đa 20 bản
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex size-9 items-center justify-center rounded-xl text-muted hover:bg-white hover:text-navy"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-sm text-muted">
              <Loader2 className="size-5 animate-spin text-accent" aria-hidden="true" />
              Đang tải lịch sử phiên bản...
            </div>
          ) : errorMessage ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800">
              {errorMessage}
            </div>
          ) : revisions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface-alt p-6 text-center">
              <p className="text-sm font-bold text-navy">Chưa có bản chụp lịch sử nào</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Mỗi lần bấm Xuất bản, hệ thống sẽ tự động lưu lại 1 bản sao dự phòng (giữ tối đa 20 bản gần nhất).
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {revisions.map((rev, idx) => (
                <li
                  key={rev.id}
                  className="rounded-2xl border border-line bg-surface-alt p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-navy">
                        {formatDateTimeVi(rev.created_at)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {rev.note || "Bản xuất bản tự động"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-accent shadow-xs">
                      {idx === 0 ? "Mới nhất · " : ""}
                      {rev.blocks.length} khối
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-line/80 pt-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRestore(rev.id, "draft")}
                      className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-navy bg-white px-3 text-[11px] font-bold text-navy transition-colors hover:bg-navy hover:text-white disabled:opacity-50"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Khôi phục về Nháp
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onRestore(rev.id, "publish")}
                      className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-cta px-3 text-[11px] font-extrabold text-navy transition-colors hover:bg-cta-hover disabled:opacity-50"
                    >
                      <Rocket className="size-3.5" aria-hidden="true" />
                      Khôi phục & Xuất bản
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
