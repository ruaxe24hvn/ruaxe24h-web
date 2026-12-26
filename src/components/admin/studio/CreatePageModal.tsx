"use client";

import { useState, useTransition, type FormEvent } from "react";
import { FilePlus2, Loader2, X } from "lucide-react";
import { createStudioPageAction } from "@/app/admin/actions/studio";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { normalizeStudioSlug, type StudioPageRecord } from "@/lib/studio/schema";
import { STUDIO_TEMPLATES, type StudioTemplateId } from "@/lib/studio/templates";

interface CreatePageModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (page: StudioPageRecord) => void;
}

export default function CreatePageModal({ open, onClose, onCreated }: CreatePageModalProps) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [templateId, setTemplateId] = useState<StudioTemplateId>("sales_landing");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!open) return null;

  function resetAndClose() {
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setTemplateId("sales_landing");
    setFeedback(null);
    onClose();
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(normalizeStudioSlug(val));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const trimmedTitle = title.trim();
    const normalizedSlug = normalizeStudioSlug(slug || trimmedTitle);

    if (!trimmedTitle) {
      setFeedback({ ok: false, message: "Vui lòng nhập tiêu đề trang." });
      return;
    }
    if (!normalizedSlug || normalizedSlug === "/") {
      setFeedback({ ok: false, message: "Vui lòng nhập đường dẫn slug hợp lệ (ví dụ: /uu-dai-blinkpay)." });
      return;
    }

    startTransition(async () => {
      const res = await createStudioPageAction({
        title: trimmedTitle,
        slug: normalizedSlug,
        templateId,
      });

      if (!res.ok || !res.data) {
        setFeedback({ ok: false, message: res.message });
        return;
      }

      onCreated(res.data);
      resetAndClose();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-studio-page-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Đóng hộp thoại tạo trang"
        onClick={resetAndClose}
        className="absolute inset-0 bg-navy/60"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-alt px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-navy text-cta">
              <FilePlus2 className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="create-studio-page-title" className="text-base font-extrabold text-navy">
                Tạo trang mới trong Studio
              </h2>
              <p className="text-xs text-muted">
                Trang tạo ở trạng thái Bản nháp, sẵn sàng chỉnh sửa trước khi xuất bản.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Đóng"
            className="inline-flex size-9 items-center justify-center rounded-xl text-muted hover:bg-white hover:text-navy"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <AdminFeedback feedback={feedback} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-page-title" className={ADMIN_LABEL}>
                Tiêu đề trang
              </label>
              <input
                id="new-page-title"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ưu đãi lắp đặt BlinkPay"
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="new-page-slug" className={ADMIN_LABEL}>
                Đường dẫn (Slug tự chuẩn hóa)
              </label>
              <input
                id="new-page-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                onBlur={() => setSlug((prev) => normalizeStudioSlug(prev))}
                placeholder="/uu-dai-blinkpay"
                className={`${ADMIN_INPUT} font-mono text-xs`}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className={ADMIN_LABEL}>Chọn mẫu khởi tạo nhanh</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {STUDIO_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    aria-pressed={selected}
                    className={`flex flex-col rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-[#0095E8] bg-accent-soft ring-1 ring-[#0095E8]/40"
                        : "border-line bg-surface-alt hover:border-accent/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-navy">{tpl.name}</span>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-accent shadow-xs">
                        {tpl.blockCount} khối
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
            <button type="button" onClick={resetAndClose} className={ADMIN_BTN_SECONDARY}>
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn-cta text-sm disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <FilePlus2 className="size-4" aria-hidden="true" />
              )}
              {isPending ? "Đang tạo trang..." : "Tạo trang nháp"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
