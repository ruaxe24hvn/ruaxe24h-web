import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  isExternalStudioHref,
  sanitizeStudioHref,
  type StudioBlockByType,
} from "@/lib/studio/schema";

interface MediaTextBlockProps {
  block: StudioBlockByType<"media_text">;
}

export default function MediaTextBlock({ block }: MediaTextBlockProps) {
  const { props } = block;
  const isSoft = props.theme === "soft";
  const imageLeft = props.imagePosition === "left";
  const paragraphs = props.body
    .split(/\n{2,}|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const bullets = props.bullets.map((b) => b.trim()).filter(Boolean);
  const ctaHref = sanitizeStudioHref(props.ctaHref);

  return (
    <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div className="grid items-center gap-8 @3xl:grid-cols-2 @3xl:gap-12">
          <div className={imageLeft ? "@3xl:order-1" : "@3xl:order-2"}>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
              <SmartImage
                publicId={props.imagePublicId || null}
                alt={props.imageAlt || props.title}
                aspectClass="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>

          <div className={`space-y-5 ${imageLeft ? "@3xl:order-2" : "@3xl:order-1"}`}>
            {props.eyebrow ? (
              <p className="eyebrow-pill bg-accent-soft text-navy">{props.eyebrow}</p>
            ) : null}

            <h2 className="heading-section text-navy">{props.title}</h2>

            {paragraphs.length > 0 ? (
              <div className="space-y-3 text-base leading-[1.7] text-muted">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            ) : null}

            {bullets.length > 0 ? (
              <ul className="space-y-2.5 pt-1">
                {bullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink @md:text-base">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {props.ctaLabel ? (
              <div className="pt-2">
                {isExternalStudioHref(ctaHref) || ctaHref.startsWith("tel:") || ctaHref.startsWith("mailto:") ? (
                  <a
                    href={ctaHref}
                    target={isExternalStudioHref(ctaHref) ? "_blank" : undefined}
                    rel={isExternalStudioHref(ctaHref) ? "noopener noreferrer" : undefined}
                    className="btn-cta"
                  >
                    {props.ctaLabel}
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <Link href={ctaHref} className="btn-cta">
                    {props.ctaLabel}
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
