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
import type { Post } from "@/types/database";

export interface BlogPostGridProps {
  posts: readonly Post[];
  topics: readonly (BlogTopicDef & { count: number })[];
  activeTopic: string;
}

export default function BlogPostGrid({ posts, topics, activeTopic }: BlogPostGridProps) {
  const filtered = activeTopic
    ? posts.filter((p) => getPostTopicSlug(p) === activeTopic)
    : posts;
  const activeLabel = activeTopic ? getTopicLabel(activeTopic, topics) : "";

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <Newspaper className="size-4 text-accent" aria-hidden="true" />
              {activeLabel ? `Chủ đề: ${activeLabel}` : "Thư viện bài viết"} ({filtered.length})
            </p>
            <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
              {activeLabel ? `BÀI VIẾT VỀ ${activeLabel.toUpperCase()}` : "BÀI VIẾT MỚI NHẤT"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/bai-viet#danh-sach-bai-viet"
              className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 ${
                !activeTopic ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-navy"
              }`}
            >
              Tất cả ({posts.length})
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
          <div className="mt-10 rounded-2xl border border-line bg-surface-alt p-10 text-center">
            <p className="text-base font-bold text-navy">Chưa có bài viết nào trong chủ đề này.</p>
            <Link href="/bai-viet#danh-sach-bai-viet" className="btn-cta mt-4">
              Xem toàn bộ bài viết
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
                      className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-navy hover:text-cta-hover"
                    >
                      Đọc chi tiết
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
