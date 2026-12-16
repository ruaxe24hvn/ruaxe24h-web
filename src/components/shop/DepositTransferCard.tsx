"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, Landmark, QrCode } from "lucide-react";
import { formatVnd } from "@/lib/page-helpers";
import { buildVietQrUrl } from "@/lib/shop-helpers";

export interface DepositTransferCardProps {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  depositAmount: number;
  hasContactPrice: boolean;
  customerPhone: string;
  onNewOrder: () => void;
}

export default function DepositTransferCard({
  bankName, accountNumber, accountHolder, depositAmount, hasContactPrice, customerPhone, onNewOrder,
}: DepositTransferCardProps) {
  const [copied, setCopied] = useState(false);
  const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10) || "DONHANG";
  const addInfo = `COC30 ${cleanPhone}`;
  const qrUrl = buildVietQrUrl(accountNumber, depositAmount, addInfo);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div role="status" className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-ink md:p-6">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-emerald-700" aria-hidden="true" />
        <div>
          <h3 className="text-lg font-extrabold text-navy">Đã tiếp nhận đơn hàng thành công</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink">
            Quý khách có thể chuyển khoản đặt cọc 30% theo thông tin bên dưới để ưu tiên giữ hàng và chốt lịch lắp đặt sớm nhất.
          </p>
        </div>
      </div>

      <div className="grid gap-5 rounded-2xl border border-line bg-white p-5 md:grid-cols-[1.15fr_0.85fr] md:items-center">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy">
            <Landmark className="size-4 text-accent" aria-hidden="true" />
            Thông tin chuyển khoản đặt cọc 30%
          </div>
          <div>
            <dt className="text-xs text-muted">Ngân hàng</dt>
            <dd className="font-extrabold text-navy">{bankName}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Số tài khoản</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-lg font-extrabold tracking-wide text-navy">{accountNumber}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent-soft px-3 text-xs font-bold text-navy transition-colors duration-200 hover:bg-cta"
              >
                {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copied ? "Đã sao chép STK" : "Sao chép STK"}
              </button>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Chủ tài khoản</dt>
            <dd className="font-extrabold text-navy">{accountHolder}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Số tiền đặt cọc 30% dự kiến</dt>
            <dd className="text-base font-extrabold text-navy">
              {depositAmount > 0 ? formatVnd(depositAmount) : "Xác nhận sau báo giá"}
            </dd>
            {hasContactPrice ? (
              <p className="mt-0.5 text-xs text-muted">
                Đơn hàng có sản phẩm báo giá riêng; nhân viên sẽ gọi xác nhận tổng giá trị trước khi thanh toán.
              </p>
            ) : null}
          </div>
          <div>
            <dt className="text-xs text-muted">Nội dung chuyển khoản</dt>
            <dd className="font-mono text-sm font-bold text-navy">{addInfo}</dd>
          </div>
        </dl>

        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface-alt p-4 text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy">
            <QrCode className="size-4 text-accent" aria-hidden="true" />
            Quét mã VietQR
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt={`Mã VietQR chuyển khoản đặt cọc 30% tới ${accountHolder} tại ${bankName}`}
            width={240}
            height={280}
            loading="lazy"
            className="mt-3 h-auto w-full max-w-[230px] rounded-xl border border-line bg-white p-1.5"
          />
          <p className="mt-2 text-xs text-muted">Hỗ trợ mọi ứng dụng ngân hàng tại Việt Nam</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewOrder}
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-navy/20 bg-white px-4 py-2 text-sm font-bold text-navy hover:bg-surface-alt"
      >
        Tạo đơn đặt hàng mới
      </button>
    </div>
  );
}
