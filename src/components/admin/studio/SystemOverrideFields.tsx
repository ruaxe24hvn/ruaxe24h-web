"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";
import { ADMIN_INPUT } from "@/lib/admin-helpers";
import { pickSection } from "@/lib/page-helpers";
import {
  getSystemSectionDefaultData,
  resolveHomeModelsData,
  resolveHomePricingData,
  resolvePrivacyPolicyTermsData,
  resolveShopHeroData,
  resolveShopOrderStepsData,
  resolveWarrantyPolicyTermsData,
} from "@/lib/studio/system-defaults";
import {
  isOverrideItemArray,
  isStringArray,
  type StudioOverrideItem,
  type StudioSystemData,
  type SystemFieldDef,
  type SystemListConfig,
  type SystemSectionKey,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

const COMPACT_INPUT =
  "min-h-10 w-full rounded-xl border border-line bg-white px-3 py-1.5 text-sm text-ink placeholder:text-slate-400 transition-colors focus:border-accent focus:outline-none";

function deepCloneItems(items: readonly StudioOverrideItem[]): StudioOverrideItem[] {
  return JSON.parse(JSON.stringify(items)) as StudioOverrideItem[];
}

function moveArrayItem<T>(arr: readonly T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= arr.length) return [...arr];
  const next = [...arr];
  const [moved] = next.splice(index, 1);
  if (moved !== undefined) next.splice(target, 0, moved);
  return next;
}

/** Đọc mảng mặc định gốc (có giữ tương thích với các key phẳng cũ nếu từng lưu). */
export function getInitialListItems(
  sectionKey: SystemSectionKey,
  overrideKey: string,
  systemData: StudioSystemData,
  overrides: SystemSectionOverrides,
): { defaultItems: StudioOverrideItem[]; effectiveItems: StudioOverrideItem[]; isOverridden: boolean } {
  const defaults = getSystemSectionDefaultData(sectionKey, systemData);
  const rawDefault = defaults[overrideKey];
  const defaultItems: StudioOverrideItem[] = isOverrideItemArray(rawDefault)
    ? deepCloneItems(rawDefault)
    : [];

  const rawOverride = overrides[overrideKey];
  if (isOverrideItemArray(rawOverride) && rawOverride.length > 0) {
    return {
      defaultItems,
      effectiveItems: deepCloneItems(rawOverride),
      isOverridden: true,
    };
  }

  let legacyResolved: StudioOverrideItem[] | null = null;
  if (sectionKey === "home.models" && overrideKey === "cards") {
    legacyResolved = resolveHomeModelsData(
      systemData.homeSections ? pickSection(systemData.homeSections, "home", "models") : undefined,
      overrides,
    ).cards as StudioOverrideItem[];
  } else if (sectionKey === "home.pricing" && overrideKey === "cards") {
    legacyResolved = resolveHomePricingData(systemData.settings, overrides).cards as StudioOverrideItem[];
  } else if (sectionKey === "shop.hero" && overrideKey === "highlights") {
    legacyResolved = resolveShopHeroData(overrides).highlights as StudioOverrideItem[];
  } else if (sectionKey === "shop.order_steps" && overrideKey === "steps") {
    legacyResolved = resolveShopOrderStepsData(overrides).steps as StudioOverrideItem[];
  } else if (sectionKey === "policy_warranty.terms" && overrideKey === "clauses") {
    legacyResolved = resolveWarrantyPolicyTermsData(systemData.settings, overrides).clauses as StudioOverrideItem[];
  } else if (sectionKey === "policy_privacy.terms" && overrideKey === "clauses") {
    legacyResolved = resolvePrivacyPolicyTermsData(systemData.settings, overrides).clauses as StudioOverrideItem[];
  }

  return {
    defaultItems,
    effectiveItems: legacyResolved ? deepCloneItems(legacyResolved) : deepCloneItems(defaultItems),
    isOverridden: false,
  };
}

interface SystemFieldInputProps {
  id: string;
  field: SystemFieldDef;
  value: unknown;
  isOverridden: boolean;
  onChange: (nextVal: string | number | boolean | string[]) => void;
  onReset?: () => void;
}

export function SystemFieldInput({
  id,
  field,
  value,
  isOverridden,
  onChange,
  onReset,
}: SystemFieldInputProps) {
  if (field.type === "image") {
    const strVal = typeof value === "string" ? value : "";
    return (
      <div className="space-y-1.5">
        {isOverridden && onReset ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Khôi phục ảnh gốc
            </button>
          </div>
        ) : null}
        <ImageUploader
          label={field.label}
          value={strVal}
          onChange={(nextUrl) => onChange(nextUrl)}
          folder={field.folder || "ruaxe24h/studio"}
          aspectClass={field.aspectClass || "aspect-[4/3]"}
          hint={field.hint || "Chọn ảnh mới hoặc khôi phục để dùng lại ảnh mặc định gốc."}
        />
      </div>
    );
  }

  if (field.type === "boolean") {
    const checked = Boolean(value);
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
        <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-xs font-bold text-navy">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="size-4 accent-navy"
          />
          <span>{field.label}</span>
        </label>
        {isOverridden && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Mặc định
          </button>
        ) : null}
      </div>
    );
  }

  if (field.type === "number") {
    const numVal = typeof value === "number" && Number.isFinite(value) ? value : 0;
    return (
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-xs font-bold text-navy">
            {field.label}
          </label>
          {isOverridden && onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Mặc định
            </button>
          ) : null}
        </div>
        <input
          id={id}
          type="number"
          min={field.min}
          max={field.max}
          value={numVal}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isFinite(parsed)) return;
            const clamped =
              field.min !== undefined && parsed < field.min
                ? field.min
                : field.max !== undefined && parsed > field.max
                  ? field.max
                  : parsed;
            onChange(clamped);
          }}
          className={COMPACT_INPUT}
        />
        {field.hint ? (
          <p className="mt-1 text-[11px] leading-relaxed text-muted">{field.hint}</p>
        ) : null}
      </div>
    );
  }

  if (field.type === "string_list") {
    const lines = isStringArray(value) ? value : [];
    return (
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-xs font-bold text-navy">
            {field.label}
          </label>
          {isOverridden && onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Mặc định
            </button>
          ) : null}
        </div>
        <textarea
          id={id}
          rows={field.rows ?? 4}
          value={lines.join("\n")}
          onChange={(e) =>
            onChange(
              e.target.value
                .split("\n")
                .map((line) => line.replace(/^[-•]\s*/, "")),
            )
          }
          placeholder="Nhập mỗi ý trên một dòng"
          className={ADMIN_INPUT}
        />
        <p className="mt-1 text-[11px] text-muted">Mỗi dòng tương ứng 1 ý gạch đầu dòng.</p>
      </div>
    );
  }

  const strVal = typeof value === "string" ? value : "";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-navy">
          {field.label}
        </label>
        {isOverridden && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Mặc định
          </button>
        ) : null}
      </div>
      {field.type === "textarea" ? (
        <textarea
          id={id}
          rows={field.rows ?? 3}
          value={strVal}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Xóa trắng để tự dùng lại nội dung gốc"}
          className={ADMIN_INPUT}
        />
      ) : (
        <input
          id={id}
          value={strVal}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Xóa trắng để tự dùng lại nội dung gốc"}
          className={field.type === "href" ? `${COMPACT_INPUT} font-mono text-xs` : COMPACT_INPUT}
        />
      )}
      {isOverridden && strVal.trim().length === 0 ? (
        <p className="mt-1 text-[11px] text-amber-700">
          Ô đang trống — ngoài trang công khai sẽ tự giữ nguyên nội dung gốc.
        </p>
      ) : field.hint ? (
        <p className="mt-1 text-[11px] leading-relaxed text-muted">{field.hint}</p>
      ) : null}
    </div>
  );
}

interface SystemListAccordionEditorProps {
  sectionKey: SystemSectionKey;
  groupKey: string;
  list: SystemListConfig;
  defaultItems: StudioOverrideItem[];
  items: StudioOverrideItem[];
  isOverridden: boolean;
  initialExpandedIndex: number;
  onUpdateItems: (nextItems: StudioOverrideItem[] | null) => void;
}

export function SystemListAccordionEditor({
  sectionKey,
  groupKey,
  list,
  defaultItems,
  items,
  isOverridden,
  initialExpandedIndex,
  onUpdateItems,
}: SystemListAccordionEditorProps) {
  const safeInitial =
    items.length === 0 ? -1 : Math.min(Math.max(0, initialExpandedIndex), items.length - 1);
  const [expandedIndex, setExpandedIndex] = useState<number>(safeInitial);

  const minItems = list.minItems ?? 1;
  const maxItems = list.maxItems ?? 12;

  function handleAdd() {
    if (items.length >= maxItems) return;
    const copy = JSON.parse(JSON.stringify(list.newItemTemplate)) as StudioOverrideItem;
    const next = [...items, copy];
    onUpdateItems(next);
    setExpandedIndex(next.length - 1);
  }

  function handleMove(idx: number, dir: "up" | "down") {
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= items.length) return;
    onUpdateItems(moveArrayItem(items, idx, dir));
    if (expandedIndex === idx) setExpandedIndex(target);
    else if (expandedIndex === target) setExpandedIndex(idx);
  }

  function handleDelete(idx: number) {
    if (items.length <= minItems) return;
    const next = items.filter((_, i) => i !== idx);
    onUpdateItems(next);
    setExpandedIndex((prev) => {
      if (next.length === 0) return -1;
      if (prev === idx) return Math.min(idx, next.length - 1);
      if (prev > idx) return prev - 1;
      return prev;
    });
  }

  function handleResetItem(idx: number) {
    const defItem = defaultItems[idx];
    if (!defItem) return;
    const next = items.map((it, i) =>
      i === idx ? (JSON.parse(JSON.stringify(defItem)) as StudioOverrideItem) : it,
    );
    onUpdateItems(next);
  }

  function handleUpdateField(
    idx: number,
    fieldKey: string,
    val: string | number | boolean | string[],
  ) {
    const next = items.map((it, i) => (i === idx ? { ...it, [fieldKey]: val } : it));
    onUpdateItems(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-navy">
          Danh sách ({items.length} {list.itemLabel})
        </p>
        <div className="flex items-center gap-1.5">
          {isOverridden ? (
            <button
              type="button"
              onClick={() => onUpdateItems(null)}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-white px-2 text-[11px] font-bold text-accent hover:bg-accent-soft"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Gốc
            </button>
          ) : null}
          <button
            type="button"
            disabled={items.length >= maxItems}
            onClick={handleAdd}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-navy px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Thêm {list.itemLabel}
          </button>
        </div>
      </div>

      {!isOverridden ? (
        <p className="rounded-xl border border-accent/30 bg-accent-soft/60 px-3 py-2 text-[11px] leading-relaxed text-navy">
          Đang hiển thị sẵn nội dung mặc định gốc. Sửa bất kỳ mục nào để lưu bản tùy chỉnh vào nháp.
        </p>
      ) : null}

      <div className="space-y-2">
        {items.map((item, idx) => {
          const isOpen = expandedIndex === idx;
          const rawTitle = item[list.titleField];
          const displayTitle =
            typeof rawTitle === "string" && rawTitle.trim()
              ? rawTitle.trim()
              : `${list.itemLabel} #${idx + 1}`;
          const rawSub = list.subtitleField ? item[list.subtitleField] : undefined;
          const displaySub = typeof rawSub === "string" ? rawSub.trim() : "";
          const defItem = defaultItems[idx];
          const itemModified =
            Boolean(defItem) && JSON.stringify(item) !== JSON.stringify(defItem);

          return (
            <div
              key={`${groupKey}-${idx}`}
              className={`overflow-hidden rounded-xl border transition-colors ${
                isOpen ? "border-[#0095E8] bg-white shadow-2xs" : "border-line bg-surface-alt"
              }`}
            >
              <div className="flex items-center gap-1 px-2.5 py-2">
                <button
                  type="button"
                  onClick={() => setExpandedIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-navy/10 font-mono text-[10px] font-extrabold text-navy">
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-extrabold text-navy">
                      {displayTitle}
                    </span>
                    {displaySub ? (
                      <span className="block truncate text-[10px] font-semibold text-muted">
                        {displaySub}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-180 text-[#0095E8]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, "up")}
                    aria-label="Đưa mục lên"
                    className="rounded p-1 text-navy hover:bg-white disabled:opacity-30"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx >= items.length - 1}
                    onClick={() => handleMove(idx, "down")}
                    aria-label="Đưa mục xuống"
                    className="rounded p-1 text-navy hover:bg-white disabled:opacity-30"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={items.length <= minItems}
                    onClick={() => handleDelete(idx)}
                    aria-label="Xóa mục"
                    className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              {isOpen ? (
                <div className="space-y-3 border-t border-line bg-surface-alt/40 p-3">
                  {list.itemFields.map((field) => (
                    <SystemFieldInput
                      key={field.key}
                      id={`sys-${sectionKey.replace(/\./g, "-")}-${groupKey}-${idx}-${field.key}`}
                      field={field}
                      value={item[field.key]}
                      isOverridden={false}
                      onChange={(val) => handleUpdateField(idx, field.key, val)}
                    />
                  ))}
                  {itemModified ? (
                    <button
                      type="button"
                      onClick={() => handleResetItem(idx)}
                      className="inline-flex min-h-8 w-full items-center justify-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
                    >
                      <RotateCcw className="size-3" aria-hidden="true" />
                      Khôi phục mặc định mục này
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
