"use client";

import { useState } from "react";
import { Minus, Phone, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/shop/CartContext";
import { normalizePhoneHref } from "@/lib/page-helpers";
import type { Product } from "@/types/database";

export interface ProductDetailActionsProps {
  product: Product;
  phoneDisplay: string;
}

export default function ProductDetailActions({ product, phoneDisplay }: ProductDetailActionsProps) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const phoneHref = normalizePhoneHref(phoneDisplay);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-navy">Số lượng:</span>
        <div className="inline-flex items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            aria-label="Giảm số lượng"
            className="tap-target rounded-l-xl text-navy hover:bg-surface-alt"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-10 text-center text-base font-extrabold text-navy">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((n) => Math.min(99, n + 1))}
            aria-label="Tăng số lượng"
            className="tap-target rounded-r-xl text-navy hover:bg-surface-alt"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => addItem(product, qty)} className="btn-cta flex-1">
          <ShoppingCart className="size-5" aria-hidden="true" />
          Thêm vào giỏ
        </button>
        <a
          href={phoneHref}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-navy bg-white px-5 py-2.5 text-base font-bold text-navy transition-colors duration-200 hover:bg-navy hover:text-white"
        >
          <Phone className="size-5" aria-hidden="true" />
          Gọi {phoneDisplay}
        </a>
      </div>
    </div>
  );
}
