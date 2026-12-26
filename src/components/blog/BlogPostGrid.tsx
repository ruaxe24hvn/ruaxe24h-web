import Link from "next/link";
import { ArrowRight, Calendar, Clock, Newspaper } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  formatDateVi,
  getPostReadMinutes,
  getPostTopicRaw,
  getPostTopicSlug,
  getTopicLabel,
  type BlogTopicDef,
} from "@/lib/blog-helpers";
import { getBlogPostGridDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Post } from "@/types/database";

export interface BlogPostGridProps {
  posts: readonly Post[];
  topics: readonly (BlogTopicDef & { count: number })[];
  activeTopic: string;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function BlogPostGrid({
  posts,
  topics,
  activeTopic,
  overrides,
  onSelectField,
  activeField,
}: BlogPostGridProps) {
  const filtered = activeTopic
    ? posts.filter((p) => getPostTopicSlug(p) === activeTopic)
    : posts;
  const activeLabel = activeTopic ? getTopicLabel(activeTopic, topics) : "";
  const data = mergeSectionData(getBlogPostGridDefaultData(), overrides);

  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const labelsAttr = studioEditAttr(onSelectField, "labels", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div
            className={headerAttr.className}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Newspaper className="size-4 text-accent" aria-hidden="true" />
              {activeLabel ? `Chủ đề: ${activeLabel}` : data.eyebrow} ({filtered.length})
            </p>
            <h2 className="heading-section mt-4 text-navy">
              {activeLabel ? `BÀI VIẾT VỀ ${activeLabel.toUpperCase()}` : data.title}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/bai-viet#danh-sach-bai-viet"
              className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 ${
                !activeTopic ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-navy"
              }`}
            >
              {data.allTabLabel} ({posts.length})
            </Link>
            {topics.filter((t) => t.count > 0 || t.slug === activeTopic).map((topic) => {
              const active = activeTopic === topic.slug;
              return (
                <Link
                  key={topic.slug}
                  href={`/bai-viet?topic=${encodeURIComponent(topic.slug)}#danh-sach-bai-viet`}
                  className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 ${
                    active ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-navy"
                  }`}
                >
                  {topic.label} ({topic.count})
                </Link>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            className={`mt-10 rounded-2xl border border-line bg-surface-alt p-10 text-center ${labelsAttr.className}`}
            onClick={labelsAttr.onClick}
            title={labelsAttr.title}
            data-studio-field={labelsAttr["data-studio-field"]}
          >
            <p className="text-base font-bold text-navy">{data.emptyText}</p>
            <Link href="/bai-viet#danh-sach-bai-viet" className="btn-cta mt-4">
              {data.viewAllButtonLabel}
            </Link>
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => {
              const readMinutes = getPostReadMinutes(post);
              const dateText = formatDateVi(post.published_at ?? post.created_at);
              const topicRaw = getPostTopicRaw(post);

              return (
                <li
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-alt shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <Link href={`/bai-viet/${post.slug}`} className="block">
                    <SmartImage
                      publicId={post.cover_public_id}
                      alt={post.title}
                      aspectClass="aspect-[16/10]"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      {topicRaw ? (
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-bold text-navy">
                          {topicRaw}
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5 text-accent" aria-hidden="true" />
                        {readMinutes} phút đọc
                      </span>
                      {dateText ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5 text-accent" aria-hidden="true" />
                          {dateText}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold leading-snug text-navy">
                      <Link href={`/bai-viet/${post.slug}`} className="hover:text-cta-hover">
                        {post.title}
                      </Link>
                    </h3>
                    {post.excerpt ? (
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                    ) : (
                      <span className="flex-1" />
                    )}
                    <Link
                      href={`/bai-viet/${post.slug}`}
                      className={`mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-navy hover:text-cta-hover ${labelsAttr.className}`}
                      onClick={labelsAttr.onClick}
                      title={labelsAttr.title}
                      data-studio-field={labelsAttr["data-studio-field"]}
                    >
                      {data.readMoreLabel}
                      <ArrowRight className="size-4 text-accent" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
