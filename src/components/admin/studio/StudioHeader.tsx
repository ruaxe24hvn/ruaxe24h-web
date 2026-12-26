"use client";

import { useRef } from "react";
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  History,
  Loader2,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { getStudioPageStatusMeta, type StudioPageRecord } from "@/lib/studio/schema";

interface StudioHeaderProps {
  pages: readonly StudioPageRecord[];
  activePage: StudioPageRecord;
  isDirty: boolean;
  isBusy: boolean;
  storageDisabled: boolean;
  isUnsavedSystemPage?: boolean;
  onSelectPage: (pageId: string) => void;
  onOpenCreateModal: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onDuplicatePage: () => void;
  onDeletePage: () => void;
  onOpenHistory: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
}

export default function StudioHeader({
  pages,
  activePage,
  isDirty,
  isBusy,
  storageDisabled,
  isUnsavedSystemPage = false,
  onSelectPage,
  onOpenCreateModal,
  onSaveDraft,
  onPublish,
  onUnpublish,
  onDuplicatePage,
  onDeletePage,
  onOpenHistory,
  onExportJson,
  onImportJsonFile,
}: StudioHeaderProps) {
  const importInputRef = useRef<HTMLInputElement>(null);
  const systemPages = pages.filter((p) => p.page_type === "system");
  const customPages = pages.filter((p) => p.page_type === "custom");
  const statusMeta = getStudioPageStatusMeta(activePage);
  const canOpenPublic = activePage.page_type === "system" || activePage.status === "published";
  const canDelete = activePage.page_type !== "system" && activePage.status !== "published";
  const deleteDisabledTitle =
    activePage.page_type === "system"
      ? "Không thể xóa trang hệ thống"
      : activePage.status === "published"
        ? "Hãy gỡ xuất bản về Bản nháp trước khi xóa"
        : "Xóa trang nháp này";

  return (
    <header className="space-y-2.5 rounded-2xl border border-line bg-white p-3.5 shadow-sm">
      {/* Hàng 1: Bộ chọn trang, trạng thái, tạo trang, lưu nháp & xuất bản */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          <div className="flex min-w-[230px] flex-1 flex-col sm:max-w-xs">
            <label
              htmlFor="studio-page-select"
              className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-accent"
            >
              EZ Wash Studio · Chọn trang quản trị
            </label>
            <select
              id="studio-page-select"
              value={activePage.id}
              onChange={(e) => onSelectPage(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-line bg-surface-alt px-3 py-1.5 text-sm font-bold text-navy transition-colors focus:border-accent focus:bg-white focus:outline-none"
            >
              {systemPages.length > 0 ? (
                <optgroup label="Trang hệ thống">
                  {systemPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.slug}) — {getStudioPageStatusMeta(p).label}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {customPages.length > 0 ? (
                <optgroup label="Trang mới / Landing Page">
                  {customPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.slug}) — {getStudioPageStatusMeta(p).label}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 self-end pb-1">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            {isDirty ? (
              <span className="inline-flex items-center rounded-full border border-cta/40 bg-cta/10 px-2.5 py-1 text-[11px] font-bold text-navy">
                Chưa lưu thay đổi
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenCreateModal}
            disabled={storageDisabled || isBusy}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent bg-accent-soft px-3.5 text-xs font-extrabold text-navy transition-colors hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-4 shrink-0" aria-hidden="true" />
            Tạo trang mới
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={storageDisabled || isBusy}
            title="Lưu bản nháp lên Supabase (Ctrl+S)"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-navy bg-navy px-3.5 text-xs font-bold text-white transition-colors hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-3.5" aria-hidden="true" />
            )}
            Lưu nháp
          </button>

          <button
            type="button"
            onClick={onPublish}
            disabled={storageDisabled || isBusy}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-cta px-4 text-xs font-extrabold text-navy shadow-xs transition-colors hover:bg-cta-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Rocket className="size-3.5" aria-hidden="true" />
            )}
            Xuất bản
          </button>
        </div>
      </div>

      {/* Hàng 2: Thanh công cụ vận hành đa trang */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {!storageDisabled && !isUnsavedSystemPage ? (
            <a
              href={`/admin/site-builder/preview/${activePage.id}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Mở bản nháp đã lưu ở tab mới để xem toàn màn hình"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-accent-soft/60"
            >
              <Eye className="size-3.5 text-accent" aria-hidden="true" />
              Xem trước
            </a>
          ) : null}

          {canOpenPublic ? (
            <a
              href={activePage.slug}
              target="_blank"
              rel="noopener noreferrer"
              title={`Mở trang thật ${activePage.slug}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-surface-alt"
            >
              <ExternalLink className="size-3.5 text-accent" aria-hidden="true" />
              Mở trang thật
            </a>
          ) : null}

          <button
            type="button"
            onClick={onOpenHistory}
            disabled={storageDisabled || isUnsavedSystemPage || isBusy}
            title={
              isUnsavedSystemPage
                ? "Hãy bấm Lưu nháp lần đầu để tạo bản ghi xem trước và lịch sử"
                : "Xem lịch sử phiên bản đã xuất bản"
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
          >
            <History className="size-3.5 text-accent" aria-hidden="true" />
            Lịch sử
          </button>

          <button
            type="button"
            onClick={onDuplicatePage}
            disabled={storageDisabled || isBusy}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="size-3.5 text-accent" aria-hidden="true" />
            Nhân bản
          </button>

          {activePage.status === "published" ? (
            <button
              type="button"
              onClick={onUnpublish}
              disabled={storageDisabled || isBusy}
              title={
                activePage.page_type === "system"
                  ? "Gỡ xuất bản để quay lại giao diện code gốc ngay lập tức"
                  : "Đưa trang về trạng thái bản nháp"
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {activePage.page_type === "system" ? "Chuyển về giao diện gốc" : "Gỡ xuất bản"}
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-muted transition-colors hover:border-accent hover:text-navy"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Xuất JSON
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Nhập tệp JSON cấu trúc trang"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJsonFile(file);
              if (importInputRef.current) importInputRef.current.value = "";
            }}
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => importInputRef.current?.click()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-muted transition-colors hover:border-accent hover:text-navy disabled:opacity-50"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            Nhập JSON
          </button>

          <button
            type="button"
            disabled={storageDisabled || isBusy || !canDelete}
            title={deleteDisabledTitle}
            onClick={onDeletePage}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:border-line disabled:hover:bg-white"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Xóa
          </button>
        </div>
      </div>
    </header>
  );
}
