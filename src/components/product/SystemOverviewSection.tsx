import { Cpu, Droplets, Gauge, PackageCheck, Sparkles, Wind, Wrench, Zap } from "lucide-react";
import { getProductSystemOverviewDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface SystemOverviewSectionProps {
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const ITEM_ICON_MAP = {
  cpu: Cpu,
  gauge: Gauge,
  sparkles: Sparkles,
  wind: Wind,
  droplets: Droplets,
  wrench: Wrench,
} as const;
const ITEM_ICONS = [Cpu, Gauge, Sparkles, Wind, Droplets, Wrench] as const;

export default function SystemOverviewSection({
  overrides,
  onSelectField,
  activeField,
}: SystemOverviewSectionProps = {}) {
  const data = mergeSectionData(getProductSystemOverviewDefaultData(), overrides);
  const customCompat = typeof overrides?.compatNote === "string" && overrides.compatNote.trim().length > 0;
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const totalCount = String(data.items.length).padStart(2, "0");

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end ${headerEdit.className}`.trim()}
        >
          <div>
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <PackageCheck className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">
              {data.title}
            </h2>
          </div>
          <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface-alt p-4 text-sm leading-relaxed text-ink">
            <Zap className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
            {customCompat ? (
              <span>{data.compatNote}</span>
            ) : (
              <span>
                Bộ điều khiển <strong>BlinkPay</strong> tương thích linh hoạt cả máy rửa xe <strong>1 pha</strong> lẫn{" "}
                <strong>3 pha</strong> — có thể lắp thêm cho điểm sẵn có hoặc đầu tư trọn bộ 6 nhóm thiết bị.
              </span>
            )}
          </p>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item, idx) => {
            const Icon =
              ITEM_ICON_MAP[item.icon as keyof typeof ITEM_ICON_MAP] ??
              ITEM_ICONS[idx % ITEM_ICONS.length];
            const itemEdit = studioEditAttr(onSelectField, `items:${idx}`, activeField);
            return (
              <li
                key={`${idx}-${item.code}`}
                {...itemEdit}
                className={`flex flex-col rounded-2xl border border-line bg-surface-alt p-6 shadow-sm transition-shadow duration-200 hover:shadow-md ${itemEdit.className}`.trim()}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-muted">{item.code} / {totalCount}</span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-navy">{item.name}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-navy-light">{item.tag}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{item.desc}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
