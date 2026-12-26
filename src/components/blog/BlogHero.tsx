import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { formatDateVi, getPostReadMinutes, getPostTopicRaw } from "@/lib/blog-helpers";
import { getBlogHeroDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  readStringOverride,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Post } from "@/types/database";

export interface BlogHeroProps {
  posts: readonly Post[];
  topicsCount: number;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function BlogHero({
  posts,
  topicsCount,
  overrides,
  onSelectField,
  activeField,
}: BlogHeroProps) {
  const featured = posts.find((p) => Boolean(p.is_featured)) ?? posts[0] ?? null;
  const data = mergeSectionData(getBlogHeroDefaultData(), overrides);
  const featuredImage = readStringOverride(overrides, "featuredImage") || featured?.cover_public_id || null;
  const featuredImageAlt =
    readStringOverride(overrides, "featuredImageAlt") ||
    featured?.title ||
    data.featuredImageAlt;

  const eyebrowAttr = studioEditAttr(onSelectField, "eyebrow", activeField);
  const titleAttr = studioEditAttr(onSelectField, "title", activeField);
  const descAttr = studioEditAttr(onSelectField, "description", activeField);
  const statsAttr = studioEditAttr(onSelectField, "stats", activeField);
  const featuredAttr = studioEditAttr(onSelectField, "featured", activeField);
  const imageAttr = studioEditAttr(onSelectField, "featured_image", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site pb-14 pt-12 md:pb-20 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-6">
            <p
              className={`eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent ${eyebrowAttr.className}`}
              onClick={eyebrowAttr.onClick}
              title={eyebrowAttr.title}
              data-studio-field={eyebrowAttr["data-studio-field"]}
            >
              <BookOpen className="size-4 shrink-0" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h1
              className={`heading-hero ${titleAttr.className}`}
              onClick={titleAttr.onClick}
              title={titleAttr.title}
              data-studio-field={titleAttr["data-studio-field"]}
            >
              {data.title}
            </h1>
            <p
              className={`max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg ${descAttr.className}`}
              onClick={descAttr.onClick}
              title={descAttr.title}
              data-studio-field={descAttr["data-studio-field"]}
            >
              {data.description}
            </p>

            <dl
              className={`grid max-w-md grid-cols-2 gap-4 border-t border-white/15 pt-5 ${statsAttr.className}`}
              onClick={statsAttr.onClick}
              title={statsAttr.title}
              data-studio-field={statsAttr["data-studio-field"]}
            >
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <BookOpen className="size-4 text-accent" aria-hidden="true" />
                  {data.statPostsLabel}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-cta md:text-3xl">{posts.length}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Layers className="size-4 text-accent" aria-hidden="true" />
                  {data.statTopicsLabel}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-white md:text-3xl">{topicsCount}</dd>
              </div>
            </dl>
          </div>

          {featured ? (
            <article className="overflow-hidden rounded-3xl border border-white/15 bg-navy-light/80 shadow-xl">
              <div
                className={imageAttr.className}
                onClick={imageAttr.onClick}
                title={imageAttr.title}
                data-studio-field={imageAttr["data-studio-field"]}
              >
                <Link href={`/bai-viet/${featured.slug}`} className="block">
                  <SmartImage
                    publicId={featuredImage}
                    alt={featuredImageAlt}
                    priority
                    aspectClass="aspect-[16/9]"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </Link>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full bg-cta px-2.5 py-0.5 font-extrabold uppercase text-navy ${featuredAttr.className}`}
                    onClick={featuredAttr.onClick}
                    title={featuredAttr.title}
                    data-studio-field={featuredAttr["data-studio-field"]}
                  >
                    {data.featuredBadge}
                  </span>
                  {getPostTopicRaw(featured) ? (
                    <span className="rounded-full bg-navy px-2.5 py-0.5 font-semibold text-accent">
                      {getPostTopicRaw(featured)}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {getPostReadMinutes(featured)} phút đọc
                  </span>
                  {featured.published_at ? (
                    <span className="text-slate-300">· {formatDateVi(featured.published_at)}</span>
                  ) : null}
                </div>

                <h2 className="mt-3 text-xl font-extrabold leading-snug text-white md:text-2xl">
                  <Link href={`/bai-viet/${featured.slug}`} className="hover:text-cta">
                    {featured.title}
                  </Link>
                </h2>
                {featured.excerpt ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-200">{featured.excerpt}</p>
                ) : null}
                <Link
                  href={`/bai-viet/${featured.slug}`}
                  className={`btn-cta mt-5 ${featuredAttr.className}`}
                  onClick={featuredAttr.onClick}
                  title={featuredAttr.title}
                  data-studio-field={featuredAttr["data-studio-field"]}
                >
                  {data.featuredCtaLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </div>
  );
}
