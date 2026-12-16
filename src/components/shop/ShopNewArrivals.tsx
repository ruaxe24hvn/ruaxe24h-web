"use client";

import Link from "next/link";
import { ShoppingCart, Sparkles } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { useCart } from "@/components/shop/CartContext";
import { formatProductPrice, getProductSku } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export interface ShopNewArrivalsProps {
  products: readonly Product[];
}

export default function ShopNewArrivals({ products }: ShopNewArrivalsProps) {
  const { addItem } = useCart();
  const arrivals = products.filter((p) => Boolean(p.is_new)).slice(0, 4);

  if (arrivals.length === 0) return null;

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <Sparkles className="size-4 text-accent" aria-hidden="true" />
            Vừa ra mắt
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            SẢN PHẨM MỚI CẬP NHẬT
          </h2>
        </div>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {arrivals.map((product) => (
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
                <span className="absolute left-3 top-3 rounded-full bg-cta px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-navy shadow-sm">
                  Mới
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
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-xs font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-surface-alt"
                  >
                    Xem chi tiết
                  </Link>
                  <button
                    type="button"
                    onClick={() => addItem(product)}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-cta px-3 text-xs font-bold text-navy transition-colors duration-200 hover:bg-cta-hover"
                  >
                    <ShoppingCart className="size-4 shrink-0" aria-hidden="true" />
                    Vào giỏ
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
