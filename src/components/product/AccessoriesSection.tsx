import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { formatVnd } from "@/lib/page-helpers";
import { sanitizeStudioHref } from "@/lib/studio/schema";
import { getProductAccessoriesDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Product } from "@/types/database";

export interface AccessoriesSectionProps {
  products: readonly Product[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function AccessoriesSection({
  products,
  overrides,
  onSelectField,
  activeField,
}: AccessoriesSectionProps) {
  const featured = products.slice(0, 3);
  const data = mergeSectionData(getProductAccessoriesDefaultData(), overrides);
  const shopCtaHref = sanitizeStudioHref(data.shopCtaHref, "/cua-hang");
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const shopCardEdit = studioEditAttr(onSelectField, "shop_card", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div {...headerEdit} className={`max-w-2xl ${headerEdit.className}`.trim()}>
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <ShoppingBag className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {data.title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {data.description}
          </p>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => {
            const priceText =
              item.price && item.price > 0
                ? formatVnd(item.price)
                : item.price_label || "Liên hệ báo giá";

            return (
              <li
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-alt shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <SmartImage
                  publicId={item.image_public_id}
                  alt={item.name}
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-extrabold text-navy">{item.name}</h3>
                  {item.short_desc ? (
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted md:text-sm">
                      {item.short_desc}
                    </p>
                  ) : (
                    <span className="flex-1" />
                  )}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <span className="text-sm font-extrabold text-navy">{priceText}</span>
                    {item.warranty_months ? (
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-navy">
                        BH {item.warranty_months} tháng
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}

          <li
            {...shopCardEdit}
            className={`flex flex-col justify-between rounded-2xl bg-navy p-6 text-white shadow-sm ${shopCardEdit.className}`.trim()}
          >
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy-light text-cta">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-extrabold uppercase">{data.shopCardTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {data.shopCardDescription}
              </p>
            </div>
            <Link href={shopCtaHref} className="btn-cta mt-6 w-full">
              {data.shopCtaLabel}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
