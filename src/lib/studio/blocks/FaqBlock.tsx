import { ChevronDown, HelpCircle } from "lucide-react";
import { safeJsonLd } from "@/lib/page-helpers";
import type { StudioBlockByType } from "@/lib/studio/schema";

interface FaqBlockProps {
  block: StudioBlockByType<"faq">;
  disableJsonLd?: boolean;
}

export default function FaqBlock({ block, disableJsonLd = false }: FaqBlockProps) {
  const { props } = block;
  if (props.items.length === 0) return null;

  const isSoft = props.theme === "soft";
  const shouldEmitJsonLd = props.enableJsonLd && !disableJsonLd;

  const jsonLd = shouldEmitJsonLd
    ? safeJsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: props.items.map((item) => ({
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
    <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
      {jsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      ) : null}
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div className="mx-auto max-w-2xl text-center">
          {props.eyebrow ? (
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <HelpCircle className="size-4 shrink-0 text-accent" aria-hidden="true" />
              {props.eyebrow}
            </p>
          ) : null}
          <h2 className="heading-section mt-4 text-navy">{props.title}</h2>
          {props.description ? (
            <p className="mt-4 text-base leading-[1.7] text-muted">{props.description}</p>
          ) : null}
        </div>

        <div className="mx-auto mt-10 max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm @md:mt-12">
          {props.items.map((item, idx) => (
            <details key={item.id} open={idx === 0} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-navy transition-colors duration-200 hover:bg-surface-alt [&::-webkit-details-marker]:hidden @md:px-6">
                <span>{item.question}</span>
                <ChevronDown
                  className="size-5 shrink-0 text-accent transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-5 pb-5 text-sm leading-relaxed text-muted @md:px-6 @md:text-base">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
