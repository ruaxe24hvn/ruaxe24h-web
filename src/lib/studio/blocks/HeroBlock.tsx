import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  isExternalStudioHref,
  sanitizeStudioHref,
  type StudioBlockByType,
} from "@/lib/studio/schema";

interface HeroBlockProps {
  block: StudioBlockByType<"hero">;
}

function ActionLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className: string;
}) {
  const safeHref = sanitizeStudioHref(href);
  if (isExternalStudioHref(safeHref) || safeHref.startsWith("tel:") || safeHref.startsWith("mailto:")) {
    return (
      <a
        href={safeHref}
        target={isExternalStudioHref(safeHref) ? "_blank" : undefined}
        rel={isExternalStudioHref(safeHref) ? "noopener noreferrer" : undefined}
        className={className}
      >
        {label}
      </a>
    );
  }
  return (
    <Link href={safeHref} className={className}>
      {label}
    </Link>
  );
}

export default function HeroBlock({ block }: HeroBlockProps) {
  const { props } = block;
  const isLight = props.theme === "light";
  const isGradient = props.theme === "blue-gradient";

  const surfaceClass = isLight
    ? "border-b border-line bg-white text-navy"
    : isGradient
      ? "bg-gradient-to-br from-[#061b30] via-navy to-[#0073b5] text-white"
      : "hero-surface";

  const eyebrowClass = isLight
    ? "eyebrow-pill bg-accent-soft text-navy"
    : "eyebrow-pill border border-accent/40 bg-navy-light/90 text-accent";

  const descClass = isLight ? "text-muted" : "text-slate-200";
  const secondaryBtnClass = isLight
    ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/25 bg-white px-5 py-2.5 text-base font-semibold text-navy transition-colors duration-200 hover:border-accent hover:bg-accent-soft/60"
    : "btn-ghost";

  const hasImage = Boolean(props.imagePublicId.trim());

  return (
    <div className={`@container ${surfaceClass}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div
          className={`grid items-center gap-8 @3xl:gap-12 ${
            hasImage ? "@3xl:grid-cols-[1.12fr_0.88fr]" : "max-w-3xl"
          }`}
        >
          <div className="space-y-5">
            {props.eyebrow ? (
              <p className={eyebrowClass}>{props.eyebrow}</p>
            ) : null}

            <h2 className="heading-hero">
              <span className="block">{props.title}</span>
              {props.highlightText ? (
                <span className="mt-1 block text-cta">{props.highlightText}</span>
              ) : null}
            </h2>

            {props.description ? (
              <p className={`max-w-2xl text-base leading-[1.7] @md:text-lg ${descClass}`}>
                {props.description}
              </p>
            ) : null}

            {props.primaryCtaLabel || props.secondaryCtaLabel ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {props.primaryCtaLabel ? (
                  <ActionLink
                    href={props.primaryCtaHref}
                    label={props.primaryCtaLabel}
                    className="btn-cta"
                  />
                ) : null}
                {props.secondaryCtaLabel ? (
                  <ActionLink
                    href={props.secondaryCtaHref}
                    label={props.secondaryCtaLabel}
                    className={secondaryBtnClass}
                  />
                ) : null}
              </div>
            ) : null}

            {props.primaryCtaLabel && isLight ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                Hỗ trợ khảo sát & tư vấn kỹ thuật 24/7 trên toàn quốc
              </p>
            ) : null}
          </div>

          {hasImage ? (
            <div
              className={`overflow-hidden rounded-3xl border shadow-xl ${
                isLight ? "border-line bg-surface-alt" : "border-white/15 bg-navy-light/50"
              }`}
            >
              <SmartImage
                publicId={props.imagePublicId}
                alt={props.imageAlt || props.title}
                aspectClass="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
