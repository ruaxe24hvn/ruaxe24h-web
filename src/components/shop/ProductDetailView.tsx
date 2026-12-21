import Link from "next/link";
import { ChevronRight, ShieldCheck, Truck, Wrench } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import ProductDetailActions from "@/components/shop/ProductDetailActions";
import {
  formatProductPrice,
  getProductSku,
  getShopCategoryLabel,
  getWarrantyMonths,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { Product, SiteSettings } from "@/types/database";

export interface ProductDetailViewProps {
  product: Product;
  related: readonly Product[];
  settings: SiteSettings;
}

export default function ProductDetailView({ product, related, settings }: ProductDetailViewProps) {
  const sku = getProductSku(product);
  const catLabel = getShopCategoryLabel(resolveShopCategory(product));
  const warrantyMonths = getWarrantyMonths(product);
  const specsEntries = product.specs ? Object.entries(product.specs).filter(([, v]) => v !== null && v !== "") : [];
  const sparePolicy =
    product.spare_parts_policy?.trim() ||
    "Sẵn kho linh kiện thay thế chính hãng (phớt bơm, van, bo mạch, dây áp lực) hỗ trợ gửi nhanh toàn quốc 24–48 giờ.";

  return (
    <div className="bg-white py-10 md:py-16">
      <div className="container-site">
        <nav aria-label="Đường dẫn sản phẩm" className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-navy">Trang chủ</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <Link href="/cua-hang" className="hover:text-navy">Cửa hàng</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="font-semibold text-navy">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4">
            <SmartImage
              publicId={product.image_public_id}
              alt={product.name}
              priority
              aspectClass="aspect-[4/3]"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="rounded-3xl border border-line"
            />
            {product.gallery_public_ids && product.gallery_public_ids.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {product.gallery_public_ids.slice(0, 4).map((imgId) => (
                  <SmartImage key={imgId} publicId={imgId} alt={`${product.name} góc nhìn phụ`} aspectClass="aspect-square" sizes="150px" className="rounded-xl border border-line" />
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-accent-soft px-3 py-1 font-bold text-navy">{catLabel}</span>
                <span className="font-mono font-semibold text-muted">SKU: {sku}</span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-extrabold leading-[1.35] tracking-normal text-navy md:text-4xl md:leading-[1.3]">{product.name}</h1>
              <p className="mt-3 text-2xl font-extrabold text-navy md:text-3xl">{formatProductPrice(product)}</p>
              {product.description || product.short_desc ? (
                <p className="mt-4 text-base leading-relaxed text-muted">{product.description || product.short_desc}</p>
              ) : null}
            </div>

            <ProductDetailActions
              product={product}
              phoneDisplay={settings.phone_display}
              zaloUrl={settings.zalo_url}
            />

            <dl className="grid gap-3 rounded-2xl border border-line bg-surface-alt p-5 text-sm">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">Bảo hành {warrantyMonths} tháng — 1 đổi 1 lỗi kỹ thuật</dt>
                  <dd className="text-muted">Bảo hành chính hãng tại {settings.legal_name}, hỗ trợ kỹ thuật 24/7.</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Wrench className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">Chính sách linh kiện thay thế</dt>
                  <dd className="text-muted">{sparePolicy}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">Giao hàng & lắp đặt 3–5 ngày toàn quốc</dt>
                  <dd className="text-muted">Miễn phí lắp đặt nội thành TP.HCM & Hà Nội, đặt cọc 30% khi chốt đơn.</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        {specsEntries.length > 0 ? (
          <section className="mt-14">
            <h2 className="font-display text-xl font-extrabold uppercase leading-[1.38] tracking-normal text-navy md:text-2xl">Thông số kỹ thuật</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-line">
                  {specsEntries.map(([key, val]) => (
                    <tr key={key} className="odd:bg-surface-alt even:bg-white">
                      <th scope="row" className="w-2/5 px-5 py-3.5 font-bold text-navy">{key}</th>
                      <td className="px-5 py-3.5 text-ink">{String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="mt-14 border-t border-line pt-12">
            <h2 className="font-display text-xl font-extrabold uppercase leading-[1.38] tracking-normal text-navy md:text-2xl">Sản phẩm liên quan</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <li key={item.id} className="overflow-hidden rounded-2xl border border-line bg-surface-alt shadow-sm hover:shadow-md">
                  <Link href={`/cua-hang/${item.slug}`} className="block">
                    <SmartImage
                      publicId={item.image_public_id}
                      alt={item.name}
                      aspectClass="aspect-[4/3]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="p-4">
                      <h3 className="line-clamp-2 text-sm font-extrabold text-navy">{item.name}</h3>
                      <p className="mt-2 text-sm font-extrabold text-navy">{formatProductPrice(item)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
