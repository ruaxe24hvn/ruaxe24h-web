import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  isExternalStudioHref,
  sanitizeStudioHref,
  type StudioBlockByType,
} from "@/lib/studio/schema";

interface PricingBlockProps {
  block: StudioBlockByType<"pricing">;
}

function getPricingGridClass(count: number): string {
  if (count <= 1) return "mx-auto max-w-md";
  if (count === 2) return "@md:grid-cols-2 mx-auto max-w-4xl";
  if (count === 4) return "@md:grid-cols-2 @3xl:grid-cols-4";
  return "@md:grid-cols-2 @2xl:grid-cols-3";
}

export default function PricingBlock({ block }: PricingBlockProps) {
  const { props } = block;
  const isSoft = props.theme === "soft";

  return (
    <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div className="mx-auto max-w-2xl text-center">
          {props.eyebrow ? (
            <p className="eyebrow-pill bg-accent-soft text-navy">{props.eyebrow}</p>
          ) : null}
          <h2 className="heading-section mt-4 text-navy">{props.title}</h2>
          {props.description ? (
            <p className="mt-4 text-base leading-[1.7] text-muted">{props.description}</p>
          ) : null}
        </div>

        <div className={`mt-10 grid gap-6 @md:mt-12 ${getPricingGridClass(props.plans.length)}`}>
          {props.plans.map((plan) => {
            const href = sanitizeStudioHref(plan.ctaHref || "/lien-he");
            const features = plan.features.map((f) => f.trim()).filter(Boolean);
            const btnLabel = plan.ctaLabel.trim() || "Nhận tư vấn gói này";
            const btnClass = plan.highlighted
              ? "btn-cta w-full"
              : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-navy-light";

            return (
              <article
                key={plan.id}
                className={`flex flex-col rounded-3xl border p-6 @md:p-7 ${
                  plan.highlighted
                    ? "border-cta bg-navy text-white shadow-lg ring-2 ring-cta/30"
                    : "border-line bg-white text-navy shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-extrabold leading-snug">{plan.name}</h3>
                  {plan.badge ? (
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                        plan.highlighted ? "bg-cta text-navy" : "bg-accent-soft text-navy"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-baseline gap-1.5">
                  <span className={`text-3xl font-extrabold ${plan.highlighted ? "text-cta" : "text-navy"}`}>
                    {plan.price}
                  </span>
                  {plan.unit ? (
                    <span className={`text-sm font-semibold ${plan.highlighted ? "text-slate-300" : "text-muted"}`}>
                      {plan.unit}
                    </span>
                  ) : null}
                </div>

                {plan.description ? (
                  <p className={`mt-3 text-sm leading-relaxed ${plan.highlighted ? "text-slate-200" : "text-muted"}`}>
                    {plan.description}
                  </p>
                ) : null}

                {features.length > 0 ? (
                  <ul
                    className={`mt-6 flex-1 space-y-2.5 border-t pt-5 text-sm ${
                      plan.highlighted ? "border-white/15 text-slate-100" : "border-line text-ink"
                    }`}
                  >
                    {features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 size-4 shrink-0 ${plan.highlighted ? "text-cta" : "text-accent"}`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex-1" />
                )}

                <div className="mt-6 pt-1">
                  {isExternalStudioHref(href) || href.startsWith("tel:") || href.startsWith("mailto:") ? (
                    <a
                      href={href}
                      target={isExternalStudioHref(href) ? "_blank" : undefined}
                      rel={isExternalStudioHref(href) ? "noopener noreferrer" : undefined}
                      className={btnClass}
                    >
                      {btnLabel}
                      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link href={href} className={btnClass}>
                      {btnLabel}
                      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
