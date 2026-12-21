"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteProductAction } from "@/app/admin/actions/products";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ProductForm from "@/components/admin/ProductForm";
import { ADMIN_CARD, ADMIN_INPUT } from "@/lib/admin-helpers";
import {
  SHOP_CATEGORIES,
  buildProductSearchText,
  formatProductPrice,
  getProductSku,
  getShopCategoryLabel,
  getWarrantyMonths,
  matchesProductQuery,
  normalizeViSearch,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export default function ProductsManager({ initialProducts }: { initialProducts: readonly Product[] }) {
  const [products, setProducts] = useState<Product[]>([...initialProducts]);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  if (editing !== null) {
    return (
      <ProductForm
        product={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          setProducts((prev) => {
            const exists = prev.some((p) => p.id === saved.id);
            const next = exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
            return next.toSorted((a, b) => a.sort_order - b.sort_order);
          });
          setFeedback({ ok: true, message: `Đã lưu sản phẩm "${saved.name}".` });
          setEditing(null);
        }}
      />
    );
  }

  const normQ = normalizeViSearch(query);
  const visible = products.filter((p) => {
    const matchCat = categoryFilter === "all" || resolveShopCategory(p) === categoryFilter;
    const matchQ = matchesProductQuery(buildProductSearchText(p), normQ);
    return matchCat && matchQ;
  });

  function handleDelete(p: Product) {
    if (!window.confirm(`Xóa sản phẩm "${p.name}"? Thao tác này không thể hoàn tác.`)) return;
    const prev = products;
    setProducts((list) => list.filter((item) => item.id !== p.id));
    startTransition(async () => {
      const res = await deleteProductAction(p.id, p.slug);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setProducts(prev);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap gap-2">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên hoặc mã SKU..." aria-label="Tìm sản phẩm" className={`${ADMIN_INPUT} max-w-xs`} />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Lọc danh mục sản phẩm" className={`${ADMIN_INPUT} max-w-xs`}>
            <option value="all">Tất cả danh mục ({products.length})</option>
            {SHOP_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => setEditing("new")} className="btn-cta">
          <Plus className="size-4" aria-hidden="true" />Thêm sản phẩm
        </button>
      </div>

      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        {visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có sản phẩm nào phù hợp bộ lọc.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs font-bold uppercase text-navy">
                <tr>
                  <th className="px-4 py-3">Sản phẩm & SKU</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Giá & Bảo hành</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-alt/60">
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy">{p.name}</p>
                      <p className="font-mono text-xs text-muted">{getProductSku(p)} · /{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-ink">{getShopCategoryLabel(resolveShopCategory(p))}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-cta-hover">{formatProductPrice(p)}</p>
                      <p className="text-xs text-muted">BH {getWarrantyMonths(p)} tháng</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                          {p.is_active ? "Xuất bản" : "Nháp"}
                        </span>
                        {p.is_featured ? <span className="rounded-full bg-cta/20 px-2 py-0.5 text-[11px] font-bold text-navy">Nổi bật</span> : null}
                        {p.is_new ? <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">Mới</span> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setEditing(p)} aria-label={`Sửa ${p.name}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft">
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        <button type="button" disabled={isPending} onClick={() => handleDelete(p)} aria-label={`Xóa ${p.name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
