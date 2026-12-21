"use client";

import { useState } from "react";
import { ArrowDown, MessageCircle, Minus, Phone, Plus } from "lucide-react";
import LeadForm from "@/components/shared/LeadForm";
import { formatVnd, normalizePhoneHref } from "@/lib/page-helpers";
import {
  formatProductPrice,
  getProductSku,
  isPricedProduct,
} from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export interface ProductDetailActionsProps {
  product: Product;
  phoneDisplay: string;
  zaloUrl: string;
}

export default function ProductDetailActions({
  product,
  phoneDisplay,
  zaloUrl,
}: ProductDetailActionsProps) {
  const [qty, setQty] = useState(1);
  const [showInquiryForm, setShowInquiryForm] = useState(false);

  const phoneHref = normalizePhoneHref(phoneDisplay);
  const priced = isPricedProduct(product);
  const unitPrice = priced ? (product.price as number) : 0;
  const subtotal = unitPrice * qty;
  const deposit30 = subtotal > 0 ? Math.round(subtotal * 0.3) : 0;
  const sku = getProductSku(product);
  const unitLabel = product.unit?.trim() || "bộ";

  const prefillNote = [
    `Thiết bị: ${product.name} (SKU: ${sku})`,
    `Số lượng: ${qty} ${unitLabel}`,
    subtotal > 0 ? `Tạm tính: ${formatVnd(subtotal)}` : `Báo giá: ${formatProductPrice(product)}`,
  ].join(" · ");

  const inquiryPayload = {
    source: "product_detail",
    skus: [{ sku, name: product.name, qty, price: unitPrice }],
    ...(subtotal > 0 ? { subtotal, deposit_30: deposit30 } : {}),
    budget: subtotal > 0 ? formatVnd(subtotal) : formatProductPrice(product),
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-surface-alt p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-sm font-bold text-navy">Số lượng dự kiến ({unitLabel}):</span>
            <p className="text-xs text-muted">Điều chỉnh theo quy mô số khoang rửa của bạn</p>
          </div>
          <div className="inline-flex items-center rounded-xl border border-line bg-white">
            <button
              type="button"
              onClick={() => setQty((n) => Math.max(1, n - 1))}
              aria-label="Giảm số lượng"
              className="tap-target rounded-l-xl text-navy hover:bg-surface-alt"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-11 text-center text-base font-extrabold text-navy">{qty}</span>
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

        {subtotal > 0 ? (
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-3 text-sm">
            <span className="font-semibold text-muted">
              Tạm tính ({qty} {unitLabel}) · Cọc 30%: {formatVnd(deposit30)}
            </span>
            <span className="text-lg font-extrabold text-navy">{formatVnd(subtotal)}</span>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setShowInquiryForm((v) => !v)}
          aria-expanded={showInquiryForm}
          className="btn-cta w-full"
        >
          {priced ? "Đặt mua & giữ lịch lắp" : "Nhập thông tin nhận báo giá"}
          <ArrowDown
            className={`size-4 shrink-0 transition-transform duration-200 ${showInquiryForm ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={phoneHref}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-white px-3 text-sm font-bold text-navy transition-colors duration-200 hover:bg-navy hover:text-white"
          >
            <Phone className="size-4 shrink-0" aria-hidden="true" />
            Gọi ngay
          </a>
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-accent-soft px-3 text-sm font-bold text-navy transition-colors duration-200 hover:border-accent hover:bg-white"
          >
            <MessageCircle className="size-4 shrink-0 text-accent" aria-hidden="true" />
            Chat Zalo
          </a>
        </div>
      </div>

      {showInquiryForm ? (
        <div className="rounded-2xl border border-accent/35 bg-surface-alt p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-extrabold text-navy">
              Thông tin nhận báo giá & lắp đặt thiết bị
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Đội ngũ kỹ thuật EZ Wash sẽ xác nhận cấu hình điện 1 pha / 3 pha, phí vận chuyển và lịch lắp đặt trong ngày.
            </p>
          </div>
          <LeadForm
            key={`${product.id}-${qty}`}
            leadType="order"
            sourcePage={`/cua-hang/${product.slug}`}
            prefillNote={prefillNote}
            payload={inquiryPayload}
            submitLabel={priced ? "Gửi yêu cầu đặt mua thiết bị" : "Gửi yêu cầu nhận báo giá"}
          />
        </div>
      ) : null}
    </div>
  );
}
