"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  formatProductPrice,
  getProductSku,
  getShopCategoryDef,
  getWarrantyMonths,
  isPricedProduct,
  resolveShopCategory,
  saveProductInquiryPrefill,
} from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export default function ShopProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const cat = getShopCategoryDef(resolveShopCategory(product));
  const sku = getProductSku(product);
  const warranty = getWarrantyMonths(product);
  const priced = isPricedProduct(product);
  const topSpecs = product.specs
    ? Object.entries(product.specs)
        .filter(([k, v]) => k.trim() !== "" && v !== null && String(v).trim() !== "")
        .slice(0, 2)
    : [];

  function handleQuickInquiry() {
    saveProductInquiryPrefill(product, 1);
    router.push("/lien-he#form-lien-he");
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <Link href={`/cua-hang/${product.slug}`} className="relative block">
        <SmartImage
          publicId={product.image_public_id}
          alt={product.name}
          aspectClass="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {product.is_new || product.is_featured ? (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.is_new ? (
              <span className="rounded-full bg-cta px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-navy shadow-sm">
                Mới
              </span>
            ) : null}
            {product.is_featured ? (
              <span className="rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
                Bán chạy
              </span>
            ) : null}
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-accent-soft px-2.5 py-1 font-bold text-navy">{cat.shortLabel}</span>
          <span className="font-mono font-semibold text-muted">SKU: {sku}</span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-snug text-navy">
          <Link href={`/cua-hang/${product.slug}`} className="hover:text-cta-hover">
            {product.name}
          </Link>
        </h3>

        {product.short_desc ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{product.short_desc}</p>
        ) : null}

        {topSpecs.length > 0 ? (
          <dl className="mt-3 grid gap-1.5 rounded-xl bg-surface-alt px-3 py-2.5 text-xs">
            {topSpecs.map(([key, val]) => (
              <div key={key} className="flex items-baseline justify-between gap-2">
                <dt className="truncate font-medium text-muted">{key}</dt>
                <dd className="shrink-0 font-bold text-navy">{String(val)}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <span className="flex-1" />

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-base font-extrabold text-navy">{formatProductPrice(product)}</span>
          {warranty > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              <ShieldCheck className="size-3.5 text-accent" aria-hidden="true" />
              BH {warranty} tháng
            </span>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={`/cua-hang/${product.slug}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-sm font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-surface-alt"
          >
            Xem chi tiết
          </Link>
          <button
            type="button"
            onClick={handleQuickInquiry}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-cta px-3 text-sm font-bold text-navy transition-colors duration-200 hover:bg-cta-hover"
          >
            {priced ? "Đặt mua" : "Nhận báo giá"}
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}
