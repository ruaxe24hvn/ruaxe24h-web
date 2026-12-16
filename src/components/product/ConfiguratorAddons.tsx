"use client";

import { Check } from "lucide-react";
import { ADDON_GROUPS, resolveAddonGroup, type AddonGroup } from "@/lib/page-helpers";
import type { PricingAddon } from "@/types/database";

export interface ConfiguratorAddonsProps {
  addons: readonly PricingAddon[];
  activeGroup: AddonGroup;
  selectedIds: ReadonlySet<string>;
  onGroupChange: (group: AddonGroup) => void;
  onToggle: (id: string) => void;
}

export default function ConfiguratorAddons({
  addons,
  activeGroup,
  selectedIds,
  onGroupChange,
  onToggle,
}: ConfiguratorAddonsProps) {
  if (addons.length === 0) return null;

  const visibleAddons =
    activeGroup === "Tất cả" ? addons : addons.filter((a) => resolveAddonGroup(a) === activeGroup);

  return (
    <div className="mt-8 rounded-3xl border border-line bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-extrabold uppercase text-navy">Tùy chọn nâng cấp thêm</h3>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Nhóm tùy chọn thêm">
          {ADDON_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={activeGroup === group}
              onClick={() => onGroupChange(group)}
              className={`min-h-11 rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 ${
                activeGroup === group ? "bg-navy text-white" : "bg-surface-alt text-navy hover:bg-accent-soft"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {visibleAddons.length > 0 ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleAddons.map((addon) => {
            const checked = selectedIds.has(addon.id);
            const isCustom = addon.price === 0 || addon.price === null;
            return (
              <button
                key={addon.id}
                type="button"
                onClick={() => onToggle(addon.id)}
                aria-pressed={checked}
                className={`flex min-h-16 items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors duration-200 ${
                  checked ? "border-accent bg-accent-soft/50" : "border-line bg-surface-alt hover:border-accent/60"
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-navy">{addon.name}</p>
                  {addon.description ? <p className="mt-0.5 text-xs text-muted">{addon.description}</p> : null}
                  <p className="mt-1 text-xs font-bold text-navy-light">
                    {isCustom ? "Liên hệ báo giá" : addon.price_label}
                    {addon.unit ? ` ${addon.unit}` : ""}
                  </p>
                </div>
                <span
                  className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border ${
                    checked ? "border-navy bg-navy text-white" : "border-slate-300 bg-white"
                  }`}
                >
                  {checked ? <Check className="size-3.5" aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-5 text-sm text-muted">Chưa có tùy chọn nào trong nhóm {activeGroup}.</p>
      )}
    </div>
  );
}
