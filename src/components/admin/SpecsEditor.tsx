"use client";

import { Plus, Sparkles, Trash2 } from "lucide-react";
import { ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";

export interface SpecRow {
  key: string;
  value: string;
}

export default function SpecsEditor({
  rows,
  suggestedKeys = [],
  onChange,
}: {
  rows: readonly SpecRow[];
  suggestedKeys?: readonly string[];
  onChange: (next: SpecRow[]) => void;
}) {
  function updateRow(idx: number, field: "key" | "value", value: string) {
    onChange(rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  }

  function addRow(key = "") {
    onChange([...rows, { key, value: "" }]);
  }

  function applySuggestions() {
    const existingKeys = new Set(rows.map((r) => r.key.trim().toLowerCase()).filter(Boolean));
    const additions = suggestedKeys
      .filter((k) => !existingKeys.has(k.toLowerCase()))
      .map((k) => ({ key: k, value: "" }));
    if (additions.length > 0) {
      onChange([...rows, ...additions]);
    }
  }

  function removeRow(idx: number) {
    onChange(rows.filter((_, i) => i !== idx));
  }

  const missingSuggestions = suggestedKeys.filter(
    (k) => !rows.some((r) => r.key.trim().toLowerCase() === k.toLowerCase()),
  );

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={ADMIN_LABEL.replace("mb-1.5 ", "")}>Bảng thông số kỹ thuật (specs)</span>
        <div className="flex flex-wrap items-center gap-2">
          {missingSuggestions.length > 0 ? (
            <button type="button" onClick={applySuggestions} className={ADMIN_BTN_SECONDARY}>
              <Sparkles className="size-4 text-cta" aria-hidden="true" />
              Chèn mẫu theo nhóm ({missingSuggestions.length})
            </button>
          ) : null}
          <button type="button" onClick={() => addRow()} className={ADMIN_BTN_SECONDARY}>
            <Plus className="size-4 text-accent" aria-hidden="true" />
            Thêm dòng thông số
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-3 text-xs text-muted">
          Chưa có thông số nào. Nhấn &ldquo;Chèn mẫu theo nhóm&rdquo; để tạo nhanh khung thông số chuẩn hoặc tự thêm từng dòng.
        </p>
      ) : (
        <div className="space-y-2">
          {rows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                value={row.key}
                onChange={(e) => updateRow(idx, "key", e.target.value)}
                placeholder="Tên thông số (vd: Nguồn điện)"
                aria-label={`Tên thông số ${idx + 1}`}
                className={ADMIN_INPUT}
              />
              <input
                value={row.value}
                onChange={(e) => updateRow(idx, "value", e.target.value)}
                placeholder="Giá trị (vd: 1 pha 220V)"
                aria-label={`Giá trị thông số ${idx + 1}`}
                className={ADMIN_INPUT}
              />
              <button
                type="button"
                onClick={() => removeRow(idx)}
                aria-label={`Xóa dòng thông số ${idx + 1}`}
                className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
