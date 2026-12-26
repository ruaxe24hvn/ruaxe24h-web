"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Rocket,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { StudioAuditResult } from "@/lib/studio/audit";

interface PrePublishAuditModalProps {
  open: boolean;
  pageTitle: string;
  pageSlug: string;
  audit: StudioAuditResult | null;
  isBusy: boolean;
  onClose: () => void;
  onJumpToBlock: (blockId: string) => void;
  onConfirmPublish: (note: string) => void;
}

export default function PrePublishAuditModal({
  open,
  pageTitle,
  pageSlug,
  audit,
  isBusy,
  onClose,
  onJumpToBlock,
  onConfirmPublish,
}: PrePublishAuditModalProps) {
  const [note, setNote] = useState("");

  if (!open || !audit) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pre-publish-audit-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Đóng kiểm tra trước xuất bản"
        onClick={onClose}
        className="absolute inset-0 bg-navy/60"
      />
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-alt px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-navy text-cta">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="pre-publish-audit-title" className="text-base font-extrabold text-navy">
                Kiểm tra nhanh trước khi xuất bản
              </h2>
              <p className="text-xs text-muted">
                {pageTitle} (<span className="font-mono">{pageSlug}</span>)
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

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {audit.hasErrors ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
              <XCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>
                Phát hiện lỗi chặn xuất bản (trống khối, chữ giữ chỗ hoặc số/email cũ). Vui lòng xử lý hết mục màu đỏ trước khi xuất bản.
              </span>
            </div>
          ) : audit.hasWarnings ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Không có lỗi nghiêm trọng, nhưng có vài cảnh báo SEO nên tối ưu thêm. Bạn vẫn có thể xuất bản ngay nếu muốn.
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>Tất cả tiêu chí SEO và dữ liệu sạch đều đạt chuẩn. Sẵn sàng xuất bản!</span>
            </div>
          )}

          <ul className="space-y-2">
            {audit.items.map((item) => {
              const cls =
                item.level === "error"
                  ? "border-red-200 bg-red-50/70 text-red-900"
                  : item.level === "warning"
                    ? "border-amber-200 bg-amber-50/70 text-amber-950"
                    : "border-emerald-200 bg-emerald-50/50 text-emerald-900";
              const Icon =
                item.level === "error"
                  ? XCircle
                  : item.level === "warning"
                    ? AlertTriangle
                    : CheckCircle2;

              const content = (
                <div className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-xs font-extrabold">{item.label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">{item.detail}</p>
                  </div>
                </div>
              );

              return (
                <li key={item.id}>
                  {item.blockId ? (
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToBlock(item.blockId!);
                        onClose();
                      }}
                      className={`w-full rounded-xl border p-3 transition-opacity hover:opacity-90 ${cls}`}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={`rounded-xl border p-3 ${cls}`}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="border-t border-line pt-4">
            <label htmlFor="publish-revision-note" className={ADMIN_LABEL}>
              Ghi chú phiên bản (tùy chọn)
            </label>
            <input
              id="publish-revision-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Cập nhật bảng giá và ưu đãi cuối năm"
              className={ADMIN_INPUT}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-surface-alt px-5 py-3.5">
          <button type="button" onClick={onClose} className={ADMIN_BTN_SECONDARY}>
            Quay lại chỉnh sửa
          </button>
          <button
            type="button"
            disabled={audit.hasErrors || isBusy}
            onClick={() => {
              const trimmed = note.trim();
              onConfirmPublish(trimmed);
              setNote("");
            }}
            className="btn-cta text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Rocket className="size-4" aria-hidden="true" />
            )}
            {isBusy ? "Đang xuất bản..." : "Xác nhận xuất bản"}
          </button>
        </div>
      </div>
    </div>
  );
}
