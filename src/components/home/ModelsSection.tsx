import { ArrowRight, Building2, Layers, Store } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { PageSectionRow } from "@/types/database";

export interface ModelsSectionProps {
  section?: PageSectionRow;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const MODEL_CARDS = [
  {
    key: "single",
    groupKey: "single_card",
    icon: Store,
    badge: "Quy mô 1 – 5 máy",
    title: "Một hoặc vài máy rửa xe",
    description:
      "Phù hợp chủ mặt bằng muốn mở điểm rửa xe tự phục vụ hoặc nâng cấp máy sẵn có sang quét QR. Chi phí đầu tư gọn, tự động vận hành 24/7 không cần thuê thu ngân.",
    cta: "Tư vấn cho điểm rửa xe nhỏ",
    imageKey: "single_image_public_id",
  },
  {
    key: "chain",
    groupKey: "chain_card",
    icon: Building2,
    badge: "Quy mô nhiều chi nhánh",
    title: "Chuỗi nhiều điểm rửa xe",
    description:
      "Quản lý đồng bộ hàng chục điểm rửa xe trên một tài khoản duy nhất. Theo dõi doanh thu theo từng máy, đối soát tự động và phân quyền vận hành từ xa.",
    cta: "Tư vấn giải pháp chuỗi điểm",
    imageKey: "chain_image_public_id",
  },
] as const;

export default function ModelsSection({
  section,
  overrides,
  onSelectField,
  activeField,
}: ModelsSectionProps) {
  const cfg = (section?.config ?? {}) as Record<string, unknown>;
  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  const eyebrow = pickOverride(overrides, "eyebrow", "Mô hình vận hành linh hoạt");
  const sectionTitle = pickOverride(overrides, "title", "PHÙ HỢP MỌI QUY MÔ ĐIỂM RỬA XE");
  const sectionDesc = pickOverride(
    overrides,
    "description",
    "Dù bắt đầu từ một máy rửa xe hay mở rộng thành chuỗi nhiều điểm, hệ thống đều dễ dàng lắp đặt và mở rộng.",
  );

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {sectionTitle}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {sectionDesc}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-2">
          {MODEL_CARDS.map(({ key, groupKey, icon: Icon, badge, title, description, cta, imageKey }) => {
            const dbImg = typeof cfg[imageKey] === "string" ? String(cfg[imageKey]) : "";
            const publicId = pickOverride(overrides, `${key}Image`, dbImg) || null;
            const cardBadge = pickOverride(overrides, `${key}Badge`, badge);
            const cardTitle = pickOverride(overrides, `${key}Title`, title);
            const cardDesc = pickOverride(overrides, `${key}Description`, description);
            const cardCta = pickOverride(overrides, `${key}CtaLabel`, cta);
            const cardHref = pickOverride(overrides, `${key}CtaHref`, "#tu-van");
            const cardAlt = pickOverride(overrides, `${key}ImageAlt`, cardTitle);
            const cardEdit = studioEditAttr(onSelectField, groupKey, activeField);

            return (
              <article
                key={key}
                {...cardEdit}
                className={`flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md ${cardEdit.className}`.trim()}
              >
                <div className="p-4 pb-0">
                  <SmartImage
                    publicId={publicId}
                    alt={cardAlt}
                    aspectClass="aspect-[16/10]"
                    sizes="(max-width: 768px) 100vw, 48vw"
                    className="rounded-2xl"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold leading-none text-navy">
                    <Icon className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {cardBadge}
                  </span>
                  <h3 className="mt-3.5 font-display text-xl font-extrabold leading-snug text-navy md:text-2xl">
                    {cardTitle}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted md:text-base">{cardDesc}</p>
                  <a
                    href={cardHref}
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-navy transition-colors duration-200 hover:text-cta-hover"
                  >
                    {cardCta}
                    <ArrowRight className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
