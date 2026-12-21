import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight, Clock, List, Phone, User } from "lucide-react";
import MarkdownContent from "@/components/blog/MarkdownContent";
import SmartImage from "@/components/media/SmartImage";
import { formatDateVi, getPostMarkdown, getPostReadMinutes, getPostTopicRaw } from "@/lib/blog-helpers";
import { parseMarkdown } from "@/lib/markdown";
import { normalizePhoneHref } from "@/lib/page-helpers";
import type { Post, SiteSettings } from "@/types/database";

export interface ArticleDetailViewProps {
  post: Post;
  related: readonly Post[];
  settings: SiteSettings;
}

export default function ArticleDetailView({ post, related, settings }: ArticleDetailViewProps) {
  const { blocks, toc } = parseMarkdown(getPostMarkdown(post));
  const readMinutes = getPostReadMinutes(post);
  const dateText = formatDateVi(post.published_at ?? post.created_at);
  const topicRaw = getPostTopicRaw(post);
  const phoneHref = normalizePhoneHref(settings.phone_display);

  return (
    <article className="bg-white py-10 md:py-16">
      <div className="container-site">
        <nav aria-label="Đường dẫn bài viết" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-navy">Trang chủ</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <Link href="/bai-viet" className="hover:text-navy">Bài viết</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="line-clamp-1 font-semibold text-navy">{post.title}</span>
        </nav>

        <header className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-muted">
            {topicRaw ? <span className="rounded-full bg-accent-soft px-3 py-1 font-bold text-navy">{topicRaw}</span> : null}
            {dateText ? (
              <span className="inline-flex items-center gap-1.5"><Calendar className="size-4 text-accent" aria-hidden="true" />{dateText}</span>
            ) : null}
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-accent" aria-hidden="true" />{readMinutes} phút đọc</span>
            {post.author ? (
              <span className="inline-flex items-center gap-1.5"><User className="size-4 text-accent" aria-hidden="true" />{post.author}</span>
            ) : null}
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-[1.35] tracking-normal text-navy md:text-5xl md:leading-[1.28]">{post.title}</h1>
          {post.excerpt ? <p className="text-base leading-relaxed text-muted md:text-lg">{post.excerpt}</p> : null}
        </header>

        {post.cover_public_id ? (
          <div className="mt-8 overflow-hidden rounded-3xl border border-line">
            <SmartImage publicId={post.cover_public_id} alt={post.title} priority aspectClass="aspect-[21/9]" sizes="(max-width: 1024px) 100vw, 1200px" />
          </div>
        ) : null}

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px] lg:items-start">
          <div className="min-w-0">
            {toc.length > 0 ? (
              <details className="mb-8 rounded-2xl border border-line bg-surface-alt p-5 lg:hidden">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-navy [&::-webkit-details-marker]:hidden">
                  <List className="size-4 text-accent" aria-hidden="true" />
                  Mục lục bài viết ({toc.length})
                </summary>
                <ol className="mt-3 space-y-2 border-t border-line pt-3 text-sm">
                  {toc.map((item, i) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="inline-flex min-h-9 items-center text-navy hover:text-cta-hover">{i + 1}. {item.text}</a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            <MarkdownContent blocks={blocks} />

            <aside className="mt-12 rounded-3xl bg-navy p-6 text-white shadow-md md:p-8">
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Tư vấn triển khai thực tế</p>
              <h2 className="mt-2 font-display text-xl font-extrabold uppercase leading-[1.38] tracking-normal md:text-2xl">
                BẠN ĐANG CÂN NHẮC MỞ ĐIỂM RỬA XE TỰ PHỤC VỤ?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 md:text-base">
                Nhận dự toán chi phí, phương án đấu nối máy 1 pha/3 pha và lộ trình hoàn vốn sát thực tế mặt bằng từ đội ngũ kỹ thuật {settings.brand_name}.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href="/lien-he" className="btn-cta">
                  Nhận tư vấn miễn phí
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href={phoneHref} className="btn-ghost">
                  <Phone className="size-4" aria-hidden="true" />
                  Gọi {settings.phone_display}
                </a>
              </div>
            </aside>
          </div>

          {toc.length > 0 ? (
            <aside className="hidden lg:sticky lg:top-24 lg:block">
              <nav aria-label="Mục lục bài viết" className="rounded-2xl border border-line bg-surface-alt p-5">
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy">
                  <List className="size-4 text-accent" aria-hidden="true" />
                  Mục lục
                </p>
                <ol className="mt-3 space-y-2 border-t border-line pt-3 text-sm">
                  {toc.map((item, i) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="block py-1 text-muted transition-colors duration-200 hover:text-navy">{i + 1}. {item.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          ) : null}
        </div>

        {related.length > 0 ? (
          <section className="mt-14 border-t border-line pt-12">
            <h2 className="font-display text-xl font-extrabold uppercase leading-[1.38] tracking-normal text-navy md:text-2xl">Bài viết liên quan</h2>
            <ul className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-alt shadow-sm hover:shadow-md">
                  <Link href={`/bai-viet/${item.slug}`} className="block">
                    <SmartImage
                      publicId={item.cover_public_id}
                      alt={item.title}
                      aspectClass="aspect-[16/10]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="p-5">
                      <p className="text-xs font-semibold text-muted">{getPostReadMinutes(item)} phút đọc</p>
                      <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold text-navy">{item.title}</h3>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
