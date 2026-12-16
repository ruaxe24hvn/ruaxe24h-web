"use client";

import { Check } from "lucide-react";
import type { PricingPackage } from "@/types/database";

export interface ConfiguratorPackagesProps {
  packages: readonly PricingPackage[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function ConfiguratorPackages({ packages, selectedId, onSelect }: ConfiguratorPackagesProps) {
  return (
    <div className="mt-10 grid gap-5 md:grid-cols-3">
      {packages.map((pkg) => {
        const active = selectedId === pkg.id;
        return (
          <button
            key={pkg.id}
            type="button"
            onClick={() => onSelect(pkg.id)}
            aria-pressed={active}
            className={`flex flex-col rounded-2xl border p-6 text-left transition-colors duration-200 ${
              active ? "border-navy bg-navy text-white shadow-md" : "border-line bg-white text-ink hover:border-accent"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${active ? "text-accent" : "text-muted"}`}>
                {pkg.badge || (pkg.is_popular ? "Phổ biến" : "Gói cấu hình")}
              </span>
              {active ? <Check className="size-5 text-cta" aria-hidden="true" /> : null}
            </div>
            <h3 className="mt-2 text-xl font-extrabold">{pkg.name}</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-1">
              {pkg.prefix ? <span className={`text-xs ${active ? "text-slate-300" : "text-muted"}`}>{pkg.prefix}</span> : null}
              <span className={`text-2xl font-extrabold ${active ? "text-cta" : "text-navy"}`}>{pkg.price_label}</span>
              <span className={`text-xs ${active ? "text-slate-300" : "text-muted"}`}>{pkg.unit}</span>
            </p>
            {pkg.description ? <p className={`mt-2 text-sm ${active ? "text-slate-200" : "text-muted"}`}>{pkg.description}</p> : null}
            {pkg.features?.length ? (
              <ul className="mt-4 space-y-1.5 text-xs">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className={`mt-0.5 size-3.5 shrink-0 ${active ? "text-accent" : "text-navy"}`} aria-hidden="true" />
                    <span className={active ? "text-slate-100" : "text-ink"}>{f}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
