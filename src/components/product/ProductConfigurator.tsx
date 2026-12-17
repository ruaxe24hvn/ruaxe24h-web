"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Minus, Plus, SlidersHorizontal } from "lucide-react";
import ConfiguratorAddons from "@/components/product/ConfiguratorAddons";
import ConfiguratorPackages from "@/components/product/ConfiguratorPackages";
import { formatVnd, QUOTE_PREFILL_KEY, type AddonGroup } from "@/lib/page-helpers";
import type { PricingAddon, PricingPackage } from "@/types/database";

export interface ProductConfiguratorProps {
  packages: readonly PricingPackage[];
  addons: readonly PricingAddon[];
}

export default function ProductConfigurator({ packages, addons }: ProductConfiguratorProps) {
  const router = useRouter();
  const defaultPkg = packages.find((p) => p.is_popular) ?? packages[0] ?? null;
  const [selectedPkgId, setSelectedPkgId] = useState<string>(defaultPkg?.id ?? "");
  const [selectedAddonIds, setSelectedAddonIds] = useState<Set<string>>(() => new Set());
  const [activeGroup, setActiveGroup] = useState<AddonGroup>("Tất cả");
  const [quantity, setQuantity] = useState<number>(1);

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) ?? packages[0] ?? null;
  const selectedAddons = addons.filter((a) => selectedAddonIds.has(a.id));

  const pkgCustom = !selectedPkg || selectedPkg.price === null || selectedPkg.price <= 0;
  let pricedTotal = pkgCustom ? 0 : (selectedPkg.price ?? 0) * quantity;
  let hasCustomQuote = pkgCustom;

  for (const addon of selectedAddons) {
    if (addon.price === null || addon.price <= 0) {
      hasCustomQuote = true;
    } else {
      const perMachine = Boolean(addon.unit?.toLowerCase().includes("máy"));
      pricedTotal += addon.price * (perMachine ? quantity : 1);
    }
  }

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleRequestQuote() {
    const addonNames = selectedAddons.map((a) => `${a.name} (${a.price_label})`);
    const estimateText = hasCustomQuote
      ? pricedTotal > 0 ? `Liên hệ báo giá (phần đã định giá: ${formatVnd(pricedTotal)})` : "Liên hệ báo giá"
      : formatVnd(pricedTotal);

    const note = [
      `Gói cấu hình: ${selectedPkg?.name ?? "Tùy chỉnh"}`,
      `Số lượng: ${quantity} máy`,
      addonNames.length > 0 ? `Tùy chọn thêm: ${addonNames.join(", ")}` : "Không chọn tùy chọn thêm",
      `Tạm tính: ${estimateText}`,
    ].join(" | ");

    const payload = {
      source: "product_configurator",
      package: selectedPkg ? { id: selectedPkg.id, name: selectedPkg.name, price: selectedPkg.price } : null,
      quantity,
      addons: selectedAddons.map((a) => ({ id: a.id, name: a.name, price: a.price, unit: a.unit })),
      pricedTotal,
      hasCustomQuote,
      budget: estimateText,
    };

    try {
      sessionStorage.setItem(QUOTE_PREFILL_KEY, JSON.stringify({ note, payload }));
    } catch {
      // Bỏ qua khi trình duyệt chặn sessionStorage.
    }
    router.push("/lien-he#form-lien-he");
  }

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <SlidersHorizontal className="size-4 text-accent" aria-hidden="true" />
            Tự chọn cấu hình theo nhu cầu
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            CẤU HÌNH BỘ ĐIỀU KHIỂN & TÙY CHỌN THÊM
          </h2>
        </div>

        <ConfiguratorPackages packages={packages} selectedId={selectedPkg?.id ?? ""} onSelect={setSelectedPkgId} />

        <ConfiguratorAddons
          addons={addons}
          activeGroup={activeGroup}
          selectedIds={selectedAddonIds}
          onGroupChange={setActiveGroup}
          onToggle={toggleAddon}
        />

        <div className="mt-6 flex flex-col items-stretch justify-between gap-6 rounded-3xl bg-navy p-6 text-white shadow-md md:flex-row md:items-center md:p-8">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Số lượng máy</p>
              <div className="mt-2 inline-flex items-center rounded-xl border border-white/20 bg-navy-light p-1">
                <button type="button" aria-label="Giảm số lượng máy" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="tap-target rounded-lg text-white hover:bg-navy">
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <span className="min-w-12 text-center text-base font-extrabold">{quantity}</span>
                <button type="button" aria-label="Tăng số lượng máy" onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="tap-target rounded-lg text-white hover:bg-navy">
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Tạm tính cấu hình</p>
              <p className="mt-1 text-2xl font-extrabold text-cta md:text-3xl">
                {hasCustomQuote ? "Liên hệ báo giá" : formatVnd(pricedTotal)}
              </p>
              {hasCustomQuote && pricedTotal > 0 ? (
                <p className="mt-0.5 text-xs text-slate-300">Phần hạng mục đã có giá: {formatVnd(pricedTotal)}</p>
              ) : null}
            </div>
          </div>

          <button type="button" onClick={handleRequestQuote} className="btn-cta shrink-0">
            Nhận báo giá chi tiết
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
