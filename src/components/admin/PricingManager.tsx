"use client";

import { useState } from "react";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import PricingAddonsTab from "@/components/admin/PricingAddonsTab";
import PricingPackagesTab from "@/components/admin/PricingPackagesTab";
import type { PricingAddon, PricingPackage } from "@/types/database";

export default function PricingManager({
  initialPackages,
  initialAddons,
}: {
  initialPackages: readonly PricingPackage[];
  initialAddons: readonly PricingAddon[];
}) {
  const [tab, setTab] = useState<"packages" | "addons">("packages");
  const [packages, setPackages] = useState<PricingPackage[]>([...initialPackages]);
  const [addons, setAddons] = useState<PricingAddon[]>([...initialAddons]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Quản lý gói và tùy chọn giá">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "packages"}
          onClick={() => { setTab("packages"); setFeedback(null); }}
          className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
            tab === "packages" ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"
          }`}
        >
          Gói cấu hình ({packages.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "addons"}
          onClick={() => { setTab("addons"); setFeedback(null); }}
          className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
            tab === "addons" ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"
          }`}
        >
          Tùy chọn mua thêm ({addons.length})
        </button>
      </div>

      <AdminFeedback feedback={feedback} />

      {tab === "packages" ? (
        <PricingPackagesTab packages={packages} onChange={setPackages} onFeedback={setFeedback} />
      ) : (
        <PricingAddonsTab addons={addons} onChange={setAddons} onFeedback={setFeedback} />
      )}
    </div>
  );
}
