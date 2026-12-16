"use client";

import { useState } from "react";
import { Phone, ShieldCheck, ShoppingCart } from "lucide-react";
import LeadForm, { type LeadSubmitMeta } from "@/components/shared/LeadForm";
import { useCart } from "@/components/shop/CartContext";
import DepositTransferCard from "@/components/shop/DepositTransferCard";
import { formatVnd, normalizePhoneHref } from "@/lib/page-helpers";

export interface ShopOrderSectionProps {
  phoneDisplay: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}

interface CompletedOrder {
  phone: string;
  depositAmount: number;
  hasContactPrice: boolean;
}

export default function ShopOrderSection({
  phoneDisplay, bankName, bankAccountNumber, bankAccountHolder,
}: ShopOrderSectionProps) {
  const { items, subtotal, hasContactPrice, clearCart, openCart } = useCart();
  const [completed, setCompleted] = useState<CompletedOrder | null>(null);

  const depositAmount = subtotal > 0 ? Math.round(subtotal * 0.3) : 0;
  const phoneHref = normalizePhoneHref(phoneDisplay);

  const orderPayload = {
    source: "shop_order",
    skus: items.map((i) => ({ sku: i.sku, name: i.name, qty: i.quantity, price: i.price })),
    subtotal,
    deposit_30: depositAmount,
    budget: subtotal > 0 ? formatVnd(subtotal) : "Liên hệ báo giá",
  };

  function handleOrderSuccess(meta: LeadSubmitMeta) {
    setCompleted({ phone: meta.phone, depositAmount, hasContactPrice });
    clearCart();
  }

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lg md:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-navy-light px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Đặt hàng chính hãng · Đặt cọc 30%
              </p>
              <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight md:text-4xl">
                GỬI ĐƠN ĐẶT HÀNG & NHẬN MÃ VIETQR CỌC 30%
              </h2>
              <p className="text-base leading-relaxed text-slate-200">
                Danh sách sản phẩm trong giỏ hàng sẽ tự động đính kèm vào đơn. Sau khi gửi thành công, thông tin chuyển khoản MB Bank và mã VietQR đặt cọc 30% sẽ hiển thị ngay.
              </p>

              <div className="rounded-2xl border border-white/15 bg-navy-light/70 p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    Tóm tắt giỏ hàng ({items.length} loại)
                  </p>
                  <button
                    type="button"
                    onClick={openCart}
                    className="min-h-11 px-2 text-xs font-bold text-cta underline hover:text-white"
                  >
                    Chỉnh sửa giỏ
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-200">
                    Chưa có sản phẩm trong giỏ — bạn vẫn có thể điền ghi chú nhu cầu để được báo giá nhanh.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 border-t border-white/10 pt-3 text-sm">
                    {items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3">
                        <span className="text-slate-100">
                          {item.name} <span className="text-xs text-slate-300">×{item.quantity} ({item.sku})</span>
                        </span>
                        <span className="shrink-0 font-bold text-white">
                          {item.price > 0 ? formatVnd(item.price * item.quantity) : "Liên hệ"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-white/10 pt-3 text-sm">
                  <span className="text-slate-300">Tạm tính / Đặt cọc 30%</span>
                  <span className="font-extrabold text-cta">
                    {subtotal > 0 ? `${formatVnd(subtotal)} · Cọc ${formatVnd(depositAmount)}` : "Liên hệ báo giá"}
                  </span>
                </div>
              </div>

              <a
                href={phoneHref}
                className="inline-flex min-h-11 items-center gap-2 text-lg font-extrabold text-cta hover:text-white"
              >
                <Phone className="size-5" aria-hidden="true" />
                Hotline hỗ trợ đặt hàng: {phoneDisplay}
              </a>
            </div>

            <div className="rounded-2xl bg-white p-6 text-ink shadow-md md:p-8">
              {completed ? (
                <DepositTransferCard
                  bankName={bankName}
                  accountNumber={bankAccountNumber}
                  accountHolder={bankAccountHolder}
                  depositAmount={completed.depositAmount}
                  hasContactPrice={completed.hasContactPrice}
                  customerPhone={completed.phone}
                  onNewOrder={() => setCompleted(null)}
                />
              ) : (
                <LeadForm
                  leadType="order"
                  sourcePage="/cua-hang"
                  payload={orderPayload}
                  submitLabel="Gửi đơn đặt hàng & lấy mã VietQR"
                  onSuccess={handleOrderSuccess}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
