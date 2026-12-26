"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  FileSpreadsheet,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import ProductPickerModal, {
  type ConfiguratorProduct,
} from "@/components/product/ProductPickerModal";
import { BRAND } from "@/lib/default-data";
import { formatVnd, QUOTE_PREFILL_KEY } from "@/lib/page-helpers";
import {
  formatProductPrice,
  getProductSku,
  getShopCategoryLabel,
  getWarrantyMonths,
  isPricedProduct,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";

export type { ConfiguratorProduct };

export interface ProductConfiguratorProps {
  products: readonly ConfiguratorProduct[];
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

interface QuoteRow {
  product: ConfiguratorProduct;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

const MAX_QTY = 99;

export default function ProductConfigurator({
  products,
  overrides,
  onSelectField,
  activeField,
}: ProductConfiguratorProps) {
  const router = useRouter();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [orderIds, setOrderIds] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [draftQuantities, setDraftQuantities] = useState<Record<string, string>>({});

  const productMap = useMemo(() => {
    const map = new Map<string, ConfiguratorProduct>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const { rows, totalUnits, pricedTotal, unpricedCount } = useMemo(() => {
    const list: QuoteRow[] = [];
    let units = 0;
    let total = 0;
    let unpriced = 0;

    for (const id of orderIds) {
      const qty = quantities[id] ?? 0;
      if (qty <= 0) continue;
      const product = productMap.get(id);
      if (!product) continue;

      const priced = isPricedProduct(product);
      const unitPrice = priced ? (product.price as number) : null;
      const lineTotal = unitPrice !== null ? unitPrice * qty : null;

      units += qty;
      if (lineTotal !== null) total += lineTotal;
      else unpriced += 1;

      list.push({ product, quantity: qty, unitPrice, lineTotal });
    }

    return { rows: list, totalUnits: units, pricedTotal: total, unpricedCount: unpriced };
  }, [orderIds, quantities, productMap]);

  function clearDraft(id: string) {
    setDraftQuantities((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleAdd(id: string) {
    clearDraft(id);
    setOrderIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.min(MAX_QTY, (prev[id] ?? 0) + 1),
    }));
  }

  function handleQuantityInput(id: string, raw: string) {
    const digitsOnly = raw.replace(/\D/g, "");
    if (digitsOnly === "") {
      setDraftQuantities((prev) => ({ ...prev, [id]: "" }));
      return;
    }
    const parsed = Math.min(MAX_QTY, Math.max(1, Number(digitsOnly)));
    setDraftQuantities((prev) => ({ ...prev, [id]: String(parsed) }));
    setQuantities((prev) => ({ ...prev, [id]: parsed }));
  }

  function handleDecrement(id: string) {
    clearDraft(id);
    const current = quantities[id] ?? 0;
    if (current <= 1) {
      handleRemove(id);
      return;
    }
    setQuantities((prev) => ({ ...prev, [id]: (prev[id] ?? 1) - 1 }));
  }

  function handleRemove(id: string) {
    clearDraft(id);
    setOrderIds((prev) => prev.filter((item) => item !== id));
    setQuantities((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleClearAll() {
    setOrderIds([]);
    setQuantities({});
    setDraftQuantities({});
  }

  function handleRequestQuote() {
    if (rows.length === 0) return;

    const itemLines = rows.map(({ product, quantity, lineTotal }) => {
      const priceText = lineTotal !== null ? formatVnd(lineTotal) : formatProductPrice(product);
      return `${quantity}× ${product.name} (${priceText})`;
    });

    const estimateText =
      unpricedCount > 0
        ? pricedTotal > 0
          ? `${formatVnd(pricedTotal)} + ${unpricedCount} hạng mục báo giá riêng`
          : "Liên hệ báo giá"
        : formatVnd(pricedTotal);

    const note = [
      `Bảng báo giá tự chọn (${rows.length} hạng mục, ${totalUnits} sản phẩm):`,
      itemLines.join("; "),
      `Tổng tạm tính: ${estimateText}`,
    ].join(" | ");

    const payload = {
      source: "product_configurator",
      totalUnits,
      pricedTotal,
      unpricedCount,
      budget: estimateText,
      items: rows.map(({ product, quantity, unitPrice, lineTotal }) => ({
        id: product.id,
        sku: getProductSku(product),
        name: product.name,
        category: getShopCategoryLabel(resolveShopCategory(product)),
        quantity,
        unitPrice,
        lineTotal,
        priceLabel: formatProductPrice(product),
      })),
    };

    try {
      sessionStorage.setItem(QUOTE_PREFILL_KEY, JSON.stringify({ note, payload }));
    } catch {
      // Bỏ qua khi trình duyệt chặn sessionStorage.
    }
    router.push("/lien-he#form-lien-he");
  }

  const hasRows = rows.length > 0;
  const eyebrow = pickOverride(overrides, "eyebrow", "Tự chọn cấu hình theo yêu cầu");
  const title = pickOverride(overrides, "title", "BẢNG BÁO GIÁ TỰ ĐỘNG THEO THIẾT BỊ");
  const description = pickOverride(
    overrides,
    "description",
    "Chủ động thêm từng thiết bị, phụ kiện và linh kiện cần dùng từ cửa hàng, điều chỉnh số lượng để hệ thống tự động tính tổng giá theo đơn giá mới nhất.",
  );
  const sheetTitle = pickOverride(overrides, "sheetTitle", "Phiếu dự toán cấu hình");
  const addButtonLabel = pickOverride(overrides, "addButtonLabel", "Thêm thiết bị");
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const sheetEdit = studioEditAttr(onSelectField, "sheet", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-3xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Calculator className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {description}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
          {/* Đầu phiếu báo giá */}
          <div
            {...sheetEdit}
            className={`flex flex-wrap items-center justify-between gap-4 bg-navy px-5 py-4 text-white sm:px-6 sm:py-5 ${sheetEdit.className}`.trim()}
          >
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-light text-cta">
                <FileSpreadsheet className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-extrabold uppercase tracking-wide sm:text-lg">
                  {sheetTitle}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  {BRAND.fullName} · Đơn giá đồng bộ trực tiếp từ Cửa hàng
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasRows ? (
                <>
                  <span className="rounded-full bg-navy-light px-3 py-1.5 text-xs font-bold text-slate-100 tabular-nums">
                    {rows.length} hạng mục · {totalUnits} sản phẩm
                  </span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex min-h-11 items-center rounded-xl px-3 text-xs font-semibold text-slate-200 transition-colors duration-200 hover:bg-navy-light hover:text-cta"
                  >
                    Xóa tất cả
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="btn-cta px-4 text-sm"
                >
                  <Plus className="size-4 shrink-0" aria-hidden="true" />
                  {addButtonLabel}
                </button>
              )}
            </div>
          </div>

          {/* Nội dung bảng báo giá */}
          {!hasRows ? (
            <div className="px-5 py-12 text-center sm:px-8 sm:py-16">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-navy">
                <FileSpreadsheet className="size-7 text-accent" aria-hidden="true" />
              </span>
              <h4 className="mt-4 font-display text-lg font-extrabold text-navy">
                Bảng báo giá đang trống
              </h4>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Nhấn nút bên dưới để chọn từng thiết bị, phụ kiện hoặc linh kiện bạn muốn lắp đặt. Hệ thống sẽ tự động tổng hợp số lượng và thành tiền.
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="btn-cta mt-6"
              >
                <Plus className="size-5 shrink-0" aria-hidden="true" />
                Thêm thiết bị / linh kiện vào báo giá
              </button>
            </div>
          ) : (
            <>
              {/* Bảng chi tiết cho Desktop */}
              <div className="hidden md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line bg-surface-alt text-xs font-bold uppercase tracking-wider text-muted">
                      <th scope="col" className="w-12 py-3.5 pl-6 pr-2 text-center">
                        STT
                      </th>
                      <th scope="col" className="px-3 py-3.5">
                        Thiết bị / Linh kiện
                      </th>
                      <th scope="col" className="w-40 px-3 py-3.5 text-right">
                        Đơn giá
                      </th>
                      <th scope="col" className="w-40 px-3 py-3.5 text-center">
                        Số lượng
                      </th>
                      <th scope="col" className="w-44 px-3 py-3.5 text-right">
                        Thành tiền
                      </th>
                      <th scope="col" className="w-14 py-3.5 pl-2 pr-4 text-center">
                        <span className="sr-only">Xóa</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map(({ product, quantity, lineTotal }, idx) => {
                      const catLabel = getShopCategoryLabel(resolveShopCategory(product));
                      const warranty = getWarrantyMonths(product);

                      return (
                        <tr key={product.id} className="transition-colors duration-150 hover:bg-surface-alt/60">
                          <td className="py-4 pl-6 pr-2 text-center font-mono text-xs font-bold text-muted tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </td>
                          <td className="px-3 py-4">
                            <Link
                              href={`/cua-hang/${product.slug}`}
                              className="inline-flex items-center gap-1 text-sm font-extrabold text-navy transition-colors duration-200 hover:text-cta-hover"
                            >
                              <span>{product.name}</span>
                              <ArrowUpRight className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">
                                {catLabel}
                              </span>
                              <span>BH {warranty} tháng</span>
                              <span className="font-mono text-[11px]">{getProductSku(product)}</span>
                            </div>
                          </td>
                          <td className="px-3 py-4 text-right text-sm font-bold text-navy tabular-nums">
                            <div>{formatProductPrice(product)}</div>
                            {product.unit ? (
                              <div className="text-xs font-normal text-muted">/ {product.unit}</div>
                            ) : null}
                          </td>
                          <td className="px-3 py-4">
                            <div className="mx-auto inline-flex items-center rounded-xl border border-line bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() => handleDecrement(product.id)}
                                aria-label={`Giảm số lượng ${product.name}`}
                                className="tap-target rounded-lg text-navy transition-colors duration-200 hover:bg-accent-soft"
                              >
                                <Minus className="size-4" aria-hidden="true" />
                              </button>
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={draftQuantities[product.id] ?? String(quantity)}
                                aria-label={`Số lượng ${product.name}`}
                                onChange={(e) => handleQuantityInput(product.id, e.target.value)}
                                onBlur={() => clearDraft(product.id)}
                                className="w-12 bg-transparent text-center text-sm font-extrabold text-navy tabular-nums focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdd(product.id)}
                                aria-label={`Tăng số lượng ${product.name}`}
                                className="tap-target rounded-lg text-navy transition-colors duration-200 hover:bg-accent-soft"
                              >
                                <Plus className="size-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-4 text-right text-sm font-extrabold text-navy tabular-nums">
                            {lineTotal !== null ? formatVnd(lineTotal) : "Liên hệ báo giá"}
                          </td>
                          <td className="py-4 pl-2 pr-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemove(product.id)}
                              aria-label={`Xóa ${product.name} khỏi bảng báo giá`}
                              className="tap-target rounded-xl text-muted transition-colors duration-200 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="size-4" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Danh sách thẻ cho Mobile (375px, không cuộn ngang) */}
              <ul className="divide-y divide-line md:hidden">
                {rows.map(({ product, quantity, lineTotal }, idx) => (
                  <li key={product.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[11px] font-bold text-muted">
                          #{String(idx + 1).padStart(2, "0")} · {getShopCategoryLabel(resolveShopCategory(product))}
                        </span>
                        <Link
                          href={`/cua-hang/${product.slug}`}
                          className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-navy hover:text-cta-hover"
                        >
                          <span>{product.name}</span>
                          <ArrowUpRight className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                        </Link>
                        <p className="mt-1 text-xs font-semibold text-muted tabular-nums">
                          Đơn giá: {formatProductPrice(product)}
                          {product.unit ? ` / ${product.unit}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        aria-label={`Xóa ${product.name} khỏi bảng báo giá`}
                        className="tap-target -mr-1.5 -mt-1.5 shrink-0 rounded-xl text-muted hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-xl border border-line bg-surface-alt p-0.5">
                        <button
                          type="button"
                          onClick={() => handleDecrement(product.id)}
                          aria-label={`Giảm số lượng ${product.name}`}
                          className="tap-target rounded-lg text-navy hover:bg-white"
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-10 text-center text-sm font-extrabold text-navy tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdd(product.id)}
                          aria-label={`Tăng số lượng ${product.name}`}
                          className="tap-target rounded-lg text-navy hover:bg-white"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] font-medium text-muted">Thành tiền</p>
                        <p className="text-sm font-extrabold text-navy tabular-nums">
                          {lineTotal !== null ? formatVnd(lineTotal) : "Liên hệ báo giá"}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Thanh thêm tiếp hạng mục */}
              <div className="border-t border-dashed border-line bg-surface-alt/60 px-4 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-navy/35 bg-white px-4 text-sm font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-accent-soft sm:w-auto"
                >
                  <Plus className="size-4 text-accent" aria-hidden="true" />
                  Thêm thiết bị / linh kiện khác
                </button>
              </div>
            </>
          )}

          {/* Chân phiếu báo giá: Tự động tổng giá & Gửi yêu cầu */}
          <div className="border-t border-line bg-navy px-5 py-5 text-white sm:px-6 sm:py-6">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  Tổng cộng tạm tính
                  {hasRows ? ` (${rows.length} hạng mục · ${totalUnits} sản phẩm)` : ""}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-cta tabular-nums sm:text-3xl">
                  {!hasRows
                    ? "0 đ"
                    : pricedTotal > 0
                      ? formatVnd(pricedTotal)
                      : "Liên hệ báo giá"}
                </p>
                {unpricedCount > 0 ? (
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {pricedTotal > 0
                      ? `Chưa bao gồm ${unpricedCount} hạng mục theo báo giá riêng.`
                      : `Gồm ${unpricedCount} hạng mục cần báo giá theo thực tế lắp đặt.`}
                  </p>
                ) : (
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Đơn giá tự động cập nhật theo thông tin sản phẩm trong Cửa hàng.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link
                  href="/cua-hang"
                  className="btn-ghost w-full text-sm sm:w-auto"
                >
                  <ShoppingBag className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  Xem Cửa hàng
                </Link>
                <button
                  type="button"
                  onClick={handleRequestQuote}
                  disabled={!hasRows}
                  className="btn-cta w-full disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-slate-300 disabled:shadow-none sm:w-auto"
                >
                  Nhận báo giá chi tiết
                  <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProductPickerModal
        open={pickerOpen}
        products={products}
        quantities={quantities}
        totalUnits={totalUnits}
        onAdd={handleAdd}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
