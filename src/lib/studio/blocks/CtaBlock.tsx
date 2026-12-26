import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { NAP } from "@/lib/default-data";
import {
  isExternalStudioHref,
  sanitizeStudioHref,
  type StudioBlockByType,
} from "@/lib/studio/schema";

interface CtaBlockProps {
  block: StudioBlockByType<"cta">;
}

function CtaActionLink({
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

export default function CtaBlock({ block }: CtaBlockProps) {
  const { props } = block;
  const isSoft = props.theme === "soft";
  const isGradient = props.theme === "blue-gradient";

  const bannerClass = isSoft
    ? "border border-accent/30 bg-accent-soft text-navy"
    : isGradient
      ? "bg-gradient-to-r from-navy via-navy-light to-[#0073b5] text-white"
      : "bg-navy text-white";

  const eyebrowClass = isSoft
    ? "eyebrow-pill bg-white text-navy shadow-xs"
    : "eyebrow-pill border border-accent/40 bg-navy-light text-accent";

  const secondaryBtnClass = isSoft
    ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/25 bg-white px-5 py-2.5 text-base font-semibold text-navy transition-colors duration-200 hover:bg-navy hover:text-white"
    : "btn-ghost";

  return (
    <div className={`@container ${isSoft ? "bg-white" : "bg-surface-alt"}`}>
      <div className="container-site py-10 @md:py-14">
        <div className={`rounded-3xl px-6 py-10 text-center shadow-lg @md:px-10 @md:py-14 ${bannerClass}`}>
          <div className="mx-auto max-w-3xl space-y-5">
            {props.eyebrow ? <p className={eyebrowClass}>{props.eyebrow}</p> : null}

            <h2 className="heading-section">{props.title}</h2>

            {props.description ? (
              <p
                className={`mx-auto max-w-2xl text-base leading-[1.7] ${
                  isSoft ? "text-muted" : "text-slate-200"
                }`}
              >
                {props.description}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {props.primaryCtaLabel ? (
                <CtaActionLink
                  href={props.primaryCtaHref}
                  label={props.primaryCtaLabel}
                  className="btn-cta"
                />
              ) : null}

              {props.secondaryCtaLabel ? (
                <CtaActionLink
                  href={props.secondaryCtaHref}
                  label={props.secondaryCtaLabel}
                  className={secondaryBtnClass}
                />
              ) : null}
            </div>

            {props.showHotline || props.showZalo ? (
              <div
                className={`mt-6 flex flex-wrap items-center justify-center gap-3 border-t pt-6 ${
                  isSoft ? "border-navy/10" : "border-white/15"
                }`}
              >
                {props.showHotline ? (
                  <a
                    href={NAP.phoneHref}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors duration-200 ${
                      isSoft
                        ? "bg-navy text-white hover:bg-navy-light"
                        : "bg-navy-light text-cta hover:bg-white hover:text-navy"
                    }`}
                  >
                    <Phone className="size-4 shrink-0" aria-hidden="true" />
                    Hotline: {NAP.phoneDisplay}
                  </a>
                ) : null}

                {props.showZalo ? (
                  <a
                    href={NAP.zaloHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors duration-200 ${
                      isSoft
                        ? "border border-accent bg-white text-navy hover:bg-accent hover:text-white"
                        : "border border-accent/60 bg-accent/20 text-white hover:bg-accent hover:text-white"
                    }`}
                  >
                    <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                    Chat Zalo: {NAP.phoneDisplay}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
