"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  GripVertical,
  Layers,
  Monitor,
  PlusCircle,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import {
  getBlockDisplayMeta,
  getBlockSummary,
  STUDIO_BLOCK_LIST,
} from "@/lib/studio/registry";
import type { StudioBlock, StudioFreeformBlockType } from "@/lib/studio/schema";
import {
  HOME_SYSTEM_SECTION_KEYS,
  PRODUCT_SYSTEM_SECTION_KEYS,
  SYSTEM_SECTION_META,
  type SystemSectionKey,
} from "@/lib/studio/system-sections";

interface SortableSlideRowProps {
  block: StudioBlock;
  index: number;
  active: boolean;
  onSelect: (index: number) => void;
  onToggleVisibility: (id: string, field: "visibleDesktop" | "visibleMobile") => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

function SortableSlideRow({
  block,
  index,
  active,
  onSelect,
  onToggleVisibility,
  onDuplicate,
  onDelete,
}: SortableSlideRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const meta = getBlockDisplayMeta(block);
  const summary = getBlockSummary(block);

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border transition-colors ${
        isDragging ? "z-20 opacity-85 shadow-lg" : ""
      } ${
        active
          ? "border-[#0095E8] bg-accent-soft/75 ring-1 ring-[#0095E8]/40"
          : "border-line bg-surface-alt/70 hover:border-accent/60"
      }`}
    >
      <div className="flex items-start gap-1.5 p-2.5">
        <button
          type="button"
          aria-label={`Kéo thả sắp xếp slide ${index + 1}: ${meta.label}`}
          title="Kéo để đổi thứ tự slide"
          className="mt-1 flex size-6 shrink-0 cursor-grab items-center justify-center rounded-md text-muted hover:bg-white hover:text-navy active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onSelect(index)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-5 min-w-6 items-center justify-center rounded-md px-1.5 text-[10px] font-extrabold ${
                active ? "bg-navy text-white" : "bg-white text-navy shadow-xs"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="truncate text-xs font-extrabold text-navy">{meta.label}</span>
          </div>
          <p className="mt-1 line-clamp-1 text-[11px] text-muted">{summary}</p>
        </button>
      </div>

      <div className="flex items-center justify-between gap-1 border-t border-line/70 px-2.5 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleVisibility(block.id, "visibleDesktop")}
            aria-label={block.visibleDesktop ? "Ẩn trên máy tính" : "Hiện trên máy tính"}
            aria-pressed={block.visibleDesktop}
            title={block.visibleDesktop ? "Đang hiện trên Máy tính" : "Đang ẩn trên Máy tính"}
            className={`inline-flex size-7 items-center justify-center rounded-lg border text-xs transition-colors ${
              block.visibleDesktop
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-line bg-white text-slate-400"
            }`}
          >
            <Monitor className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onToggleVisibility(block.id, "visibleMobile")}
            aria-label={block.visibleMobile ? "Ẩn trên điện thoại" : "Hiện trên điện thoại"}
            aria-pressed={block.visibleMobile}
            title={block.visibleMobile ? "Đang hiện trên Điện thoại" : "Đang ẩn trên Điện thoại"}
            className={`inline-flex size-7 items-center justify-center rounded-lg border text-xs transition-colors ${
              block.visibleMobile
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-line bg-white text-slate-400"
            }`}
          >
            <Smartphone className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDuplicate(block.id)}
            aria-label={`Nhân bản slide ${meta.label}`}
            title="Nhân bản slide"
            className="inline-flex size-7 items-center justify-center rounded-lg border border-transparent text-muted transition-colors hover:border-line hover:bg-white hover:text-navy"
          >
            <Copy className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(block.id)}
            aria-label={`Xóa slide ${meta.label}`}
            title="Xóa slide"
            className="inline-flex size-7 items-center justify-center rounded-lg border border-transparent text-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}

interface StudioSlidesDrawerProps {
  open: boolean;
  tab: "list" | "add";
  pageSlug: string;
  blocks: readonly StudioBlock[];
  activeSlideIndex: number;
  onChangeTab: (tab: "list" | "add") => void;
  onClose: () => void;
  onSelectSlide: (index: number) => void;
  onReorderBlocks: (activeId: string, overId: string) => void;
  onToggleVisibility: (id: string, field: "visibleDesktop" | "visibleMobile") => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onInsertBlock: (type: StudioFreeformBlockType) => void;
  onInsertSystemSection?: (key: SystemSectionKey) => void;
}

export default function StudioSlidesDrawer({
  open,
  tab,
  pageSlug,
  blocks,
  activeSlideIndex,
  onChangeTab,
  onClose,
  onSelectSlide,
  onReorderBlocks,
  onToggleVisibility,
  onDuplicateBlock,
  onDeleteBlock,
  onInsertBlock,
  onInsertSystemSection,
}: StudioSlidesDrawerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (!open) return null;

  const presentSystemKeys = new Set<string>(
    blocks
      .filter((b): b is Extract<StudioBlock, { type: "system_section" }> => b.type === "system_section")
      .map((b) => b.props.sectionKey),
  );
  const pageSystemKeys =
    pageSlug === "/"
      ? HOME_SYSTEM_SECTION_KEYS
      : pageSlug === "/san-pham"
        ? PRODUCT_SYSTEM_SECTION_KEYS
        : [];
  const missingSystemKeys = pageSystemKeys.filter((k) => !presentSystemKeys.has(k));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onReorderBlocks(String(active.id), String(over.id));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-slides-drawer-title"
      className="fixed inset-0 z-50 flex justify-start"
    >
      <button
        type="button"
        aria-label="Đóng danh sách slide"
        onClick={onClose}
        className="absolute inset-0 bg-navy/50"
      />
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-alt px-4 py-3.5">
          <div>
            <h2 id="studio-slides-drawer-title" className="text-sm font-extrabold text-navy">
              Quản lý slide trên trang
            </h2>
            <p className="text-[11px] text-muted">
              Kéo thả sắp xếp thứ tự hoặc chèn nhanh 8 loại block chuẩn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-white hover:text-navy"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Tab quản lý slide"
          className="grid grid-cols-2 gap-1 border-b border-line p-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "list"}
            onClick={() => onChangeTab("list")}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold transition-colors ${
              tab === "list" ? "bg-navy text-white" : "text-navy hover:bg-surface-alt"
            }`}
          >
            <Layers className="size-3.5" aria-hidden="true" />
            Danh sách ({blocks.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "add"}
            onClick={() => onChangeTab("add")}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-extrabold transition-colors ${
              tab === "add" ? "bg-navy text-white" : "text-navy hover:bg-surface-alt"
            }`}
          >
            <PlusCircle className="size-3.5" aria-hidden="true" />
            Thêm slide
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {tab === "list" ? (
            blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-surface-alt p-5 text-center">
                <p className="text-xs font-bold text-navy">Trang chưa có slide nào</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Chuyển sang tab Thêm slide để chọn khối đầu tiên.
                </p>
                <button
                  type="button"
                  onClick={() => onChangeTab("add")}
                  className="btn-cta mt-3 min-h-9 px-3 text-xs"
                >
                  <PlusCircle className="size-3.5" aria-hidden="true" />
                  Thêm slide ngay
                </button>
              </div>
            ) : (
              <DndContext
                id="studio-slides-dnd"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={blocks.map((b) => b.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-2">
                    {blocks.map((block, index) => (
                      <SortableSlideRow
                        key={block.id}
                        block={block}
                        index={index}
                        active={index === activeSlideIndex}
                        onSelect={(idx) => {
                          onSelectSlide(idx);
                          onClose();
                        }}
                        onToggleVisibility={onToggleVisibility}
                        onDuplicate={onDuplicateBlock}
                        onDelete={onDeleteBlock}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )
          ) : (
            <div className="space-y-4">
              {missingSystemKeys.length > 0 && onInsertSystemSection ? (
                <div className="space-y-2 rounded-xl border border-accent/35 bg-accent-soft/40 p-2.5">
                  <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-navy">
                    Khối giao diện gốc đã gỡ ({missingSystemKeys.length})
                  </p>
                  {missingSystemKeys.map((key) => {
                    const meta = SYSTEM_SECTION_META[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          onInsertSystemSection(key);
                          onClose();
                        }}
                        className="flex w-full flex-col rounded-xl border border-accent/30 bg-white p-2.5 text-left transition-colors hover:border-[#0095E8]"
                      >
                        <span className="text-xs font-extrabold text-navy">{meta.label}</span>
                        <span className="mt-0.5 text-[11px] text-muted">{meta.shortDesc}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <div className="space-y-2">
                <p className="px-1 text-[11px] text-muted">
                  {blocks.length > 0
                    ? `Bấm để chèn khối tự do mới ngay sau Slide ${String(activeSlideIndex + 1).padStart(2, "0")}.`
                    : "Bấm để thêm slide đầu tiên vào trang."}
                </p>
                {STUDIO_BLOCK_LIST.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      onInsertBlock(item.type);
                      onClose();
                    }}
                    className="group flex w-full flex-col rounded-xl border border-line bg-surface-alt/70 p-3 text-left transition-colors hover:border-[#0095E8] hover:bg-accent-soft/65"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-navy">{item.label}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-accent shadow-xs">
                        {item.category}
                      </span>
                    </div>
                    <span className="mt-1 text-[11px] leading-relaxed text-muted">
                      {item.shortDesc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
