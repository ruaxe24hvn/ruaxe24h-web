"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  formatProductPrice,
  getProductSku,
  isPricedProduct,
  saveProductInquiryPrefill,
} from "@/lib/shop-helpers";
import { getShopNewArrivalsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Product } from "@/types/database";

export interface ShopNewArrivalsProps {
  products: readonly Product[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

export default function ShopNewArrivals({
  products,
  overrides,
  onSelectField,
  activeField,
  isStudioPreview = false,
}: ShopNewArrivalsProps) {
  const router = useRouter();
  const arrivals = products.filter((p) => Boolean(p.is_new)).slice(0, 4);

  const data = mergeSectionData(getShopNewArrivalsDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const buttonsAttr = studioEditAttr(onSelectField, "buttons", activeField);

  if (arrivals.length === 0) {
    if (!isStudioPreview) return null;
    return (
      <div className="bg-surface-alt py-14 md:py-20">
        <div className="container-site">
          <div
            className={`max-w-2xl ${headerAttr.className}`}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Sparkles className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          </div>
          <p className="mt-6 rounded-2xl border border-dashed border-accent/50 bg-white p-6 text-center text-sm text-muted">
            Chưa có sản phẩm đánh dấu Mới (`is_new = true`) trong bảng <code className="font-mono text-xs">products</code>. Khối này sẽ tự ẩn ngoài trang công khai cho đến khi có sản phẩm mới.
          </p>
        </div>
      </div>
    );
  }

  function handleQuickInquiry(product: Product) {
    saveProductInquiryPrefill(product, 1);
    router.push("/lien-he#form-lien-he");
  }

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          className={`max-w-2xl ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Sparkles className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
        </div>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {arrivals.map((product) => {
            const priced = isPricedProduct(product);
            return (
              <li
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <Link href={`/cua-hang/${product.slug}`} className="relative block">
                  <SmartImage
                    publicId={product.image_public_id}
                    alt={product.name}
                    aspectClass="aspect-[4/3]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full bg-cta px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-navy shadow-sm ${buttonsAttr.className}`}
                    onClick={buttonsAttr.onClick}
                    title={buttonsAttr.title}
                    data-studio-field={buttonsAttr["data-studio-field"]}
                  >
                    {data.badgeLabel}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-xs text-muted">SKU: {getProductSku(product)}</p>
                  <h3 className="mt-1 text-base font-extrabold text-navy">
                    <Link href={`/cua-hang/${product.slug}`} className="hover:text-cta-hover">
                      {product.name}
                    </Link>
                  </h3>
                  {product.short_desc ? (
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted md:text-sm">
                      {product.short_desc}
                    </p>
                  ) : (
                    <span className="flex-1" />
                  )}
                  <p className="mt-4 text-base font-extrabold text-navy">{formatProductPrice(product)}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      href={`/cua-hang/${product.slug}`}
                      className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-xs font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-surface-alt ${buttonsAttr.className}`}
                      onClick={buttonsAttr.onClick}
                      title={buttonsAttr.title}
                      data-studio-field={buttonsAttr["data-studio-field"]}
                    >
                      {data.detailButtonLabel}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleQuickInquiry(product)}
                      className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-cta px-3 text-xs font-bold text-navy transition-colors duration-200 hover:bg-cta-hover"
                    >
                      {priced ? data.orderButtonLabel : data.quoteButtonLabel}
                      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
