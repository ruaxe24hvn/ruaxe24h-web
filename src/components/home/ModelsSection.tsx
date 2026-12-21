import { ArrowRight, Building2, Layers, Store } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import type { PageSectionRow } from "@/types/database";

export interface ModelsSectionProps {
  section?: PageSectionRow;
}

const MODEL_CARDS = [
  {
    key: "single",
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
    icon: Building2,
    badge: "Quy mô nhiều chi nhánh",
    title: "Chuỗi nhiều điểm rửa xe",
    description:
      "Quản lý đồng bộ hàng chục điểm rửa xe trên một tài khoản duy nhất. Theo dõi doanh thu theo từng máy, đối soát tự động và phân quyền vận hành từ xa.",
    cta: "Tư vấn giải pháp chuỗi điểm",
    imageKey: "chain_image_public_id",
  },
] as const;

export default function ModelsSection({ section }: ModelsSectionProps) {
  const cfg = (section?.config ?? {}) as Record<string, unknown>;

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-bold uppercase leading-snug tracking-[0.06em] text-navy">
            <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
            Mô hình vận hành linh hoạt
          </p>
          <h2 className="mt-4 font-display text-2xl font-extrabold uppercase leading-[1.35] tracking-normal text-navy md:text-4xl md:leading-[1.3]">
            PHÙ HỢP MỌI QUY MÔ ĐIỂM RỬA XE
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            Dù bắt đầu từ một máy rửa xe hay mở rộng thành chuỗi nhiều điểm, hệ thống đều dễ dàng lắp đặt và mở rộng.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-2">
          {MODEL_CARDS.map(({ key, icon: Icon, badge, title, description, cta, imageKey }) => {
            const publicId = typeof cfg[imageKey] === "string" ? String(cfg[imageKey]) : null;
            return (
              <article
                key={key}
                className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                <div className="p-4 pb-0">
                  <SmartImage
                    publicId={publicId}
                    alt={title}
                    aspectClass="aspect-[16/10]"
                    sizes="(max-width: 768px) 100vw, 48vw"
                    className="rounded-2xl"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-bold leading-none text-navy">
                    <Icon className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {badge}
                  </span>
                  <h3 className="mt-3.5 font-display text-xl font-extrabold leading-snug text-navy md:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted md:text-base">{description}</p>
                  <a
                    href="#tu-van"
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-navy transition-colors duration-200 hover:text-cta-hover"
                  >
                    {cta}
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
