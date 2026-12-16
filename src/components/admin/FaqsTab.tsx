"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { deleteContentItemAction, saveFaqAction, type FaqInput } from "@/app/admin/actions/content";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { FaqItem } from "@/types/database";

const FAQ_SCOPES: ReadonlyArray<{ key: FaqInput["scope"]; label: string }> = [
  { key: "home", label: "Trang chủ" },
  { key: "product", label: "Sản phẩm" },
  { key: "shop", label: "Cửa hàng" },
  { key: "reviews", label: "Đánh giá" },
  { key: "contact", label: "Liên hệ" },
];

export default function FaqsTab({
  items, onChange, onFeedback,
}: {
  items: readonly FaqItem[];
  onChange: (next: FaqItem[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [scopeFilter, setScopeFilter] = useState<"all" | FaqInput["scope"]>("all");
  const [editing, setEditing] = useState<FaqItem | "new" | null>(null);
  const [f, setF] = useState<{ scope: FaqInput["scope"]; question: string; answer: string; isActive: boolean; sortOrder: string }>({
    scope: "home", question: "", answer: "", isActive: true, sortOrder: "10",
  });
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function openEditor(faq: FaqItem | "new") {
    setEditing(faq);
    if (faq === "new") {
      setF({ scope: scopeFilter === "all" ? "home" : scopeFilter, question: "", answer: "", isActive: true, sortOrder: String((items.length + 1) * 10) });
    } else {
      const valid = FAQ_SCOPES.some((s) => s.key === faq.scope) ? (faq.scope as FaqInput["scope"]) : "home";
      setF({ scope: valid, question: faq.question, answer: faq.answer, isActive: faq.is_active, sortOrder: String(faq.sort_order) });
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveFaqAction({
        id: editing && editing !== "new" ? editing.id : undefined,
        scope: f.scope, question: f.question, answer: f.answer, is_active: f.isActive,
        sort_order: Math.max(0, Number(f.sortOrder) || 0),
      });
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        const saved = res.data;
        const next = items.some((x) => x.id === saved.id) ? items.map((x) => (x.id === saved.id ? saved : x)) : [...items, saved];
        onChange(next.toSorted((a, b) => a.sort_order - b.sort_order));
        setEditing(null);
      }
    });
  }

  function handleDelete(faq: FaqItem) {
    if (!window.confirm(`Xóa câu hỏi "${faq.question}"?`)) return;
    startTransition(async () => {
      const res = await deleteContentItemAction("faqs", faq.id, faq.scope);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(items.filter((x) => x.id !== faq.id));
    });
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
        <h2 className="text-base font-extrabold text-navy">{editing === "new" ? "Thêm câu hỏi thường gặp" : "Chỉnh sửa câu hỏi"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="faq-scope" className={ADMIN_LABEL}>Hiển thị tại trang</label>
            <select id="faq-scope" value={f.scope} onChange={(e) => set("scope", e.target.value as FaqInput["scope"])} className={ADMIN_INPUT}>
              {FAQ_SCOPES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div><label htmlFor="faq-order" className={ADMIN_LABEL}>Thứ tự</label><input id="faq-order" type="number" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="sm:col-span-2"><label htmlFor="faq-q" className={ADMIN_LABEL}>Câu hỏi *</label><input id="faq-q" required value={f.question} onChange={(e) => set("question", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="sm:col-span-2"><label htmlFor="faq-a" className={ADMIN_LABEL}>Câu trả lời *</label><textarea id="faq-a" required rows={4} value={f.answer} onChange={(e) => set("answer", e.target.value)} className={ADMIN_INPUT} /></div>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy sm:col-span-2">
            <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4 accent-navy" />Hiển thị trên website
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_SECONDARY}>Hủy</button>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}Lưu câu hỏi
          </button>
        </div>
      </form>
    );
  }

  const visible = scopeFilter === "all" ? items : items.filter((i) => i.scope === scopeFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setScopeFilter("all")} className={`min-h-10 rounded-xl px-3 text-xs font-bold ${scopeFilter === "all" ? "bg-navy text-white" : "border border-line bg-white text-navy"}`}>
            Tất cả ({items.length})
          </button>
          {FAQ_SCOPES.map((s) => (
            <button key={s.key} type="button" onClick={() => setScopeFilter(s.key)} className={`min-h-10 rounded-xl px-3 text-xs font-bold ${scopeFilter === s.key ? "bg-navy text-white" : "border border-line bg-white text-navy"}`}>
              {s.label} ({items.filter((i) => i.scope === s.key).length})
            </button>
          ))}
        </div>
        <button type="button" onClick={() => openEditor("new")} className="btn-cta"><Plus className="size-4" aria-hidden="true" />Thêm câu hỏi</button>
      </div>
      <ul className="space-y-3">
        {visible.map((faq) => (
          <li key={faq.id} className={`${ADMIN_CARD} flex items-start justify-between gap-3`}>
            <div>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-navy">{FAQ_SCOPES.find((s) => s.key === faq.scope)?.label ?? faq.scope}</span>
              <p className="mt-1.5 font-bold text-navy">{faq.question}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{faq.answer}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button type="button" onClick={() => openEditor(faq)} aria-label={`Sửa câu hỏi ${faq.question}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft"><Pencil className="size-4" aria-hidden="true" /></button>
              <button type="button" disabled={isPending} onClick={() => handleDelete(faq)} aria-label={`Xóa câu hỏi ${faq.question}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"><Trash2 className="size-4" aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
