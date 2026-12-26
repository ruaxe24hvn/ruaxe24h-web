import { ChevronDown, HelpCircle } from "lucide-react";
import { safeJsonLd } from "@/lib/page-helpers";
import { studioEditAttr } from "@/lib/studio/system-sections";
import type { FaqItem } from "@/types/database";

export interface FaqSectionProps {
  faqs: readonly FaqItem[];
  eyebrow?: string;
  title?: string;
  description?: string;
  emptyText?: string;
  altBg?: boolean;
  disableJsonLd?: boolean;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

/**
 * Khối câu hỏi thường gặp dùng accordion thuần HTML `<details>/<summary>`
 * và tự động nhúng JSON-LD `FAQPage` chuẩn SEO.
 */
export default function FaqSection({
  faqs,
  eyebrow = "Câu hỏi thường gặp",
  title = "GIẢI ĐÁP THẮC MẮC PHỔ BIẾN",
  description = "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm trước khi lắp đặt và vận hành.",
  emptyText = "Danh sách câu hỏi thường gặp đang được cập nhật.",
  altBg = false,
  disableJsonLd = false,
  onSelectField,
  activeField,
}: FaqSectionProps) {
  if (faqs.length === 0 && !onSelectField) return null;

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);

  const jsonLd =
    !disableJsonLd && faqs.length > 0
      ? safeJsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        })
      : null;

  return (
    <div className={altBg ? "bg-surface-alt" : "bg-white"}>
      {jsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      ) : null}
      <div className="container-site py-14 md:py-20">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <HelpCircle className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {title}
          </h2>
          {description ? <p className="mt-4 text-base leading-[1.7] text-muted">{description}</p> : null}
        </div>

        <div className="mx-auto mt-10 max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm md:mt-12">
          {faqs.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">{emptyText}</p>
          ) : (
            faqs.map((item, idx) => (
              <details key={item.id} open={idx === 0} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-navy transition-colors duration-200 hover:bg-surface-alt [&::-webkit-details-marker]:hidden md:px-6">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="size-5 shrink-0 text-accent transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-5 pb-5 text-sm leading-relaxed text-muted md:px-6 md:text-base">
                  {item.answer}
                </div>
              </details>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
