"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { useCart } from "@/components/shop/CartContext";
import {
  formatProductPrice,
  getProductSku,
  getShopCategoryLabel,
  getWarrantyMonths,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export default function ShopProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const catLabel = getShopCategoryLabel(resolveShopCategory(product));
  const sku = getProductSku(product);
  const warranty = getWarrantyMonths(product);

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <Link href={`/cua-hang/${product.slug}`} className="block">
        <SmartImage
          publicId={product.image_public_id}
          alt={product.name}
          aspectClass="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-bold text-navy">{catLabel}</span>
          <span className="font-mono text-muted">SKU: {sku}</span>
        </div>
        <h3 className="mt-3 text-lg font-extrabold text-navy">
          <Link href={`/cua-hang/${product.slug}`} className="hover:text-cta-hover">
            {product.name}
          </Link>
        </h3>
        {product.short_desc ? (
          <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{product.short_desc}</p>
        ) : (
          <span className="flex-1" />
        )}
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="text-base font-extrabold text-navy">{formatProductPrice(product)}</span>
          <span className="text-xs font-semibold text-muted">BH {warranty} tháng</span>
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
            onClick={() => addItem(product)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-cta px-3 text-sm font-bold text-navy transition-colors duration-200 hover:bg-cta-hover"
          >
            <ShoppingCart className="size-4 shrink-0" aria-hidden="true" />
            Vào giỏ hàng
          </button>
        </div>
      </div>
    </li>
  );
}
