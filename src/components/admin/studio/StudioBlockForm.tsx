"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Copy,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
} from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";
import { ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { getBlockDisplayMeta, getBlockSections } from "@/lib/studio/registry";
import {
  generateStudioId,
  type StudioBlock,
  type StudioCtaTheme,
  type StudioHeroTheme,
  type StudioLeadTheme,
  type StudioLeadType,
  type StudioProcessTheme,
  type StudioSurfaceTheme,
} from "@/lib/studio/schema";
import { SYSTEM_SECTION_META } from "@/lib/studio/system-sections";

interface StudioBlockFormProps {
  block: StudioBlock;
  slideIndex: number;
  activeSection: string | null;
  onSelectSection: (sectionKey: string | null) => void;
  onChange: (next: StudioBlock) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const COMPACT_INPUT =
  "min-h-10 w-full rounded-xl border border-line bg-white px-3 py-1.5 text-sm text-ink placeholder:text-slate-400 transition-colors focus:border-accent focus:outline-none";

function ThemePresetGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; swatchClass: string }[];
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <p className={ADMIN_LABEL}>{label}</p>
      <div className="grid gap-2">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl border px-3 text-left text-xs font-bold transition-colors ${
                active
                  ? "border-[#0095E8] bg-accent-soft text-navy ring-1 ring-[#0095E8]/40"
                  : "border-line bg-white text-muted hover:border-accent/50 hover:text-navy"
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-4 shrink-0 rounded-full border border-navy/20 ${opt.swatchClass}`}
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-muted">
        Bảng màu được khóa chuẩn thương hiệu Rửa xe 24h by EZ Wash (#08243E · #F27121 · #0095E8).
      </p>
    </div>
  );
}

const HERO_THEMES: readonly { value: StudioHeroTheme; label: string; swatchClass: string }[] = [
  { value: "navy", label: "Deep Navy (#08243E)", swatchClass: "bg-navy" },
  { value: "light", label: "Nền sáng (Trắng)", swatchClass: "bg-white" },
  { value: "blue-gradient", label: "Xanh dương chuyển sắc", swatchClass: "bg-gradient-to-br from-navy to-accent" },
];

const SURFACE_THEMES: readonly { value: StudioSurfaceTheme; label: string; swatchClass: string }[] = [
  { value: "white", label: "Nền trắng", swatchClass: "bg-white" },
  { value: "soft", label: "Nền xám nhạt", swatchClass: "bg-surface-alt" },
];

const PROCESS_THEMES: readonly { value: StudioProcessTheme; label: string; swatchClass: string }[] = [
  { value: "white", label: "Nền trắng", swatchClass: "bg-white" },
  { value: "soft", label: "Nền xám nhạt", swatchClass: "bg-surface-alt" },
  { value: "navy", label: "Deep Navy (#08243E)", swatchClass: "bg-navy" },
];

const CTA_THEMES: readonly { value: StudioCtaTheme; label: string; swatchClass: string }[] = [
  { value: "navy", label: "Deep Navy (#08243E)", swatchClass: "bg-navy" },
  { value: "blue-gradient", label: "Xanh dương chuyển sắc", swatchClass: "bg-gradient-to-r from-navy to-accent" },
  { value: "soft", label: "Xanh dương nhạt", swatchClass: "bg-accent-soft" },
];

const LEAD_THEMES: readonly { value: StudioLeadTheme; label: string; swatchClass: string }[] = [
  { value: "navy", label: "Deep Navy (#08243E)", swatchClass: "bg-navy" },
  { value: "soft", label: "Nền xám nhạt", swatchClass: "bg-surface-alt" },
];

function moveItem<T>(arr: readonly T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= arr.length) return [...arr];
  const next = [...arr];
  const [moved] = next.splice(index, 1);
  if (moved !== undefined) next.splice(target, 0, moved);
  return next;
}

export default function StudioBlockForm({
  block,
  slideIndex,
  activeSection,
  onSelectSection,
  onChange,
  onDuplicate,
  onDelete,
}: StudioBlockFormProps) {
  const meta = getBlockDisplayMeta(block);
  const sections = getBlockSections(block);
  const currentSectionDef = activeSection
    ? sections.find((s) => s.key === activeSection) ?? null
    : null;

  function renderSectionFields(sectionKey: string) {
    switch (block.type) {
      case "system_section": {
        const sectionMeta = SYSTEM_SECTION_META[block.props.sectionKey];
        const group = sectionMeta.groups.find((g) => g.key === sectionKey);
        if (!group) return null;
        const ov = block.props.overrides;
        const updateOverride = (key: string, value: string) => {
          const nextOverrides = { ...ov };
          if (value === "") {
            delete nextOverrides[key];
          } else {
            nextOverrides[key] = value;
          }
          onChange({
            ...block,
            props: { ...block.props, overrides: nextOverrides },
          });
        };

        return (
          <div className="space-y-3.5">
            <p className="rounded-xl border border-accent/30 bg-accent-soft/70 px-3 py-2 text-[11px] leading-relaxed text-navy">
              Để trống bất kỳ ô nào để giữ nguyên 100% nội dung gốc trên trang công khai.
            </p>
            {group.fields.map((field) => {
              const fieldId = `bf-sys-${block.props.sectionKey.replace(/\./g, "-")}-${field.key}`;
              const value = ov[field.key] ?? "";
              const hasCustom = value.trim().length > 0;

              if (field.type === "image") {
                return (
                  <div key={field.key} className="space-y-1.5">
                    {hasCustom ? (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => updateOverride(field.key, "")}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
                        >
                          <RotateCcw className="size-3" aria-hidden="true" />
                          Khôi phục ảnh gốc
                        </button>
                      </div>
                    ) : null}
                    <ImageUploader
                      label={field.label}
                      value={value}
                      onChange={(nextUrl) => updateOverride(field.key, nextUrl)}
                      folder={field.folder || "ruaxe24h/studio"}
                      aspectClass={field.aspectClass || "aspect-[4/3]"}
                      hint={field.hint || "Để trống để giữ nguyên ảnh gốc của trang."}
                    />
                  </div>
                );
              }

              return (
                <div key={field.key}>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor={fieldId} className="text-xs font-bold text-navy">
                      {field.label}
                    </label>
                    {hasCustom ? (
                      <button
                        type="button"
                        onClick={() => updateOverride(field.key, "")}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent hover:bg-accent-soft"
                      >
                        <RotateCcw className="size-3" aria-hidden="true" />
                        Mặc định
                      </button>
                    ) : null}
                  </div>
                  {field.type === "textarea" ? (
                    <textarea
                      id={fieldId}
                      rows={3}
                      value={value}
                      onChange={(e) => updateOverride(field.key, e.target.value)}
                      placeholder={field.placeholder || "Để trống để dùng nội dung mặc định gốc"}
                      className={ADMIN_INPUT}
                    />
                  ) : (
                    <input
                      id={fieldId}
                      value={value}
                      onChange={(e) => updateOverride(field.key, e.target.value)}
                      placeholder={field.placeholder || "Để trống để dùng nội dung mặc định gốc"}
                      className={
                        field.type === "href" ? `${COMPACT_INPUT} font-mono text-xs` : COMPACT_INPUT
                      }
                    />
                  )}
                  {field.hint ? (
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{field.hint}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        );
      }

      case "hero": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "eyebrow":
            return (
              <div>
                <label htmlFor="bf-hero-eyebrow" className={ADMIN_LABEL}>Nhãn thương hiệu (Eyebrow)</label>
                <input id="bf-hero-eyebrow" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} placeholder="RỬA XE 24H BY EZ WASH" className={COMPACT_INPUT} />
              </div>
            );
          case "title":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-hero-title" className={ADMIN_LABEL}>Tiêu đề chính (H1)</label>
                  <textarea id="bf-hero-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-hero-hi" className={ADMIN_LABEL}>Dòng nhấn màu cam (#F27121)</label>
                  <input id="bf-hero-hi" value={p.highlightText} onChange={(e) => patch({ highlightText: e.target.value })} className={COMPACT_INPUT} />
                </div>
              </div>
            );
          case "description":
            return (
              <div>
                <label htmlFor="bf-hero-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                <textarea id="bf-hero-desc" rows={4} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
              </div>
            );
          case "primary_cta":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-hero-cta1-lbl" className={ADMIN_LABEL}>Nhãn nút chính</label>
                  <input id="bf-hero-cta1-lbl" value={p.primaryCtaLabel} onChange={(e) => patch({ primaryCtaLabel: e.target.value })} placeholder="Nhận báo giá lắp đặt" className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-hero-cta1-href" className={ADMIN_LABEL}>Đường dẫn khi bấm</label>
                  <input id="bf-hero-cta1-href" value={p.primaryCtaHref} onChange={(e) => patch({ primaryCtaHref: e.target.value })} placeholder="/lien-he" className={`${COMPACT_INPUT} font-mono text-xs`} />
                </div>
              </div>
            );
          case "secondary_cta":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-hero-cta2-lbl" className={ADMIN_LABEL}>Nhãn nút phụ</label>
                  <input id="bf-hero-cta2-lbl" value={p.secondaryCtaLabel} onChange={(e) => patch({ secondaryCtaLabel: e.target.value })} placeholder="Để trống để ẩn" className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-hero-cta2-href" className={ADMIN_LABEL}>Đường dẫn khi bấm</label>
                  <input id="bf-hero-cta2-href" value={p.secondaryCtaHref} onChange={(e) => patch({ secondaryCtaHref: e.target.value })} placeholder="/san-pham" className={`${COMPACT_INPUT} font-mono text-xs`} />
                </div>
              </div>
            );
          case "image":
            return (
              <div className="space-y-3">
                <ImageUploader
                  label="Ảnh bìa Hero"
                  value={p.imagePublicId}
                  onChange={(imagePublicId) => patch({ imagePublicId })}
                  folder="ruaxe24h/studio"
                  aspectClass="aspect-[4/3]"
                  hint="Tải ảnh lên Cloudinary hoặc gắn đường dẫn ảnh."
                />
                <div>
                  <label htmlFor="bf-hero-alt" className={ADMIN_LABEL}>Mô tả ảnh (Alt chuẩn SEO)</label>
                  <input id="bf-hero-alt" value={p.imageAlt} onChange={(e) => patch({ imageAlt: e.target.value })} placeholder="Mô tả ngắn nội dung ảnh" className={COMPACT_INPUT} />
                </div>
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Chọn giao diện màu nền"
                value={p.theme}
                options={HERO_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "media_text": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "eyebrow":
            return (
              <div>
                <label htmlFor="bf-mt-eye" className={ADMIN_LABEL}>Nhãn nhỏ đầu khối</label>
                <input id="bf-mt-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
              </div>
            );
          case "title":
            return (
              <div>
                <label htmlFor="bf-mt-title" className={ADMIN_LABEL}>Tiêu đề khối</label>
                <textarea id="bf-mt-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
              </div>
            );
          case "body":
            return (
              <div>
                <label htmlFor="bf-mt-body" className={ADMIN_LABEL}>Nội dung mô tả</label>
                <textarea id="bf-mt-body" rows={5} value={p.body} onChange={(e) => patch({ body: e.target.value })} className={ADMIN_INPUT} />
              </div>
            );
          case "bullets":
            return (
              <div>
                <label htmlFor="bf-mt-bullets" className={ADMIN_LABEL}>Danh sách gạch đầu dòng (mỗi dòng 1 ý)</label>
                <textarea
                  id="bf-mt-bullets"
                  rows={5}
                  value={p.bullets.join("\n")}
                  onChange={(e) =>
                    patch({
                      bullets: e.target.value
                        .split("\n")
                        .map((line) => line.replace(/^[-•]\s*/, "")),
                    })
                  }
                  placeholder="Mỗi ý trên một dòng"
                  className={ADMIN_INPUT}
                />
              </div>
            );
          case "cta":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-mt-cta-lbl" className={ADMIN_LABEL}>Nhãn nút CTA</label>
                  <input id="bf-mt-cta-lbl" value={p.ctaLabel} onChange={(e) => patch({ ctaLabel: e.target.value })} placeholder="Để trống để ẩn" className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-mt-cta-href" className={ADMIN_LABEL}>Đường dẫn khi bấm</label>
                  <input id="bf-mt-cta-href" value={p.ctaHref} onChange={(e) => patch({ ctaHref: e.target.value })} placeholder="/san-pham" className={`${COMPACT_INPUT} font-mono text-xs`} />
                </div>
              </div>
            );
          case "image":
            return (
              <div className="space-y-3">
                <div>
                  <p className={ADMIN_LABEL}>Vị trí ảnh trên máy tính</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["left", "right"] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        aria-pressed={p.imagePosition === pos}
                        onClick={() => patch({ imagePosition: pos })}
                        className={`min-h-9 rounded-xl border text-xs font-bold transition-colors ${
                          p.imagePosition === pos
                            ? "border-[#0095E8] bg-accent-soft text-navy"
                            : "border-line bg-white text-muted hover:text-navy"
                        }`}
                      >
                        {pos === "left" ? "Ảnh bên trái" : "Ảnh bên phải"}
                      </button>
                    ))}
                  </div>
                </div>
                <ImageUploader
                  label="Ảnh minh họa"
                  value={p.imagePublicId}
                  onChange={(imagePublicId) => patch({ imagePublicId })}
                  folder="ruaxe24h/studio"
                  aspectClass="aspect-[4/3]"
                />
                <div>
                  <label htmlFor="bf-mt-alt" className={ADMIN_LABEL}>Mô tả ảnh (Alt chuẩn SEO)</label>
                  <input id="bf-mt-alt" value={p.imageAlt} onChange={(e) => patch({ imageAlt: e.target.value })} className={COMPACT_INPUT} />
                </div>
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Màu nền khối"
                value={p.theme}
                options={SURFACE_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "feature_grid": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-fg-eye" className={ADMIN_LABEL}>Nhãn nhỏ</label>
                  <input id="bf-fg-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-fg-title" className={ADMIN_LABEL}>Tiêu đề khối</label>
                  <textarea id="bf-fg-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-fg-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-fg-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "layout":
            return (
              <div>
                <p className={ADMIN_LABEL}>Số cột hiển thị trên Máy tính</p>
                <div className="grid grid-cols-3 gap-2">
                  {([2, 3, 4] as const).map((col) => (
                    <button
                      key={col}
                      type="button"
                      aria-pressed={p.columns === col}
                      onClick={() => patch({ columns: col })}
                      className={`min-h-10 rounded-xl border text-xs font-bold ${
                        p.columns === col
                          ? "border-[#0095E8] bg-accent-soft text-navy"
                          : "border-line bg-white text-muted hover:text-navy"
                      }`}
                    >
                      {col} cột
                    </button>
                  ))}
                </div>
              </div>
            );
          case "items":
            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-navy">Thẻ tính năng ({p.items.length})</p>
                  <button
                    type="button"
                    disabled={p.items.length >= 12}
                    onClick={() =>
                      patch({
                        items: [
                          ...p.items,
                          {
                            id: generateStudioId("fi"),
                            badge: "Mới",
                            title: "Tính năng mới",
                            description: "Mô tả ngắn lợi ích dành cho chủ điểm rửa xe.",
                          },
                        ],
                      })
                    }
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-navy px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Thêm thẻ
                  </button>
                </div>
                {p.items.map((item, idx) => (
                  <div key={item.id} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-accent">Thẻ #{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => patch({ items: moveItem(p.items, idx, "up") })} aria-label="Đưa lên" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                        <button type="button" disabled={idx >= p.items.length - 1} onClick={() => patch({ items: moveItem(p.items, idx, "down") })} aria-label="Đưa xuống" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                        <button type="button" disabled={p.items.length <= 1} onClick={() => patch({ items: p.items.filter((_, i) => i !== idx) })} aria-label="Xóa thẻ" className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="size-3.5" /></button>
                      </div>
                    </div>
                    <input value={item.badge} onChange={(e) => patch({ items: p.items.map((it, i) => (i === idx ? { ...it, badge: e.target.value } : it)) })} placeholder="Nhãn ngắn" className={COMPACT_INPUT} />
                    <input value={item.title} onChange={(e) => patch({ items: p.items.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)) })} placeholder="Tiêu đề thẻ" className={`${COMPACT_INPUT} font-bold`} />
                    <textarea rows={2} value={item.description} onChange={(e) => patch({ items: p.items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)) })} placeholder="Mô tả lợi ích" className={COMPACT_INPUT} />
                  </div>
                ))}
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Màu nền khối"
                value={p.theme}
                options={SURFACE_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "pricing": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-pr-eye" className={ADMIN_LABEL}>Nhãn nhỏ</label>
                  <input id="bf-pr-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-pr-title" className={ADMIN_LABEL}>Tiêu đề bảng giá</label>
                  <textarea id="bf-pr-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-pr-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-pr-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "plans":
            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-navy">Các gói ({p.plans.length})</p>
                  <button
                    type="button"
                    disabled={p.plans.length >= 6}
                    onClick={() =>
                      patch({
                        plans: [
                          ...p.plans,
                          {
                            id: generateStudioId("pl"),
                            name: "Gói mới",
                            badge: "",
                            price: "Liên hệ",
                            unit: "/ điểm",
                            description: "Tùy chỉnh theo số lượng máy thực tế.",
                            features: ["Hỗ trợ kỹ thuật 24/7", "Bảo hành rõ ràng"],
                            highlighted: false,
                            ctaLabel: "Liên hệ tư vấn",
                            ctaHref: "/lien-he",
                          },
                        ],
                      })
                    }
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-navy px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Thêm gói
                  </button>
                </div>
                {p.plans.map((plan, idx) => {
                  const updatePlan = (planPatch: Partial<typeof plan>) =>
                    patch({
                      plans: p.plans.map((it, i) => (i === idx ? { ...it, ...planPatch } : it)),
                    });
                  return (
                    <div key={plan.id} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-accent">Gói #{idx + 1}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" disabled={idx === 0} onClick={() => patch({ plans: moveItem(p.plans, idx, "up") })} aria-label="Đưa lên" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                          <button type="button" disabled={idx >= p.plans.length - 1} onClick={() => patch({ plans: moveItem(p.plans, idx, "down") })} aria-label="Đưa xuống" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                          <button type="button" disabled={p.plans.length <= 1} onClick={() => patch({ plans: p.plans.filter((_, i) => i !== idx) })} aria-label="Xóa gói" className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="size-3.5" /></button>
                        </div>
                      </div>
                      <input value={plan.name} onChange={(e) => updatePlan({ name: e.target.value })} placeholder="Tên gói" className={`${COMPACT_INPUT} font-bold`} />
                      <div className="grid grid-cols-2 gap-2">
                        <input value={plan.price} onChange={(e) => updatePlan({ price: e.target.value })} placeholder="5.000.000 đ" className={COMPACT_INPUT} />
                        <input value={plan.unit} onChange={(e) => updatePlan({ unit: e.target.value })} placeholder="/ máy" className={COMPACT_INPUT} />
                      </div>
                      <input value={plan.badge} onChange={(e) => updatePlan({ badge: e.target.value })} placeholder="Nhãn nổi bật" className={COMPACT_INPUT} />
                      <textarea rows={2} value={plan.description} onChange={(e) => updatePlan({ description: e.target.value })} placeholder="Mô tả gói" className={COMPACT_INPUT} />
                      <textarea rows={3} value={plan.features.join("\n")} onChange={(e) => updatePlan({ features: e.target.value.split("\n") })} placeholder="Mỗi quyền lợi trên 1 dòng" className={COMPACT_INPUT} />
                      <div className="grid grid-cols-2 gap-2">
                        <input value={plan.ctaLabel} onChange={(e) => updatePlan({ ctaLabel: e.target.value })} placeholder="Nhãn nút" className={COMPACT_INPUT} />
                        <input value={plan.ctaHref} onChange={(e) => updatePlan({ ctaHref: e.target.value })} placeholder="/lien-he" className={`${COMPACT_INPUT} font-mono text-xs`} />
                      </div>
                      <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-bold text-navy">
                        <input type="checkbox" checked={plan.highlighted} onChange={(e) => updatePlan({ highlighted: e.target.checked })} className="size-4 accent-navy" />
                        Nổi bật gói đề xuất
                      </label>
                    </div>
                  );
                })}
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Màu nền khối"
                value={p.theme}
                options={SURFACE_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "process_steps": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-ps-eye" className={ADMIN_LABEL}>Nhãn nhỏ</label>
                  <input id="bf-ps-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-ps-title" className={ADMIN_LABEL}>Tiêu đề quy trình</label>
                  <textarea id="bf-ps-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-ps-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-ps-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "steps":
            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-navy">Các bước ({p.steps.length})</p>
                  <button
                    type="button"
                    disabled={p.steps.length >= 8}
                    onClick={() =>
                      patch({
                        steps: [
                          ...p.steps,
                          {
                            id: generateStudioId("st"),
                            stepLabel: `Bước ${p.steps.length + 1}`,
                            title: "Bước tiếp theo",
                            description: "Mô tả công việc thực hiện ở bước này.",
                          },
                        ],
                      })
                    }
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-navy px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Thêm bước
                  </button>
                </div>
                {p.steps.map((step, idx) => (
                  <div key={step.id} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-accent">Bước #{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => patch({ steps: moveItem(p.steps, idx, "up") })} aria-label="Đưa lên" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                        <button type="button" disabled={idx >= p.steps.length - 1} onClick={() => patch({ steps: moveItem(p.steps, idx, "down") })} aria-label="Đưa xuống" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                        <button type="button" disabled={p.steps.length <= 1} onClick={() => patch({ steps: p.steps.filter((_, i) => i !== idx) })} aria-label="Xóa bước" className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="size-3.5" /></button>
                      </div>
                    </div>
                    <input value={step.stepLabel} onChange={(e) => patch({ steps: p.steps.map((it, i) => (i === idx ? { ...it, stepLabel: e.target.value } : it)) })} placeholder="Nhãn bước" className={COMPACT_INPUT} />
                    <input value={step.title} onChange={(e) => patch({ steps: p.steps.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)) })} placeholder="Tiêu đề bước" className={`${COMPACT_INPUT} font-bold`} />
                    <textarea rows={2} value={step.description} onChange={(e) => patch({ steps: p.steps.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)) })} placeholder="Mô tả chi tiết" className={COMPACT_INPUT} />
                  </div>
                ))}
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Giao diện màu nền"
                value={p.theme}
                options={PROCESS_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "faq": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-fq-eye" className={ADMIN_LABEL}>Nhãn nhỏ</label>
                  <input id="bf-fq-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-fq-title" className={ADMIN_LABEL}>Tiêu đề FAQ</label>
                  <textarea id="bf-fq-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-fq-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-fq-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "items":
            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-navy">Câu hỏi ({p.items.length})</p>
                  <button
                    type="button"
                    disabled={p.items.length >= 20}
                    onClick={() =>
                      patch({
                        items: [
                          ...p.items,
                          {
                            id: generateStudioId("fq"),
                            question: "Câu hỏi mới?",
                            answer: "Nhập câu trả lời rõ ràng cho khách hàng.",
                          },
                        ],
                      })
                    }
                    className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-navy px-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Thêm câu hỏi
                  </button>
                </div>
                {p.items.map((item, idx) => (
                  <div key={item.id} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-accent">Câu #{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={idx === 0} onClick={() => patch({ items: moveItem(p.items, idx, "up") })} aria-label="Đưa lên" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                        <button type="button" disabled={idx >= p.items.length - 1} onClick={() => patch({ items: moveItem(p.items, idx, "down") })} aria-label="Đưa xuống" className="rounded p-1 hover:bg-white disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                        <button type="button" disabled={p.items.length <= 1} onClick={() => patch({ items: p.items.filter((_, i) => i !== idx) })} aria-label="Xóa câu hỏi" className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="size-3.5" /></button>
                      </div>
                    </div>
                    <input value={item.question} onChange={(e) => patch({ items: p.items.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it)) })} placeholder="Câu hỏi" className={`${COMPACT_INPUT} font-bold`} />
                    <textarea rows={3} value={item.answer} onChange={(e) => patch({ items: p.items.map((it, i) => (i === idx ? { ...it, answer: e.target.value } : it)) })} placeholder="Câu trả lời" className={COMPACT_INPUT} />
                  </div>
                ))}
              </div>
            );
          case "schema":
            return (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface-alt p-3.5 text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={p.enableJsonLd}
                  onChange={(e) => patch({ enableJsonLd: e.target.checked })}
                  className="mt-0.5 size-4 accent-navy"
                />
                <span>
                  <strong className="block text-navy">Xuất JSON-LD FAQPage chuẩn SEO</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Tự động nhúng dữ liệu cấu trúc khi xuất bản trang công khai để hỗ trợ kết quả giàu trên Google.
                  </span>
                </span>
              </label>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Màu nền khối"
                value={p.theme}
                options={SURFACE_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "cta": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "eyebrow":
            return (
              <div>
                <label htmlFor="bf-cta-eye" className={ADMIN_LABEL}>Nhãn nhỏ đầu khối</label>
                <input id="bf-cta-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
              </div>
            );
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-cta-title" className={ADMIN_LABEL}>Tiêu đề kêu gọi</label>
                  <textarea id="bf-cta-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-cta-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-cta-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "primary_cta":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-cta1-lbl" className={ADMIN_LABEL}>Nhãn nút chính</label>
                  <input id="bf-cta1-lbl" value={p.primaryCtaLabel} onChange={(e) => patch({ primaryCtaLabel: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-cta1-href" className={ADMIN_LABEL}>Đường dẫn</label>
                  <input id="bf-cta1-href" value={p.primaryCtaHref} onChange={(e) => patch({ primaryCtaHref: e.target.value })} placeholder="/lien-he" className={`${COMPACT_INPUT} font-mono text-xs`} />
                </div>
              </div>
            );
          case "secondary_cta":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-cta2-lbl" className={ADMIN_LABEL}>Nhãn nút phụ</label>
                  <input id="bf-cta2-lbl" value={p.secondaryCtaLabel} onChange={(e) => patch({ secondaryCtaLabel: e.target.value })} placeholder="Để trống để ẩn" className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-cta2-href" className={ADMIN_LABEL}>Đường dẫn</label>
                  <input id="bf-cta2-href" value={p.secondaryCtaHref} onChange={(e) => patch({ secondaryCtaHref: e.target.value })} placeholder="/san-pham" className={`${COMPACT_INPUT} font-mono text-xs`} />
                </div>
              </div>
            );
          case "contact_buttons":
            return (
              <div className="space-y-2.5 rounded-xl border border-line bg-surface-alt p-3.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-navy">
                  <input type="checkbox" checked={p.showHotline} onChange={(e) => patch({ showHotline: e.target.checked })} className="size-4 accent-navy" />
                  Hiện nút gọi Hotline 0818.050.721
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-navy">
                  <input type="checkbox" checked={p.showZalo} onChange={(e) => patch({ showZalo: e.target.checked })} className="size-4 accent-navy" />
                  Hiện nút Chat Zalo 0818.050.721
                </label>
              </div>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Giao diện màu nền"
                value={p.theme}
                options={CTA_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }

      case "lead_form": {
        const p = block.props;
        const patch = (next: Partial<typeof p>) =>
          onChange({ ...block, props: { ...p, ...next } });
        switch (sectionKey) {
          case "header":
            return (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bf-lf-eye" className={ADMIN_LABEL}>Nhãn nhỏ</label>
                  <input id="bf-lf-eye" value={p.eyebrow} onChange={(e) => patch({ eyebrow: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-lf-title" className={ADMIN_LABEL}>Tiêu đề khối</label>
                  <textarea id="bf-lf-title" rows={2} value={p.title} onChange={(e) => patch({ title: e.target.value })} className={ADMIN_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-lf-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
                  <textarea id="bf-lf-desc" rows={3} value={p.description} onChange={(e) => patch({ description: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "form_config":
            return (
              <div className="space-y-3">
                <p className="rounded-xl border border-accent/30 bg-accent-soft/70 px-3 py-2 text-[11px] leading-relaxed text-navy">
                  Nhúng trực tiếp <strong>LeadForm</strong> gốc của hệ thống (lưu Supabase + gửi thông báo Telegram / Resend).
                </p>
                <div>
                  <label htmlFor="bf-lf-type" className={ADMIN_LABEL}>Phân loại Lead</label>
                  <select
                    id="bf-lf-type"
                    value={p.leadType}
                    onChange={(e) => patch({ leadType: e.target.value as StudioLeadType })}
                    className={COMPACT_INPUT}
                  >
                    <option value="consultation">Tư vấn lắp đặt</option>
                    <option value="quote">Yêu cầu báo giá</option>
                    <option value="contact">Liên hệ trực tiếp</option>
                    <option value="order">Đặt hàng thiết bị</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bf-lf-btn" className={ADMIN_LABEL}>Nhãn nút gửi</label>
                  <input id="bf-lf-btn" value={p.submitLabel} onChange={(e) => patch({ submitLabel: e.target.value })} className={COMPACT_INPUT} />
                </div>
                <div>
                  <label htmlFor="bf-lf-prefill" className={ADMIN_LABEL}>Ghi chú điền sẵn (tùy chọn)</label>
                  <textarea id="bf-lf-prefill" rows={3} value={p.prefillNote} onChange={(e) => patch({ prefillNote: e.target.value })} className={ADMIN_INPUT} />
                </div>
              </div>
            );
          case "contact_card":
            return (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface-alt p-3.5 text-xs leading-relaxed">
                <input
                  type="checkbox"
                  checked={p.showContactInfo}
                  onChange={(e) => patch({ showContactInfo: e.target.checked })}
                  className="mt-0.5 size-4 accent-navy"
                />
                <span>
                  <strong className="block text-navy">Hiển thị thẻ Hotline & giờ hỗ trợ</strong>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Gồm Hotline 0818.050.721, Email info@ezwash.vn và lịch hỗ trợ kỹ thuật 24/7.
                  </span>
                </span>
              </label>
            );
          case "theme":
            return (
              <ThemePresetGroup
                label="Giao diện màu nền"
                value={p.theme}
                options={LEAD_THEMES}
                onChange={(theme) => patch({ theme })}
              />
            );
          default:
            return null;
        }
      }
    }
  }

  // Cấp 2: Chỉnh sửa thành phần đã chọn
  if (currentSectionDef) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onSelectSection(null)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3 text-xs font-bold text-navy transition-colors hover:border-[#0095E8] hover:bg-accent-soft/60"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Tổng quan slide
        </button>

        <div className="border-b border-line pb-3">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent">
            SLIDE {String(slideIndex + 1).padStart(2, "0")} · {meta.label}
          </p>
          <h3 className="mt-0.5 text-sm font-extrabold text-navy">
            {currentSectionDef.label}
          </h3>
        </div>

        {renderSectionFields(currentSectionDef.key)}
      </div>
    );
  }

  // Cấp 1: Tổng quan slide
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-surface-alt p-3.5">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent">
          SLIDE {String(slideIndex + 1).padStart(2, "0")} · THUỘC TÍNH
        </p>
        <h3 className="mt-0.5 text-sm font-extrabold text-navy">{meta.label}</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">{meta.shortDesc}</p>
      </div>

      {/* 2 checkbox hiển thị thiết bị */}
      <div className="space-y-2 rounded-xl border border-line bg-white p-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-navy">
          <input
            type="checkbox"
            checked={block.visibleDesktop}
            onChange={(e) => onChange({ ...block, visibleDesktop: e.target.checked })}
            className="size-4 accent-navy"
          />
          <Monitor className="size-3.5 text-accent" aria-hidden="true" />
          <span>Hiển thị trên Máy tính</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-navy">
          <input
            type="checkbox"
            checked={block.visibleMobile}
            onChange={(e) => onChange({ ...block, visibleMobile: e.target.checked })}
            className="size-4 accent-navy"
          />
          <Smartphone className="size-3.5 text-accent" aria-hidden="true" />
          <span>Hiển thị trên Điện thoại</span>
        </label>
      </div>

      {/* Danh sách THÀNH PHẦN TRÊN SLIDE có mũi tên drill-down */}
      <div className="space-y-2">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
          THÀNH PHẦN TRÊN SLIDE
        </p>
        <ul className="space-y-1.5">
          {sections.map((section) => (
            <li key={section.key}>
              <button
                type="button"
                onClick={() => onSelectSection(section.key)}
                className="group flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 text-left shadow-2xs transition-colors hover:border-[#0095E8] hover:bg-accent-soft/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-extrabold text-navy">
                    {section.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted">
                    {section.preview}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-[#0095E8]"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Nút đặt lại nội dung gốc riêng cho slide hệ thống */}
      {block.type === "system_section" ? (
        <div className="border-t border-line pt-3">
          <button
            type="button"
            disabled={Object.keys(block.props.overrides).length === 0}
            onClick={() =>
              onChange({
                ...block,
                props: { ...block.props, overrides: {} },
              })
            }
            className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3 text-xs font-bold text-navy transition-colors hover:border-[#0095E8] hover:bg-accent-soft/60 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="size-3.5 text-accent" aria-hidden="true" />
            Đặt lại nội dung gốc của slide này
          </button>
        </div>
      ) : null}

      {/* 2 nút thao tác phụ cuối panel */}
      <div
        className={`grid grid-cols-2 gap-2 ${
          block.type === "system_section" ? "" : "border-t border-line pt-3"
        }`}
      >
        <button
          type="button"
          onClick={onDuplicate}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-surface-alt"
        >
          <Copy className="size-3.5 text-accent" aria-hidden="true" />
          Nhân bản slide
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Xóa slide
        </button>
      </div>
    </div>
  );
}
