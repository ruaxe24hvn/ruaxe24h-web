"use client";

import { arrayMove } from "@dnd-kit/sortable";
import { AlertTriangle, CheckCircle2, Settings2, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  deleteStudioPageAction,
  duplicateStudioPageAction,
  listStudioRevisionsAction,
  publishStudioPageAction,
  restoreStudioRevisionAction,
  saveStudioDraftAction,
  unpublishStudioPageAction,
} from "@/app/admin/actions/studio";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import CreatePageModal from "@/components/admin/studio/CreatePageModal";
import PrePublishAuditModal from "@/components/admin/studio/PrePublishAuditModal";
import StudioBlockForm from "@/components/admin/studio/StudioBlockForm";
import StudioHeader from "@/components/admin/studio/StudioHeader";
import StudioPageSeoForm, {
  type StudioPageSeoValues,
} from "@/components/admin/studio/StudioPageSeoForm";
import StudioRevisionsDrawer from "@/components/admin/studio/StudioRevisionsDrawer";
import StudioSlideCanvas from "@/components/admin/studio/StudioSlideCanvas";
import StudioSlidesDrawer from "@/components/admin/studio/StudioSlidesDrawer";
import { runPrePublishAudit } from "@/lib/studio/audit";
import type { StudioDbErrorBanner } from "@/lib/studio/db-errors";
import {
  cloneStudioBlock,
  createDefaultBlock,
  createSystemSectionBlock,
} from "@/lib/studio/registry";
import {
  studioBlocksArraySchema,
  type StudioBlock,
  type StudioFreeformBlockType,
  type StudioPageRecord,
  type StudioPageRevisionRecord,
} from "@/lib/studio/schema";
import { isVirtualSystemPageId } from "@/lib/studio/system-pages";
import type { StudioSystemData, SystemSectionKey } from "@/lib/studio/system-sections";

export interface StudioWorkspaceProps {
  initialPages: readonly StudioPageRecord[];
  initialPageId: string;
  initialRevisionCounts?: Record<string, number>;
  dbBanner: StudioDbErrorBanner | null;
  isFallbackMode: boolean;
  systemData: StudioSystemData;
}

function extractSeoValues(page: StudioPageRecord): StudioPageSeoValues {
  return {
    title: page.title,
    slug: page.slug,
    seo_title: page.seo_title ?? "",
    seo_description: page.seo_description ?? "",
    og_image: page.og_image ?? "",
    is_indexable: page.is_indexable,
  };
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function StudioWorkspace({
  initialPages,
  initialPageId,
  initialRevisionCounts = {},
  dbBanner,
  isFallbackMode,
  systemData,
}: StudioWorkspaceProps) {
  const storageDisabled = isFallbackMode;
  const [pages, setPages] = useState<StudioPageRecord[]>(() => [...initialPages]);
  const [revisionCounts, setRevisionCounts] = useState<Record<string, number>>(
    () => ({ ...initialRevisionCounts }),
  );
  const [activePageId, setActivePageId] = useState<string>(initialPageId);
  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];

  const [blocks, setBlocks] = useState<StudioBlock[]>(() => activePage?.draft_blocks ?? []);
  const [seo, setSeo] = useState<StudioPageSeoValues>(() =>
    activePage
      ? extractSeoValues(activePage)
      : {
          title: "Trang chủ",
          slug: "/",
          seo_title: "",
          seo_description: "",
          og_image: "",
          is_indexable: true,
        },
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"slide" | "seo">(() =>
    (activePage?.draft_blocks.length ?? 0) > 0 ? "slide" : "seo",
  );
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [isDirty, setIsDirty] = useState(false);

  const [slidesDrawerOpen, setSlidesDrawerOpen] = useState(false);
  const [slidesDrawerTab, setSlidesDrawerTab] = useState<"list" | "add">("list");
  const [createOpen, setCreateOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<StudioPageRevisionRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isBusy, startTransition] = useTransition();

  const safeSlideIndex =
    blocks.length === 0 ? 0 : Math.min(Math.max(0, activeSlideIndex), blocks.length - 1);
  const activeBlock = blocks[safeSlideIndex] ?? null;
  const activeRevisionCount = activePage ? revisionCounts[activePage.id] ?? 0 : 0;
  const saveStatus: "saved" | "dirty" | "saving" = isBusy
    ? "saving"
    : isDirty
      ? "dirty"
      : "saved";

  const liveAudit = useMemo(
    () =>
      runPrePublishAudit({
        seoTitle: seo.seo_title,
        seoDescription: seo.seo_description,
        isIndexable: seo.is_indexable,
        blocks,
      }),
    [seo.seo_title, seo.seo_description, seo.is_indexable, blocks],
  );

  function showToast(msg: string) {
    setToastMessage(msg);
  }

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Cảnh báo rời trang khi còn thay đổi chưa lưu nháp
  useEffect(() => {
    if (!isDirty) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function loadPageIntoEditor(page: StudioPageRecord) {
    setActivePageId(page.id);
    setBlocks(page.draft_blocks);
    setSeo(extractSeoValues(page));
    setActiveSlideIndex(0);
    setActiveSection(null);
    setInspectorTab(page.draft_blocks.length > 0 ? "slide" : "seo");
    setIsDirty(false);
    setFeedback(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("slug", page.slug);
      url.searchParams.delete("page");
      url.searchParams.delete("tab");
      window.history.replaceState(null, "", url.toString());
    }
  }

  function handleSelectPage(nextId: string) {
    if (nextId === activePageId) return;
    const target = pages.find((p) => p.id === nextId);
    if (!target) return;
    if (isDirty) {
      const ok = window.confirm(
        "Trang hiện tại có thay đổi chưa lưu. Bạn có chắc muốn chuyển sang trang khác?",
      );
      if (!ok) return;
    }
    loadPageIntoEditor(target);
  }

  function handleSelectSlideIndex(nextIdx: number) {
    if (blocks.length === 0) return;
    const clamped = Math.min(Math.max(0, nextIdx), blocks.length - 1);
    setActiveSlideIndex(clamped);
    setActiveSection(null);
    setInspectorTab("slide");
  }

  function handleSelectSectionFromCanvas(sectionKey: string) {
    setActiveSection(sectionKey);
    setInspectorTab("slide");
  }

  function handleInsertBlock(type: StudioFreeformBlockType) {
    const newBlock = createDefaultBlock(type);
    const insertAt = blocks.length === 0 ? 0 : Math.min(safeSlideIndex + 1, blocks.length);
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(insertAt, 0, newBlock);
      return next;
    });
    setActiveSlideIndex(insertAt);
    setActiveSection(null);
    setInspectorTab("slide");
    setIsDirty(true);
  }

  function handleInsertSystemSection(sectionKey: SystemSectionKey) {
    const newBlock = createSystemSectionBlock(sectionKey);
    const insertAt = blocks.length === 0 ? 0 : Math.min(safeSlideIndex + 1, blocks.length);
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(insertAt, 0, newBlock);
      return next;
    });
    setActiveSlideIndex(insertAt);
    setActiveSection(null);
    setInspectorTab("slide");
    setIsDirty(true);
  }

  function handleReorderBlocks(activeId: string, overId: string) {
    const currentId = activeBlock?.id ?? null;
    setBlocks((prev) => {
      const oldIdx = prev.findIndex((b) => b.id === activeId);
      const newIdx = prev.findIndex((b) => b.id === overId);
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return prev;
      const moved = arrayMove(prev, oldIdx, newIdx);
      if (currentId) {
        const nextActiveIdx = moved.findIndex((b) => b.id === currentId);
        if (nextActiveIdx !== -1) setActiveSlideIndex(nextActiveIdx);
      }
      return moved;
    });
    setIsDirty(true);
  }

  function handleDuplicateBlock(id: string) {
    let nextIdx = safeSlideIndex;
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx === -1) return prev;
      const copy = cloneStudioBlock(prev[idx]);
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      nextIdx = idx + 1;
      return next;
    });
    setActiveSlideIndex(nextIdx);
    setActiveSection(null);
    setInspectorTab("slide");
    setIsDirty(true);
  }

  function handleDeleteBlock(id: string) {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx === -1) return prev;
      const next = prev.filter((b) => b.id !== id);
      const clamped = next.length === 0 ? 0 : Math.min(idx, next.length - 1);
      setActiveSlideIndex(clamped);
      if (next.length === 0) setInspectorTab("seo");
      return next;
    });
    setActiveSection(null);
    setIsDirty(true);
  }

  function handleToggleVisibility(id: string, field: "visibleDesktop" | "visibleMobile") {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: !b[field] } : b)),
    );
    setIsDirty(true);
  }

  function handleUpdateBlock(next: StudioBlock) {
    setBlocks((prev) => prev.map((b) => (b.id === next.id ? next : b)));
    setIsDirty(true);
  }

  function handleSeoChange(patch: Partial<StudioPageSeoValues>) {
    setSeo((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
  }

  function syncUpdatedPage(updated: StudioPageRecord, previousId?: string) {
    const matchId = previousId ?? updated.id;
    setPages((prev) => prev.map((p) => (p.id === matchId ? updated : p)));
    if (previousId && previousId !== updated.id && activePageId === previousId) {
      setActivePageId(updated.id);
    }
    setBlocks(updated.draft_blocks);
    setSeo(extractSeoValues(updated));
    setIsDirty(false);
  }

  function handleSaveDraft(fromShortcut = false) {
    if (!activePage || storageDisabled || isBusy) {
      if (fromShortcut && storageDisabled) {
        const reason = dbBanner
          ? dbBanner.code
            ? `${dbBanner.title}: [${dbBanner.code}] ${dbBanner.message}`
            : `${dbBanner.title}: ${dbBanner.message}`
          : "Không thể lưu nháp do chưa tải được dữ liệu từ Supabase.";
        setFeedback({
          ok: false,
          message: reason,
        });
      }
      return;
    }
    const savingPageId = activePage.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await saveStudioDraftAction({
        pageId: savingPageId,
        title: seo.title,
        slug: seo.slug,
        seo_title: seo.seo_title,
        seo_description: seo.seo_description,
        og_image: seo.og_image,
        is_indexable: seo.is_indexable,
        draft_blocks: blocks,
      });
      if (res.ok && res.data) {
        syncUpdatedPage(res.data, savingPageId);
        if (fromShortcut) {
          showToast("Đã lưu nháp lên Supabase");
        } else {
          setFeedback({ ok: true, message: res.message });
          showToast("Đã lưu nháp lên Supabase");
        }
      } else {
        setFeedback({ ok: false, message: res.message });
      }
    });
  }

  // Giữ callback mới nhất cho phím tắt mà không re-bind liên tục
  const shortcutHandlersRef = useRef({
    saveDraft: () => handleSaveDraft(true),
    prevSlide: () => handleSelectSlideIndex(safeSlideIndex - 1),
    nextSlide: () => handleSelectSlideIndex(safeSlideIndex + 1),
  });
  useEffect(() => {
    shortcutHandlersRef.current = {
      saveDraft: () => handleSaveDraft(true),
      prevSlide: () => handleSelectSlideIndex(safeSlideIndex - 1),
      nextSlide: () => handleSelectSlideIndex(safeSlideIndex + 1),
    };
  });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        shortcutHandlersRef.current.saveDraft();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !isEditableElement(e.target)) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          shortcutHandlersRef.current.prevSlide();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          shortcutHandlersRef.current.nextSlide();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleConfirmPublish(note: string) {
    if (!activePage || storageDisabled) return;
    const publishingPageId = activePage.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await publishStudioPageAction({
        pageId: publishingPageId,
        title: seo.title,
        slug: seo.slug,
        seo_title: seo.seo_title,
        seo_description: seo.seo_description,
        og_image: seo.og_image,
        is_indexable: seo.is_indexable,
        draft_blocks: blocks,
        note: note || null,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        syncUpdatedPage(res.data, publishingPageId);
        setRevisionCounts((prev) => ({
          ...prev,
          [res.data!.id]: Math.min(20, (prev[res.data!.id] ?? 0) + 1),
        }));
        setAuditOpen(false);
        showToast("Đã xuất bản thành công");
      }
    });
  }

  function handleUnpublish() {
    if (!activePage || storageDisabled) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await unpublishStudioPageAction({ pageId: activePage.id });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        setPages((prev) => prev.map((p) => (p.id === res.data!.id ? res.data! : p)));
      }
    });
  }

  function handleDuplicatePage() {
    if (!activePage || storageDisabled) return;
    if (isDirty) {
      const proceed = window.confirm(
        "Các thay đổi chưa lưu sẽ không có trong bản nhân bản. Bạn vẫn muốn nhân bản bản đã lưu?",
      );
      if (!proceed) return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await duplicateStudioPageAction({ pageId: activePage.id });
      if (!res.ok || !res.data) {
        setFeedback({ ok: false, message: res.message });
        return;
      }
      setPages((prev) => [...prev, res.data!]);
      setRevisionCounts((prev) => ({ ...prev, [res.data!.id]: 0 }));
      loadPageIntoEditor(res.data);
      setFeedback({ ok: true, message: res.message });
    });
  }

  function handleDeletePage() {
    if (!activePage || storageDisabled) return;
    if (activePage.page_type === "system" || activePage.status === "published") return;
    const confirmed = window.confirm(
      `Bạn chắc chắn muốn xóa vĩnh viễn trang nháp "${activePage.title}" (${activePage.slug})? Thao tác này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    setFeedback(null);
    startTransition(async () => {
      const res = await deleteStudioPageAction({ pageId: activePage.id });
      if (!res.ok) {
        setFeedback({ ok: false, message: res.message });
        return;
      }
      const remaining = pages.filter((p) => p.id !== activePage.id);
      setPages(remaining);
      if (remaining[0]) {
        loadPageIntoEditor(remaining[0]);
      }
      setFeedback({ ok: true, message: res.message });
    });
  }

  function handleOpenHistory() {
    if (!activePage || storageDisabled) return;
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryError(null);
    listStudioRevisionsAction({ pageId: activePage.id })
      .then((res) => {
        if (res.ok && res.data) {
          setRevisions(res.data);
          setRevisionCounts((prev) => ({ ...prev, [activePage.id]: res.data!.length }));
        } else {
          setHistoryError(res.message);
        }
      })
      .catch(() => {
        setHistoryError("Không thể kết nối máy chủ để tải lịch sử phiên bản.");
      })
      .finally(() => {
        setHistoryLoading(false);
      });
  }

  function handleRestoreRevision(revisionId: string, mode: "draft" | "publish") {
    if (!activePage || storageDisabled) return;
    const confirmMsg =
      mode === "publish"
        ? "Khôi phục bản lưu này và XUẤT BẢN ngay ra trang công khai?"
        : "Khôi phục bản lưu này vào Bản nháp (ghi đè khối nháp hiện tại)?";
    if (!window.confirm(confirmMsg)) return;

    setFeedback(null);
    startTransition(async () => {
      const res = await restoreStudioRevisionAction({
        pageId: activePage.id,
        revisionId,
        mode,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        syncUpdatedPage(res.data);
        setActiveSlideIndex(0);
        setActiveSection(null);
        setHistoryOpen(false);
        if (mode === "publish") {
          setRevisionCounts((prev) => ({
            ...prev,
            [res.data!.id]: Math.min(20, (prev[res.data!.id] ?? 0) + 1),
          }));
        }
      }
    });
  }

  function handleExportJson() {
    if (!activePage) return;
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      slug: seo.slug || activePage.slug,
      title: seo.title,
      seo: {
        seo_title: seo.seo_title,
        seo_description: seo.seo_description,
        og_image: seo.og_image,
        is_indexable: seo.is_indexable,
      },
      blocks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeSlug = (seo.slug === "/" ? "trang-chu" : seo.slug.replace(/^\/+/, "")).replace(
      /[^a-z0-9-_]/gi,
      "-",
    );
    link.href = url;
    link.download = `ezwash-studio-${safeSlug}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất JSON (${blocks.length} slide)`);
  }

  async function handleImportJsonFile(file: File) {
    try {
      const text = await file.text();
      const raw = JSON.parse(text) as unknown;
      const candidateBlocks = Array.isArray(raw)
        ? raw
        : raw && typeof raw === "object" && "blocks" in raw
          ? (raw as { blocks?: unknown }).blocks
          : null;

      const parsed = studioBlocksArraySchema.safeParse(candidateBlocks);
      if (!parsed.success) {
        setFeedback({
          ok: false,
          message: "Tệp JSON không đúng định dạng block của EZ Wash Studio.",
        });
        return;
      }

      if (
        blocks.length > 0 &&
        !window.confirm(
          `Nhập ${parsed.data.length} slide từ tệp JSON sẽ thay thế danh sách slide hiện tại trong bản nháp. Tiếp tục?`,
        )
      ) {
        return;
      }

      const cloned = parsed.data.map((b) => cloneStudioBlock(b));
      setBlocks(cloned);
      setActiveSlideIndex(0);
      setActiveSection(null);
      setInspectorTab(cloned.length > 0 ? "slide" : "seo");

      if (raw && typeof raw === "object" && "seo" in raw) {
        const importedSeo = (raw as { seo?: Record<string, unknown> }).seo;
        if (importedSeo && typeof importedSeo === "object") {
          setSeo((prev) => ({
            ...prev,
            seo_title: typeof importedSeo.seo_title === "string" ? importedSeo.seo_title : prev.seo_title,
            seo_description:
              typeof importedSeo.seo_description === "string"
                ? importedSeo.seo_description
                : prev.seo_description,
            og_image: typeof importedSeo.og_image === "string" ? importedSeo.og_image : prev.og_image,
            is_indexable:
              typeof importedSeo.is_indexable === "boolean"
                ? importedSeo.is_indexable
                : prev.is_indexable,
          }));
        }
      }
      setIsDirty(true);
      setFeedback({
        ok: true,
        message: `Đã nhập ${cloned.length} slide từ "${file.name}". Hãy kiểm tra và bấm Lưu nháp (Ctrl+S).`,
      });
    } catch {
      setFeedback({ ok: false, message: "Không thể đọc tệp JSON. Vui lòng kiểm tra lại nội dung tệp." });
    }
  }

  function handlePageCreated(newPage: StudioPageRecord) {
    setPages((prev) => [...prev, newPage]);
    setRevisionCounts((prev) => ({ ...prev, [newPage.id]: 0 }));
    loadPageIntoEditor(newPage);
    setFeedback({
      ok: true,
      message: `Đã tạo trang nháp "${newPage.title}" (${newPage.slug}).`,
    });
  }

  function handleJumpToBlock(blockId: string) {
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx !== -1) {
      setActiveSlideIndex(idx);
      setActiveSection(null);
      setInspectorTab("slide");
    }
  }

  if (!activePage) return null;

  return (
    <div className="space-y-4">
      <StudioHeader
        pages={pages}
        activePage={activePage}
        isDirty={isDirty}
        isBusy={isBusy}
        storageDisabled={storageDisabled}
        isUnsavedSystemPage={isVirtualSystemPageId(activePage.id)}
        onSelectPage={handleSelectPage}
        onOpenCreateModal={() => setCreateOpen(true)}
        onSaveDraft={() => handleSaveDraft(false)}
        onPublish={() => setAuditOpen(true)}
        onUnpublish={handleUnpublish}
        onDuplicatePage={handleDuplicatePage}
        onDeletePage={handleDeletePage}
        onOpenHistory={handleOpenHistory}
        onExportJson={handleExportJson}
        onImportJsonFile={(file) => void handleImportJsonFile(file)}
      />

      {dbBanner?.kind === "missing_table" ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-extrabold">{dbBanner.title}</p>
            <p className="text-xs leading-relaxed">
              Giao diện đang chạy ở chế độ xem thử với 2 trang hệ thống mặc định. Hãy chạy tệp{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">
                supabase/migrations/20261226070000_create_studio_pages.sql
              </code>{" "}
              trên Supabase SQL Editor để kích hoạt lưu nháp, tạo trang mới và xuất bản.
            </p>
            <p className="text-[11px] leading-relaxed opacity-90">
              Mã lỗi gốc:{" "}
              {dbBanner.code ? (
                <code className="mr-1 rounded bg-white/80 px-1 py-0.5 font-mono font-bold">
                  {dbBanner.code}
                </code>
              ) : null}
              {dbBanner.message}
            </p>
          </div>
        </div>
      ) : dbBanner?.kind === "error" ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-950"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-extrabold">{dbBanner.title}</p>
            <p className="text-xs leading-relaxed">
              {dbBanner.code ? (
                <code className="mr-1.5 rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">
                  {dbBanner.code}
                </code>
              ) : null}
              {dbBanner.message}
            </p>
            {dbBanner.details ? (
              <p className="text-[11px] leading-relaxed opacity-90">Chi tiết: {dbBanner.details}</p>
            ) : null}
            {dbBanner.hint ? (
              <p className="text-[11px] leading-relaxed opacity-90">Gợi ý: {dbBanner.hint}</p>
            ) : null}
            {dbBanner.missingServiceRoleKey ? (
              <p className="text-[11px] font-semibold leading-relaxed">
                Lưu ý: Máy chủ hiện chưa khai báo hoặc đang để giá trị giữ chỗ cho{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                  SUPABASE_SERVICE_ROLE_KEY
                </code>
                .
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <AdminFeedback feedback={feedback} />

      {/* Bố cục 2 vùng thoáng rộng: Slide Focus Canvas (~72%) + Inspector Drill-down (~350px) */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">
        <StudioSlideCanvas
          blocks={blocks}
          activeSlideIndex={safeSlideIndex}
          pageSlug={seo.slug || activePage.slug}
          device={device}
          activeSection={activeSection}
          revisionCount={activeRevisionCount}
          saveStatus={saveStatus}
          systemData={systemData}
          onChangeDevice={setDevice}
          onSelectSlideIndex={handleSelectSlideIndex}
          onOpenSlidesDrawer={(tab) => {
            setSlidesDrawerTab(tab);
            setSlidesDrawerOpen(true);
          }}
          onChangeBlock={handleUpdateBlock}
          onSelectSection={handleSelectSectionFromCanvas}
          onAddFirstSlide={() => handleInsertBlock("hero")}
        />

        <aside className="flex flex-col rounded-2xl border border-line bg-white shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-11rem)]">
          <div
            role="tablist"
            aria-label="Cột thuộc tính slide và SEO"
            className="grid grid-cols-2 gap-1 border-b border-line p-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inspectorTab === "slide"}
              onClick={() => setInspectorTab("slide")}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold transition-colors ${
                inspectorTab === "slide"
                  ? "bg-navy text-white"
                  : "text-navy hover:bg-surface-alt"
              }`}
            >
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              Thuộc tính slide
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inspectorTab === "seo"}
              onClick={() => setInspectorTab("seo")}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold transition-colors ${
                inspectorTab === "seo"
                  ? "bg-navy text-white"
                  : "text-navy hover:bg-surface-alt"
              }`}
            >
              <Settings2 className="size-3.5" aria-hidden="true" />
              Trang & SEO
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {inspectorTab === "slide" && activeBlock ? (
              <StudioBlockForm
                key={activeBlock.id}
                block={activeBlock}
                slideIndex={safeSlideIndex}
                activeSection={activeSection}
                systemData={systemData}
                onSelectSection={setActiveSection}
                onChange={handleUpdateBlock}
                onDuplicate={() => handleDuplicateBlock(activeBlock.id)}
                onDelete={() => handleDeleteBlock(activeBlock.id)}
              />
            ) : inspectorTab === "slide" && !activeBlock ? (
              <div className="rounded-xl border border-dashed border-line bg-surface-alt p-5 text-center">
                <p className="text-sm font-extrabold text-navy">Chưa có slide đang chọn</p>
                <p className="mt-1 text-xs text-muted">
                  Thêm slide mới để chỉnh sửa thành phần và giao diện.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSlidesDrawerTab("add");
                    setSlidesDrawerOpen(true);
                  }}
                  className="btn-cta mt-4 min-h-9 px-3.5 text-xs"
                >
                  + Thêm slide
                </button>
              </div>
            ) : (
              <StudioPageSeoForm
                pageType={activePage.page_type}
                values={seo}
                audit={liveAudit}
                onChange={handleSeoChange}
                onOpenAuditModal={() => setAuditOpen(true)}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Toast ngắn khi lưu Ctrl+S / Xuất bản / Xuất JSON */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-300 bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-xl"
        >
          <CheckCircle2 className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      <StudioSlidesDrawer
        open={slidesDrawerOpen}
        tab={slidesDrawerTab}
        pageSlug={seo.slug || activePage.slug}
        blocks={blocks}
        activeSlideIndex={safeSlideIndex}
        onChangeTab={setSlidesDrawerTab}
        onClose={() => setSlidesDrawerOpen(false)}
        onSelectSlide={handleSelectSlideIndex}
        onReorderBlocks={handleReorderBlocks}
        onToggleVisibility={handleToggleVisibility}
        onDuplicateBlock={handleDuplicateBlock}
        onDeleteBlock={handleDeleteBlock}
        onInsertBlock={handleInsertBlock}
        onInsertSystemSection={handleInsertSystemSection}
      />

      <CreatePageModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handlePageCreated}
      />

      <PrePublishAuditModal
        open={auditOpen}
        pageTitle={seo.title || activePage.title}
        pageSlug={seo.slug || activePage.slug}
        audit={liveAudit}
        isBusy={isBusy}
        onClose={() => setAuditOpen(false)}
        onJumpToBlock={handleJumpToBlock}
        onConfirmPublish={handleConfirmPublish}
      />

      <StudioRevisionsDrawer
        open={historyOpen}
        pageTitle={seo.title || activePage.title}
        pageSlug={seo.slug || activePage.slug}
        revisions={revisions}
        loading={historyLoading}
        errorMessage={historyError}
        isBusy={isBusy}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleRestoreRevision}
      />
    </div>
  );
}
