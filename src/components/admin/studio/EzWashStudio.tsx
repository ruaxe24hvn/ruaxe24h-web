"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Layers,
  Monitor,
  SlidersHorizontal,
  Smartphone,
} from "lucide-react";
import { toggleSectionVisibilityAction } from "@/app/admin/actions/sections";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import StudioBlockInspector from "@/components/admin/studio/StudioBlockInspector";
import StudioCanvasPreview, {
  type StudioDraftState,
} from "@/components/admin/studio/StudioCanvasPreview";
import {
  EDIT_TYPE_BADGE,
  normalizeStudioPage,
  STUDIO_PAGES,
  type StudioPageKey,
} from "@/components/admin/studio/studio-config";
import type {
  FaqItem,
  PageSectionRow,
  Post,
  Product,
  Review,
  Station,
  VideoItem,
} from "@/types/database";

const SectionsManager = dynamic(() => import("@/components/admin/SectionsManager"), {
  loading: () => <div className="h-64 animate-pulse rounded-2xl border border-line bg-white" />,
});

export interface EzWashStudioProps {
  initialPage: string;
  initialDraft: StudioDraftState;
  sections: readonly PageSectionRow[];
  products: readonly Product[];
  posts: readonly Post[];
  stations: readonly Station[];
  reviews: readonly Review[];
  videos: readonly VideoItem[];
  faqs: readonly FaqItem[];
}

export default function EzWashStudio({
  initialPage,
  initialDraft,
  sections: initialSections,
  products,
  posts,
  stations,
  reviews,
  videos,
  faqs,
}: EzWashStudioProps) {
  const showAllInitially = initialPage.trim().toLowerCase() === "sections";
  const [studioMode, setStudioMode] = useState<"studio" | "all-blocks">(
    showAllInitially ? "all-blocks" : "studio",
  );
  const [pageKey, setPageKey] = useState<StudioPageKey>(() => normalizeStudioPage(initialPage));
  const [selectedBlockId, setSelectedBlockId] = useState<string>(() => {
    const p = STUDIO_PAGES.find((item) => item.key === normalizeStudioPage(initialPage)) ?? STUDIO_PAGES[1];
    return p.blocks[0]?.id ?? "";
  });
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [draft, setDraft] = useState<StudioDraftState>(initialDraft);
  const [sections, setSections] = useState<PageSectionRow[]>([...initialSections]);
  const [toggleFeedback, setToggleFeedback] = useState<FeedbackState | null>(null);
  const [, startToggle] = useTransition();

  const currentPage = STUDIO_PAGES.find((p) => p.key === pageKey) ?? STUDIO_PAGES[1];
  const currentBlockIdx = Math.max(
    0,
    currentPage.blocks.findIndex((b) => b.id === selectedBlockId),
  );
  const currentBlock = currentPage.blocks[currentBlockIdx] ?? currentPage.blocks[0];

  function updateUrlParam(val: string) {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", val);
      url.searchParams.delete("tab");
      window.history.replaceState(null, "", url.toString());
    }
  }

  function handleSelectPage(nextKey: StudioPageKey) {
    setStudioMode("studio");
    setPageKey(nextKey);
    const nextPage = STUDIO_PAGES.find((p) => p.key === nextKey);
    if (nextPage?.blocks[0]) setSelectedBlockId(nextPage.blocks[0].id);
    setToggleFeedback(null);
    updateUrlParam(nextKey);
  }

  function handleDraftChange(patch: Partial<StudioDraftState>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  function getSectionRow(sectionKey?: string): PageSectionRow | undefined {
    if (!sectionKey) return undefined;
    return sections.find((s) => s.key === sectionKey);
  }

  function handleToggleSection(sectionKey: string | undefined, field: "show_desktop" | "show_mobile") {
    if (!sectionKey) return;
    const row = sections.find((s) => s.key === sectionKey);
    if (!row) return;
    const updated: PageSectionRow = { ...row, [field]: !row[field] };
    const prev = sections;
    setToggleFeedback(null);
    setSections((list) => list.map((item) => (item.key === sectionKey ? updated : item)));
    startToggle(async () => {
      const res = await toggleSectionVisibilityAction({
        key: updated.key,
        page: updated.page,
        label: updated.label,
        sort_order: updated.sort_order,
        show_desktop: updated.show_desktop,
        show_mobile: updated.show_mobile,
      });
      setToggleFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setSections(prev);
    });
  }

  const currentSectionRow = getSectionRow(currentBlock?.sectionKey);

  const counts = {
    products: products.length,
    newProducts: products.filter((p) => p.is_new).length,
    posts: posts.length,
    roadmapPosts: posts.filter((p) => p.is_roadmap).length,
    stations: stations.length,
    reviews: reviews.length,
    videos: videos.length,
    homeFaqs: faqs.filter((f) => f.scope === "home").length,
    productFaqs: faqs.filter((f) => f.scope === "product").length,
    shopFaqs: faqs.filter((f) => f.scope === "shop").length,
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-accent">
              EZ Wash Visual Studio
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold text-navy">
              Xây dựng giao diện & Nội dung từng trang
            </h1>
            <p className="mt-1 text-xs text-muted">
              Chỉ hiển thị đúng các khối và dữ liệu đang dùng thực tế trên trang chính. Chọn khối bên trái để xem trước & chỉnh sửa trực tiếp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-line bg-surface-alt p-1">
              <button
                type="button"
                onClick={() => {
                  setStudioMode("studio");
                  updateUrlParam(pageKey);
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
                  studioMode === "studio" ? "bg-navy text-white" : "text-navy hover:bg-white"
                }`}
              >
                <Layers className="size-3.5" aria-hidden="true" />
                Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMode("all-blocks");
                  updateUrlParam("sections");
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
                  studioMode === "all-blocks" ? "bg-navy text-white" : "text-navy hover:bg-white"
                }`}
              >
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                Tất cả khối ({sections.length})
              </button>
            </div>

            {studioMode === "studio" ? (
              <div className="inline-flex rounded-xl border border-line bg-surface-alt p-1">
                <button
                  type="button"
                  aria-label="Xem trước Desktop"
                  onClick={() => setDevice("desktop")}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
                    device === "desktop" ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                  }`}
                >
                  <Monitor className="size-3.5 text-accent" aria-hidden="true" />
                  Desktop
                </button>
                <button
                  type="button"
                  aria-label="Xem trước Mobile"
                  onClick={() => setDevice("mobile")}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
                    device === "mobile" ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                  }`}
                >
                  <Smartphone className="size-3.5 text-accent" aria-hidden="true" />
                  Mobile
                </button>
              </div>
            ) : null}

            <a
              href={currentPage.publicHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3.5 text-xs font-bold text-navy hover:border-accent hover:bg-accent-soft"
            >
              <ExternalLink className="size-3.5 text-accent" aria-hidden="true" />
              Mở trang thật
            </a>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Chọn trang trong EZ Wash Studio"
          className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4"
        >
          {STUDIO_PAGES.map((p) => {
            const active = studioMode === "studio" && pageKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectPage(p.key)}
                className={`min-h-10 rounded-xl border px-3.5 text-xs font-extrabold transition-colors ${
                  active
                    ? "border-cta bg-cta text-navy shadow-xs"
                    : "border-line bg-surface-alt text-navy hover:border-accent hover:bg-accent-soft/60"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <AdminFeedback feedback={toggleFeedback} />

      {studioMode === "all-blocks" ? (
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <SectionsManager initialSections={sections} />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-2xl border border-line bg-white p-3.5 shadow-sm lg:sticky lg:top-6">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2.5">
              <div>
                <p className="text-xs font-extrabold text-navy">Cấu trúc: {currentPage.label}</p>
                <p className="text-[11px] text-muted">{currentPage.shortDesc}</p>
              </div>
              <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-[10px] font-bold text-navy">
                {currentPage.blocks.length} khối
              </span>
            </div>

            <ul className="space-y-1.5">
              {currentPage.blocks.map((blk, idx) => {
                const active = blk.id === currentBlock?.id;
                const row = getSectionRow(blk.sectionKey);
                const badge = EDIT_TYPE_BADGE[blk.editType];
                return (
                  <li key={blk.id}>
                    <div
                      className={`rounded-xl border p-2.5 transition-colors ${
                        active
                          ? "border-navy bg-navy text-white shadow-xs"
                          : "border-line bg-surface-alt/70 text-navy hover:border-accent"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedBlockId(blk.id)}
                        className="flex w-full items-start gap-2.5 text-left"
                      >
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                            active ? "bg-cta text-navy" : "bg-white text-accent"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-extrabold">{blk.label}</span>
                          <span
                            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active ? "bg-white/15 text-slate-100" : badge.cls
                            }`}
                          >
                            {badge.label}
                          </span>
                        </span>
                      </button>

                      {row ? (
                        <div className="mt-2 flex items-center gap-1.5 border-t border-current/10 pt-2">
                          <button
                            type="button"
                            onClick={() => handleToggleSection(blk.sectionKey, "show_desktop")}
                            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-bold ${
                              row.show_desktop
                                ? active
                                  ? "bg-emerald-500/25 text-emerald-100"
                                  : "bg-emerald-50 text-emerald-700"
                                : active
                                  ? "bg-white/10 text-slate-300"
                                  : "bg-white text-slate-400"
                            }`}
                          >
                            {row.show_desktop ? <Eye className="size-3" aria-hidden="true" /> : <EyeOff className="size-3" aria-hidden="true" />}
                            Desktop
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSection(blk.sectionKey, "show_mobile")}
                            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-bold ${
                              row.show_mobile
                                ? active
                                  ? "bg-emerald-500/25 text-emerald-100"
                                  : "bg-emerald-50 text-emerald-700"
                                : active
                                  ? "bg-white/10 text-slate-300"
                                  : "bg-white text-slate-400"
                            }`}
                          >
                            {row.show_mobile ? <Eye className="size-3" aria-hidden="true" /> : <EyeOff className="size-3" aria-hidden="true" />}
                            Mobile
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
              <button
                type="button"
                disabled={currentBlockIdx === 0}
                onClick={() => {
                  const prev = currentPage.blocks[currentBlockIdx - 1];
                  if (prev) setSelectedBlockId(prev.id);
                }}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl border border-line bg-surface-alt text-[11px] font-bold text-navy disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Khối trước
              </button>
              <button
                type="button"
                disabled={currentBlockIdx >= currentPage.blocks.length - 1}
                onClick={() => {
                  const next = currentPage.blocks[currentBlockIdx + 1];
                  if (next) setSelectedBlockId(next.id);
                }}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-navy text-[11px] font-bold text-white disabled:opacity-40"
              >
                Khối tiếp
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>

          <div className="min-w-0 space-y-5">
            {currentBlock ? (
              <>
                <StudioCanvasPreview
                  page={currentPage}
                  block={currentBlock}
                  device={device}
                  sectionRow={currentSectionRow}
                  draft={draft}
                  counts={counts}
                  onEnableCurrentDevice={() =>
                    handleToggleSection(
                      currentBlock.sectionKey,
                      device === "desktop" ? "show_desktop" : "show_mobile",
                    )
                  }
                />

                <StudioBlockInspector
                  key={currentBlock.id}
                  block={currentBlock}
                  sectionRow={currentSectionRow}
                  draft={draft}
                  onDraftChange={handleDraftChange}
                  onToggleSection={(field) => handleToggleSection(currentBlock.sectionKey, field)}
                  products={products}
                  posts={posts}
                  stations={stations}
                  reviews={reviews}
                  videos={videos}
                  faqs={faqs}
                />
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
