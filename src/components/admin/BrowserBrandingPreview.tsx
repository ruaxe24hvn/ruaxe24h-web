"use client";

import Image from "next/image";
import { useState } from "react";
import { Globe, Lock, Plus, Search, X } from "lucide-react";
import {
  DEFAULT_TITLE_SUFFIX,
  normalizeTitleTemplate,
  resolveMediaUrl,
} from "@/lib/site-meta";

interface BrowserBrandingPreviewProps {
  brandName: string;
  brandTagline: string;
  siteTitle: string;
  siteTitleTemplate: string;
  siteDescription: string;
  faviconPublicId: string;
}

function FaviconImg({
  src,
  size,
  className,
}: {
  src: string;
  size: number;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = failed ? "/favicon.ico" : src;

  return (
    <Image
      src={resolvedSrc}
      alt="Biểu tượng favicon xem trước"
      width={size}
      height={size}
      unoptimized
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function BrowserBrandingPreview({
  brandName,
  brandTagline,
  siteTitle,
  siteTitleTemplate,
  siteDescription,
  faviconPublicId,
}: BrowserBrandingPreviewProps) {
  const fullName = `${brandName} ${brandTagline}`.trim() || "Rửa xe 24h by EZ Wash";
  const effectiveTitle = siteTitle.trim() || `${fullName} | ${DEFAULT_TITLE_SUFFIX}`;
  const effectiveTemplate = normalizeTitleTemplate(siteTitleTemplate, fullName);
  const sampleSubTitle = effectiveTemplate.replace("%s", "Sản phẩm");
  const effectiveDesc =
    siteDescription.trim() ||
    "Giải pháp trọn bộ cho điểm rửa xe tự phục vụ: bộ điều khiển BlinkPay thanh toán QR, máy rửa cao áp, bọt tuyết, máy hút bụi.";
  const faviconHref = resolveMediaUrl(
    faviconPublicId,
    "/favicon.ico",
    "f_png,q_auto,w_64,h_64,c_fill",
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="overflow-hidden rounded-2xl border border-line bg-slate-100">
        <div className="flex items-center gap-2 border-b border-line bg-slate-200/80 px-3 pt-2">
          <div className="flex items-center gap-1.5 pb-2 pr-1">
            <span className="size-2.5 rounded-full bg-red-400" aria-hidden="true" />
            <span className="size-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          </div>
          <div className="flex max-w-[260px] flex-1 items-center gap-2 rounded-t-xl border border-b-0 border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy">
            <FaviconImg
              key={`tab-${faviconHref}`}
              src={faviconHref}
              size={16}
              className="size-4 shrink-0 rounded-sm object-cover"
            />
            <span className="truncate">{effectiveTitle}</span>
            <X className="ml-auto size-3 shrink-0 text-slate-400" aria-hidden="true" />
          </div>
          <Plus className="mb-1.5 size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2">
          <div className="flex flex-1 items-center gap-1.5 rounded-full border border-line bg-surface-alt px-3 py-1 text-xs text-muted">
            <Lock className="size-3 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="truncate">https://ruaxe24h.vn</span>
          </div>
        </div>
        <div className="border-t border-line bg-white px-4 py-3 text-xs text-muted">
          <p className="font-semibold text-navy">Xem trước mẫu tiêu đề trang con:</p>
          <p className="mt-0.5 truncate">{sampleSubTitle}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
          <Search className="size-3.5 text-accent" aria-hidden="true" />
          Xem trước trên Google Search
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface-alt">
              <FaviconImg
                key={`serp-${faviconHref}`}
                src={faviconHref}
                size={20}
                className="size-5 object-cover"
              />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-navy">{fullName}</p>
              <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                <Globe className="size-3 shrink-0" aria-hidden="true" />
                https://ruaxe24h.vn
              </p>
            </div>
          </div>
          <p className="line-clamp-1 text-base font-semibold text-[#1a0dab]">
            {effectiveTitle}
          </p>
          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
            {effectiveDesc}
          </p>
        </div>
      </div>
    </div>
  );
}
