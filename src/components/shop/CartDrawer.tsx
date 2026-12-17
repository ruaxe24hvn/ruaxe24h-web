"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { useCart } from "@/components/shop/CartContext";
import { formatVnd } from "@/lib/page-helpers";

export default function CartDrawer() {
  const { items, totalCount, subtotal, hasContactPrice, isOpen, updateQty, removeItem, closeCart } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeCart(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Giỏ hàng thiết bị">
      <button type="button" aria-label="Đóng giỏ hàng" onClick={closeCart} className="absolute inset-0 bg-navy/60" />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line bg-navy px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="size-5 text-cta" aria-hidden="true" />
            <h2 className="text-base font-extrabold uppercase tracking-wide">Giỏ hàng ({totalCount})</h2>
          </div>
          <button type="button" onClick={closeCart} aria-label="Đóng giỏ hàng" className="tap-target rounded-lg text-white hover:bg-navy-light">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-navy">
                <ShoppingCart className="size-7 text-accent" aria-hidden="true" />
              </span>
              <p className="mt-4 text-base font-bold text-navy">Giỏ hàng đang trống</p>
              <p className="mt-1.5 text-sm text-muted">
                Chọn bộ quét mã QR, thiết bị hoặc phụ kiện cần đặt để xem tạm tính và tạo đơn nhanh.
              </p>
              <Link href="/cua-hang#danh-muc-san-pham" onClick={closeCart} className="btn-cta mt-6">
                Xem danh mục thiết bị
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-2xl border border-line bg-surface-alt p-3.5">
                  <div className="w-20 shrink-0">
                    <SmartImage publicId={item.imagePublicId} alt={item.name} aspectClass="aspect-square" sizes="80px" className="rounded-xl" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/cua-hang/${item.slug}`} onClick={closeCart} className="line-clamp-2 text-sm font-extrabold text-navy hover:text-cta-hover">
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                        className="tap-target -mr-2 -mt-2 shrink-0 rounded-lg text-muted hover:bg-white hover:text-red-700"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-muted">SKU: {item.sku}</p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-navy">
                        {item.price > 0 ? formatVnd(item.price) : "Liên hệ báo giá"}
                      </span>
                      <div className="inline-flex items-center rounded-xl border border-line bg-white">
                        <button type="button" onClick={() => updateQty(item.id, -1)} aria-label={`Giảm số lượng ${item.name}`} className="tap-target rounded-l-xl text-navy hover:bg-surface-alt">
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold text-navy">{item.quantity}</span>
                        <button type="button" onClick={() => updateQty(item.id, 1)} aria-label={`Tăng số lượng ${item.name}`} className="tap-target rounded-r-xl text-navy hover:bg-surface-alt">
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-line bg-surface-alt p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold text-muted">Tạm tính</span>
              <span className="text-xl font-extrabold text-navy">
                {subtotal > 0 ? formatVnd(subtotal) : "Liên hệ báo giá"}
              </span>
            </div>
            {hasContactPrice && subtotal > 0 ? (
              <p className="mt-1 text-xs text-muted">
                Chưa gồm các món &ldquo;Liên hệ báo giá&rdquo; — đội ngũ sẽ báo giá trọn gói sau khi nhận đơn.
              </p>
            ) : null}
            <Link href="/lien-he#form-lien-he" onClick={closeCart} className="btn-cta mt-4 w-full">
              Liên hệ đặt hàng & báo giá
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
