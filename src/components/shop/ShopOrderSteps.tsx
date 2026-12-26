import { ClipboardCheck, ShoppingBag, Truck } from "lucide-react";
import { resolveShopOrderStepsData } from "@/lib/studio/system-defaults";
import {
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface ShopOrderStepsProps {
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const STEP_ICON_MAP = {
  bag: ShoppingBag,
  clipboard: ClipboardCheck,
  truck: Truck,
} as const;
const STEP_ICONS = [ShoppingBag, ClipboardCheck, Truck] as const;

export default function ShopOrderSteps({
  overrides,
  onSelectField,
  activeField,
}: ShopOrderStepsProps = {}) {
  const data = resolveShopOrderStepsData(overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div
          className={`mx-auto max-w-2xl text-center ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Truck className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {data.steps.map((item, idx) => {
            const Icon =
              STEP_ICON_MAP[item.icon as keyof typeof STEP_ICON_MAP] ??
              STEP_ICONS[idx % STEP_ICONS.length];
            const stepAttr = studioEditAttr(onSelectField, `steps:${idx}`, activeField);
            return (
              <li
                key={`${idx}-${item.step}`}
                className={`flex flex-col rounded-2xl border border-line bg-surface-alt p-6 shadow-sm ${stepAttr.className}`}
                onClick={stepAttr.onClick}
                title={stepAttr.title}
                data-studio-field={stepAttr["data-studio-field"]}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-navy text-cta">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
