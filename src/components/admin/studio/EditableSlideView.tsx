"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headset,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import LeadForm from "@/components/shared/LeadForm";
import { NAP } from "@/lib/default-data";
import { renderSystemSection } from "@/lib/studio/render-system-section";
import type { StudioBlock } from "@/lib/studio/schema";
import type { StudioSystemData } from "@/lib/studio/system-sections";

interface InlineEditableTextProps {
  value: string;
  onChange: (next: string) => void;
  label: string;
  sectionKey: string;
  activeSection: string | null;
  onSelectSection: (sectionKey: string) => void;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

function InlineEditableText({
  value,
  onChange,
  label,
  sectionKey,
  activeSection,
  onSelectSection,
  multiline = false,
  placeholder = "Nhấp để nhập nội dung",
  className = "",
  as = "span",
}: InlineEditableTextProps) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isActive = activeSection === sectionKey;

  useEffect(() => {
    if (!editing) return;
    if (multiline && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    } else if (!multiline && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editing, multiline]);

  if (editing) {
    return (
      <span className="relative inline-block w-full max-w-full align-baseline">
        <span className="pointer-events-none absolute -top-5 left-0 z-30 whitespace-nowrap rounded bg-[#0095E8] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm">
          {label}
        </span>
        {multiline ? (
          <textarea
            ref={textareaRef}
            value={value}
            rows={1}
            placeholder={placeholder}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              onChange(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                setEditing(false);
              }
            }}
            className={`${className} w-full resize-none rounded-md bg-transparent px-1 text-inherit outline-none ring-2 ring-[#0095E8]`}
          />
        ) : (
          <input
            ref={inputRef}
            type="text"
            value={value}
            placeholder={placeholder}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape" || e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                setEditing(false);
              }
            }}
            className={`${className} w-full min-w-[4rem] rounded-md bg-transparent px-1 text-inherit outline-none ring-2 ring-[#0095E8]`}
          />
        )}
      </span>
    );
  }

  const Tag = as;
  const display = value.trim() ? value : placeholder;

  return (
    <Tag
      role="button"
      tabIndex={0}
      title={`Nhấp để sửa trực tiếp: ${label}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelectSection(sectionKey);
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelectSection(sectionKey);
          setEditing(true);
        }
      }}
      className={`group/edit relative cursor-text rounded-sm transition-all hover:outline-dashed hover:outline-1 hover:outline-offset-2 hover:outline-[#0095E8] ${
        isActive ? "outline-dashed outline-1 outline-offset-2 outline-[#0095E8]" : ""
      } ${!value.trim() ? "italic opacity-60" : ""} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-5 left-0 z-20 whitespace-nowrap rounded bg-[#0095E8] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm transition-opacity ${
          isActive ? "opacity-100" : "opacity-0 group-hover/edit:opacity-100"
        }`}
      >
        {label}
      </span>
      {display}
    </Tag>
  );
}

interface SelectableZoneProps {
  label: string;
  sectionKey: string;
  activeSection: string | null;
  onSelectSection: (sectionKey: string) => void;
  className?: string;
  children: ReactNode;
}

function SelectableZone({
  label,
  sectionKey,
  activeSection,
  onSelectSection,
  className = "",
  children,
}: SelectableZoneProps) {
  const isActive = activeSection === sectionKey;
  return (
    <div
      role="button"
      tabIndex={0}
      title={`Nhấp để chỉnh sửa: ${label}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelectSection(sectionKey);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            onSelectSection(sectionKey);
          }
        }
      }}
      className={`group/zone relative cursor-pointer rounded-2xl transition-all hover:outline-dashed hover:outline-2 hover:outline-offset-2 hover:outline-[#0095E8] ${
        isActive ? "outline-dashed outline-2 outline-offset-2 outline-[#0095E8]" : ""
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-3 right-3 z-20 whitespace-nowrap rounded-full bg-[#0095E8] px-2.5 py-0.5 text-[10px] font-bold leading-tight text-white shadow-sm transition-opacity ${
          isActive ? "opacity-100" : "opacity-0 group-hover/zone:opacity-100"
        }`}
      >
        {label}
      </span>
      {children}
    </div>
  );
}

const GRID_COLUMNS_CLASS: Record<2 | 3 | 4, string> = {
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-2 @2xl:grid-cols-3",
  4: "@md:grid-cols-2 @3xl:grid-cols-4",
};

function getPricingGridClass(count: number): string {
  if (count <= 1) return "mx-auto max-w-md";
  if (count === 2) return "@md:grid-cols-2 mx-auto max-w-4xl";
  if (count === 4) return "@md:grid-cols-2 @3xl:grid-cols-4";
  return "@md:grid-cols-2 @2xl:grid-cols-3";
}

function getStepsGridClass(count: number): string {
  if (count <= 2) return "@md:grid-cols-2 max-w-4xl mx-auto";
  if (count === 3) return "@md:grid-cols-3";
  return "@md:grid-cols-2 @3xl:grid-cols-4";
}

export interface EditableSlideViewProps {
  block: StudioBlock;
  pageSlug: string;
  activeSection: string | null;
  systemData: StudioSystemData;
  onChangeBlock: (next: StudioBlock) => void;
  onSelectSection: (sectionKey: string) => void;
}

/**
 * Bản hiển thị dành riêng cho Studio Canvas:
 * - `system_section`: render chính component thật của Trang chủ / Sản phẩm với callback click-to-edit.
 * - 8 block tự do: hỗ trợ nhấp trực tiếp để sửa chữ inline ngay trên slide.
 */
export default function EditableSlideView({
  block,
  pageSlug,
  activeSection,
  systemData,
  onChangeBlock,
  onSelectSection,
}: EditableSlideViewProps) {
  switch (block.type) {
    case "system_section":
      return (
        <div
          onClickCapture={(e) => {
            const target = e.target as HTMLElement | null;
            if (!target) return;
            if (target.closest("a") && !target.closest("[data-studio-field]")) {
              e.preventDefault();
            }
          }}
        >
          {renderSystemSection(block, systemData, {
            disableJsonLd: true,
            onSelectField: onSelectSection,
            activeField: activeSection,
            isStudioPreview: true,
          })}
        </div>
      );

    case "hero": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isLight = p.theme === "light";
      const isGradient = p.theme === "blue-gradient";
      const surfaceClass = isLight
        ? "border-b border-line bg-white text-navy"
        : isGradient
          ? "bg-gradient-to-br from-[#061b30] via-navy to-[#0073b5] text-white"
          : "hero-surface";
      const eyebrowClass = isLight
        ? "eyebrow-pill bg-accent-soft text-navy"
        : "eyebrow-pill border border-accent/40 bg-navy-light/90 text-accent";
      const secondaryBtnClass = isLight
        ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/25 bg-white px-5 py-2.5 text-base font-semibold text-navy"
        : "btn-ghost";

      return (
        <div className={`@container ${surfaceClass}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="grid items-center gap-8 @3xl:grid-cols-[1.12fr_0.88fr] @3xl:gap-12">
              <div className="space-y-5">
                <div>
                  <InlineEditableText
                    as="span"
                    value={p.eyebrow}
                    onChange={(eyebrow) => patch({ eyebrow })}
                    label="Nhãn thương hiệu"
                    sectionKey="eyebrow"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Nhập nhãn thương hiệu"
                    className={eyebrowClass}
                  />
                </div>

                <div className="heading-hero space-y-1">
                  <InlineEditableText
                    as="h1"
                    value={p.title}
                    onChange={(title) => patch({ title })}
                    label="Tiêu đề chính (H1)"
                    sectionKey="title"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    multiline
                    className="block"
                  />
                  <InlineEditableText
                    as="p"
                    value={p.highlightText}
                    onChange={(highlightText) => patch({ highlightText })}
                    label="Dòng nhấn màu cam"
                    sectionKey="title"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Thêm dòng nhấn cam (tùy chọn)"
                    className="block text-cta"
                  />
                </div>

                <InlineEditableText
                  as="p"
                  value={p.description}
                  onChange={(description) => patch({ description })}
                  label="Mô tả ngắn"
                  sectionKey="description"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  multiline
                  className={`block max-w-2xl text-base leading-[1.7] @md:text-lg ${
                    isLight ? "text-muted" : "text-slate-200"
                  }`}
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <InlineEditableText
                    as="span"
                    value={p.primaryCtaLabel}
                    onChange={(primaryCtaLabel) => patch({ primaryCtaLabel })}
                    label="Nút chính"
                    sectionKey="primary_cta"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Nhãn nút chính"
                    className="btn-cta"
                  />
                  <InlineEditableText
                    as="span"
                    value={p.secondaryCtaLabel}
                    onChange={(secondaryCtaLabel) => patch({ secondaryCtaLabel })}
                    label="Nút phụ"
                    sectionKey="secondary_cta"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Nhãn nút phụ"
                    className={secondaryBtnClass}
                  />
                </div>
              </div>

              <SelectableZone
                label="Ảnh bìa Hero · Bấm để đổi ảnh"
                sectionKey="image"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
              >
                <div
                  className={`overflow-hidden rounded-3xl border shadow-xl ${
                    isLight ? "border-line bg-surface-alt" : "border-white/15 bg-navy-light/50"
                  }`}
                >
                  <SmartImage
                    publicId={p.imagePublicId || null}
                    alt={p.imageAlt || p.title}
                    aspectClass="aspect-[4/3]"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </div>
              </SelectableZone>
            </div>
          </div>
        </div>
      );
    }

    case "media_text": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";
      const imageLeft = p.imagePosition === "left";
      const bullets = p.bullets.map((b) => b.trim()).filter(Boolean);

      return (
        <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="grid items-center gap-8 @3xl:grid-cols-2 @3xl:gap-12">
              <div className={imageLeft ? "@3xl:order-1" : "@3xl:order-2"}>
                <SelectableZone
                  label="Ảnh minh họa · Bấm để đổi ảnh"
                  sectionKey="image"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                >
                  <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
                    <SmartImage
                      publicId={p.imagePublicId || null}
                      alt={p.imageAlt || p.title}
                      aspectClass="aspect-[4/3]"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                </SelectableZone>
              </div>

              <div className={`space-y-5 ${imageLeft ? "@3xl:order-2" : "@3xl:order-1"}`}>
                <div>
                  <InlineEditableText
                    as="span"
                    value={p.eyebrow}
                    onChange={(eyebrow) => patch({ eyebrow })}
                    label="Nhãn nhỏ"
                    sectionKey="eyebrow"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    className="eyebrow-pill bg-accent-soft text-navy"
                  />
                </div>

                <InlineEditableText
                  as="h2"
                  value={p.title}
                  onChange={(title) => patch({ title })}
                  label="Tiêu đề khối"
                  sectionKey="title"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  multiline
                  className="heading-section block text-navy"
                />

                <InlineEditableText
                  as="p"
                  value={p.body}
                  onChange={(body) => patch({ body })}
                  label="Nội dung mô tả"
                  sectionKey="body"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  multiline
                  className="block whitespace-pre-line text-base leading-[1.7] text-muted"
                />

                <SelectableZone
                  label="Gạch đầu dòng · Bấm để sửa"
                  sectionKey="bullets"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  className="p-1"
                >
                  <ul className="space-y-2.5">
                    {(bullets.length > 0 ? bullets : ["Chưa có ý nổi bật — bấm để thêm"]).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink @md:text-base">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </SelectableZone>

                <div className="pt-1">
                  <InlineEditableText
                    as="span"
                    value={p.ctaLabel}
                    onChange={(ctaLabel) => patch({ ctaLabel })}
                    label="Nút CTA"
                    sectionKey="cta"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Thêm nhãn nút CTA"
                    className="btn-cta"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case "feature_grid": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";

      return (
        <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="mx-auto max-w-2xl space-y-4 text-center">
              <div className="flex justify-center">
                <InlineEditableText
                  as="span"
                  value={p.eyebrow}
                  onChange={(eyebrow) => patch({ eyebrow })}
                  label="Nhãn nhỏ"
                  sectionKey="header"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  className="eyebrow-pill bg-accent-soft text-navy"
                />
              </div>
              <InlineEditableText
                as="h2"
                value={p.title}
                onChange={(title) => patch({ title })}
                label="Tiêu đề khối"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="heading-section block text-navy"
              />
              <InlineEditableText
                as="p"
                value={p.description}
                onChange={(description) => patch({ description })}
                label="Mô tả ngắn"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="block text-base leading-[1.7] text-muted"
              />
            </div>

            <SelectableZone
              label="Danh sách thẻ · Bấm để thêm/sắp xếp"
              sectionKey="items"
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              className="mt-10 p-1 @md:mt-12"
            >
              <div className={`grid gap-5 ${GRID_COLUMNS_CLASS[p.columns]}`}>
                {p.items.map((item, idx) => (
                  <article
                    key={item.id}
                    className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <InlineEditableText
                        as="span"
                        value={item.badge}
                        onChange={(badge) =>
                          patch({
                            items: p.items.map((it, i) => (i === idx ? { ...it, badge } : it)),
                          })
                        }
                        label="Nhãn thẻ"
                        sectionKey="items"
                        activeSection={activeSection}
                        onSelectSection={onSelectSection}
                        className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-navy"
                      />
                      <Sparkles className="size-4 shrink-0 text-accent/70" aria-hidden="true" />
                    </div>
                    <InlineEditableText
                      as="h3"
                      value={item.title}
                      onChange={(title) =>
                        patch({
                          items: p.items.map((it, i) => (i === idx ? { ...it, title } : it)),
                        })
                      }
                      label="Tên tính năng"
                      sectionKey="items"
                      activeSection={activeSection}
                      onSelectSection={onSelectSection}
                      className="mt-3.5 block text-lg font-extrabold leading-snug text-navy"
                    />
                    <InlineEditableText
                      as="p"
                      value={item.description}
                      onChange={(description) =>
                        patch({
                          items: p.items.map((it, i) => (i === idx ? { ...it, description } : it)),
                        })
                      }
                      label="Mô tả thẻ"
                      sectionKey="items"
                      activeSection={activeSection}
                      onSelectSection={onSelectSection}
                      multiline
                      className="mt-2.5 block text-sm leading-relaxed text-muted"
                    />
                  </article>
                ))}
              </div>
            </SelectableZone>
          </div>
        </div>
      );
    }

    case "pricing": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";

      return (
        <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="mx-auto max-w-2xl space-y-4 text-center">
              <div className="flex justify-center">
                <InlineEditableText
                  as="span"
                  value={p.eyebrow}
                  onChange={(eyebrow) => patch({ eyebrow })}
                  label="Nhãn nhỏ"
                  sectionKey="header"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  className="eyebrow-pill bg-accent-soft text-navy"
                />
              </div>
              <InlineEditableText
                as="h2"
                value={p.title}
                onChange={(title) => patch({ title })}
                label="Tiêu đề bảng giá"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="heading-section block text-navy"
              />
              <InlineEditableText
                as="p"
                value={p.description}
                onChange={(description) => patch({ description })}
                label="Mô tả bảng giá"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="block text-base leading-[1.7] text-muted"
              />
            </div>

            <SelectableZone
              label="Danh sách gói giá · Bấm để chỉnh"
              sectionKey="plans"
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              className="mt-10 p-1 @md:mt-12"
            >
              <div className={`grid gap-6 ${getPricingGridClass(p.plans.length)}`}>
                {p.plans.map((plan, idx) => {
                  const updatePlan = (planPatch: Partial<typeof plan>) =>
                    patch({
                      plans: p.plans.map((it, i) => (i === idx ? { ...it, ...planPatch } : it)),
                    });
                  const features = plan.features.map((f) => f.trim()).filter(Boolean);
                  return (
                    <article
                      key={plan.id}
                      className={`flex flex-col rounded-3xl border p-6 @md:p-7 ${
                        plan.highlighted
                          ? "border-cta bg-navy text-white shadow-lg ring-2 ring-cta/30"
                          : "border-line bg-white text-navy shadow-sm"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <InlineEditableText
                          as="h3"
                          value={plan.name}
                          onChange={(name) => updatePlan({ name })}
                          label="Tên gói"
                          sectionKey="plans"
                          activeSection={activeSection}
                          onSelectSection={onSelectSection}
                          className="text-lg font-extrabold leading-snug"
                        />
                        {plan.badge ? (
                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                              plan.highlighted ? "bg-cta text-navy" : "bg-accent-soft text-navy"
                            }`}
                          >
                            {plan.badge}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-5 flex flex-wrap items-baseline gap-1.5">
                        <InlineEditableText
                          as="span"
                          value={plan.price}
                          onChange={(price) => updatePlan({ price })}
                          label="Mức giá"
                          sectionKey="plans"
                          activeSection={activeSection}
                          onSelectSection={onSelectSection}
                          className={`text-3xl font-extrabold ${plan.highlighted ? "text-cta" : "text-navy"}`}
                        />
                        <InlineEditableText
                          as="span"
                          value={plan.unit}
                          onChange={(unit) => updatePlan({ unit })}
                          label="Đơn vị"
                          sectionKey="plans"
                          activeSection={activeSection}
                          onSelectSection={onSelectSection}
                          className={`text-sm font-semibold ${plan.highlighted ? "text-slate-300" : "text-muted"}`}
                        />
                      </div>

                      <InlineEditableText
                        as="p"
                        value={plan.description}
                        onChange={(description) => updatePlan({ description })}
                        label="Mô tả gói"
                        sectionKey="plans"
                        activeSection={activeSection}
                        onSelectSection={onSelectSection}
                        multiline
                        className={`mt-3 block text-sm leading-relaxed ${
                          plan.highlighted ? "text-slate-200" : "text-muted"
                        }`}
                      />

                      <ul
                        className={`mt-6 flex-1 space-y-2.5 border-t pt-5 text-sm ${
                          plan.highlighted ? "border-white/15 text-slate-100" : "border-line text-ink"
                        }`}
                      >
                        {features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2.5">
                            <Check
                              className={`mt-0.5 size-4 shrink-0 ${plan.highlighted ? "text-cta" : "text-accent"}`}
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 pt-1">
                        <span
                          className={
                            plan.highlighted
                              ? "btn-cta w-full"
                              : "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white"
                          }
                        >
                          {plan.ctaLabel || "Nhận tư vấn gói này"}
                          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </SelectableZone>
          </div>
        </div>
      );
    }

    case "process_steps": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isNavy = p.theme === "navy";
      const isSoft = p.theme === "soft";
      const surfaceClass = isNavy ? "bg-navy text-white" : isSoft ? "bg-surface-alt text-navy" : "bg-white text-navy";
      const cardClass = isNavy ? "border-white/15 bg-navy-light/85 text-white" : "border-line bg-white text-navy shadow-sm";

      return (
        <div className={`@container ${surfaceClass}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="mx-auto max-w-2xl space-y-4 text-center">
              <div className="flex justify-center">
                <InlineEditableText
                  as="span"
                  value={p.eyebrow}
                  onChange={(eyebrow) => patch({ eyebrow })}
                  label="Nhãn nhỏ"
                  sectionKey="header"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  className={
                    isNavy
                      ? "eyebrow-pill border border-accent/40 bg-navy-light text-accent"
                      : "eyebrow-pill bg-accent-soft text-navy"
                  }
                />
              </div>
              <InlineEditableText
                as="h2"
                value={p.title}
                onChange={(title) => patch({ title })}
                label="Tiêu đề quy trình"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="heading-section block"
              />
              <InlineEditableText
                as="p"
                value={p.description}
                onChange={(description) => patch({ description })}
                label="Mô tả quy trình"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className={`block text-base leading-[1.7] ${isNavy ? "text-slate-200" : "text-muted"}`}
              />
            </div>

            <SelectableZone
              label="Danh sách bước · Bấm để thêm/sắp xếp"
              sectionKey="steps"
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              className="mt-10 p-1 @md:mt-12"
            >
              <ol className={`grid gap-5 ${getStepsGridClass(p.steps.length)}`}>
                {p.steps.map((step, idx) => (
                  <li key={step.id} className={`flex flex-col rounded-2xl border p-6 ${cardClass}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-cta text-sm font-extrabold text-navy shadow-xs">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                          isNavy ? "bg-white/10 text-accent" : "bg-accent-soft text-navy"
                        }`}
                      >
                        {step.stepLabel || `Bước ${idx + 1}`}
                      </span>
                    </div>
                    <InlineEditableText
                      as="h3"
                      value={step.title}
                      onChange={(title) =>
                        patch({
                          steps: p.steps.map((it, i) => (i === idx ? { ...it, title } : it)),
                        })
                      }
                      label="Tiêu đề bước"
                      sectionKey="steps"
                      activeSection={activeSection}
                      onSelectSection={onSelectSection}
                      className="mt-4 block text-lg font-extrabold leading-snug"
                    />
                    <InlineEditableText
                      as="p"
                      value={step.description}
                      onChange={(description) =>
                        patch({
                          steps: p.steps.map((it, i) => (i === idx ? { ...it, description } : it)),
                        })
                      }
                      label="Mô tả bước"
                      sectionKey="steps"
                      activeSection={activeSection}
                      onSelectSection={onSelectSection}
                      multiline
                      className={`mt-2 block text-sm leading-relaxed ${isNavy ? "text-slate-200" : "text-muted"}`}
                    />
                  </li>
                ))}
              </ol>
            </SelectableZone>
          </div>
        </div>
      );
    }

    case "faq": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";

      return (
        <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div className="mx-auto max-w-2xl space-y-4 text-center">
              <div className="flex justify-center">
                <span className="eyebrow-pill bg-accent-soft text-navy">
                  <HelpCircle className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <InlineEditableText
                    as="span"
                    value={p.eyebrow}
                    onChange={(eyebrow) => patch({ eyebrow })}
                    label="Nhãn nhỏ"
                    sectionKey="header"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                  />
                </span>
              </div>
              <InlineEditableText
                as="h2"
                value={p.title}
                onChange={(title) => patch({ title })}
                label="Tiêu đề FAQ"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="heading-section block text-navy"
              />
              <InlineEditableText
                as="p"
                value={p.description}
                onChange={(description) => patch({ description })}
                label="Mô tả FAQ"
                sectionKey="header"
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                multiline
                className="block text-base leading-[1.7] text-muted"
              />
            </div>

            <SelectableZone
              label="Danh sách hỏi đáp · Bấm để thêm/sắp xếp"
              sectionKey="items"
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              className="mx-auto mt-10 max-w-3xl p-1 @md:mt-12"
            >
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                {p.items.map((item, idx) => (
                  <div key={item.id} className="px-5 py-4 @md:px-6">
                    <div className="flex items-start justify-between gap-4">
                      <InlineEditableText
                        as="p"
                        value={item.question}
                        onChange={(question) =>
                          patch({
                            items: p.items.map((it, i) => (i === idx ? { ...it, question } : it)),
                          })
                        }
                        label="Câu hỏi"
                        sectionKey="items"
                        activeSection={activeSection}
                        onSelectSection={onSelectSection}
                        className="flex-1 text-base font-bold text-navy"
                      />
                      <ChevronDown className="mt-1 size-5 shrink-0 text-accent" aria-hidden="true" />
                    </div>
                    <InlineEditableText
                      as="p"
                      value={item.answer}
                      onChange={(answer) =>
                        patch({
                          items: p.items.map((it, i) => (i === idx ? { ...it, answer } : it)),
                        })
                      }
                      label="Câu trả lời"
                      sectionKey="items"
                      activeSection={activeSection}
                      onSelectSection={onSelectSection}
                      multiline
                      className="mt-2.5 block text-sm leading-relaxed text-muted @md:text-base"
                    />
                  </div>
                ))}
              </div>
            </SelectableZone>
          </div>
        </div>
      );
    }

    case "cta": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";
      const isGradient = p.theme === "blue-gradient";
      const bannerClass = isSoft
        ? "border border-accent/30 bg-accent-soft text-navy"
        : isGradient
          ? "bg-gradient-to-r from-navy via-navy-light to-[#0073b5] text-white"
          : "bg-navy text-white";
      const secondaryBtnClass = isSoft
        ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/25 bg-white px-5 py-2.5 text-base font-semibold text-navy"
        : "btn-ghost";

      return (
        <div className={`@container ${isSoft ? "bg-white" : "bg-surface-alt"}`}>
          <div className="container-site py-10 @md:py-14">
            <div className={`rounded-3xl px-6 py-10 text-center shadow-lg @md:px-10 @md:py-14 ${bannerClass}`}>
              <div className="mx-auto max-w-3xl space-y-5">
                <div className="flex justify-center">
                  <InlineEditableText
                    as="span"
                    value={p.eyebrow}
                    onChange={(eyebrow) => patch({ eyebrow })}
                    label="Nhãn nhỏ"
                    sectionKey="eyebrow"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    className={
                      isSoft
                        ? "eyebrow-pill bg-white text-navy shadow-xs"
                        : "eyebrow-pill border border-accent/40 bg-navy-light text-accent"
                    }
                  />
                </div>

                <InlineEditableText
                  as="h2"
                  value={p.title}
                  onChange={(title) => patch({ title })}
                  label="Tiêu đề kêu gọi"
                  sectionKey="header"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  multiline
                  className="heading-section block"
                />

                <InlineEditableText
                  as="p"
                  value={p.description}
                  onChange={(description) => patch({ description })}
                  label="Mô tả ngắn"
                  sectionKey="header"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  multiline
                  className={`mx-auto block max-w-2xl text-base leading-[1.7] ${
                    isSoft ? "text-muted" : "text-slate-200"
                  }`}
                />

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <InlineEditableText
                    as="span"
                    value={p.primaryCtaLabel}
                    onChange={(primaryCtaLabel) => patch({ primaryCtaLabel })}
                    label="Nút chính"
                    sectionKey="primary_cta"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    className="btn-cta"
                  />
                  <InlineEditableText
                    as="span"
                    value={p.secondaryCtaLabel}
                    onChange={(secondaryCtaLabel) => patch({ secondaryCtaLabel })}
                    label="Nút phụ"
                    sectionKey="secondary_cta"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    placeholder="Nhãn nút phụ"
                    className={secondaryBtnClass}
                  />
                </div>

                <SelectableZone
                  label="Nút Hotline & Zalo · Bấm để bật/tắt"
                  sectionKey="contact_buttons"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                  className={`mt-6 border-t pt-6 ${isSoft ? "border-navy/10" : "border-white/15"}`}
                >
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {p.showHotline ? (
                      <span
                        className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold ${
                          isSoft ? "bg-navy text-white" : "bg-navy-light text-cta"
                        }`}
                      >
                        <Phone className="size-4 shrink-0" aria-hidden="true" />
                        Hotline: {NAP.phoneDisplay}
                      </span>
                    ) : null}
                    {p.showZalo ? (
                      <span
                        className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold ${
                          isSoft
                            ? "border border-accent bg-white text-navy"
                            : "border border-accent/60 bg-accent/20 text-white"
                        }`}
                      >
                        <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                        Chat Zalo: {NAP.phoneDisplay}
                      </span>
                    ) : null}
                    {!p.showHotline && !p.showZalo ? (
                      <span className="text-xs italic opacity-75">
                        Đang ẩn nút Hotline & Zalo — bấm để bật lại
                      </span>
                    ) : null}
                  </div>
                </SelectableZone>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case "lead_form": {
      const p = block.props;
      const patch = (next: Partial<typeof p>) =>
        onChangeBlock({ ...block, props: { ...p, ...next } });
      const isSoft = p.theme === "soft";

      return (
        <div className={`@container ${isSoft ? "bg-white" : "bg-surface-alt"}`}>
          <div className="container-site py-12 @md:py-16 @3xl:py-20">
            <div
              className={`overflow-hidden rounded-3xl p-5 shadow-lg @md:p-8 @3xl:p-12 ${
                isSoft ? "border border-line bg-surface-alt text-navy" : "bg-navy text-white"
              }`}
            >
              <div className="grid gap-8 @3xl:grid-cols-[0.95fr_1.05fr] @3xl:items-start @3xl:gap-10">
                <div className="space-y-5">
                  <div>
                    <span
                      className={`eyebrow-pill ${
                        isSoft ? "bg-accent-soft text-navy" : "bg-navy-light text-accent"
                      }`}
                    >
                      <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                      <InlineEditableText
                        as="span"
                        value={p.eyebrow}
                        onChange={(eyebrow) => patch({ eyebrow })}
                        label="Nhãn nhỏ"
                        sectionKey="header"
                        activeSection={activeSection}
                        onSelectSection={onSelectSection}
                      />
                    </span>
                  </div>

                  <InlineEditableText
                    as="h2"
                    value={p.title}
                    onChange={(title) => patch({ title })}
                    label="Tiêu đề form"
                    sectionKey="header"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    multiline
                    className="heading-section block"
                  />

                  <InlineEditableText
                    as="p"
                    value={p.description}
                    onChange={(description) => patch({ description })}
                    label="Mô tả form"
                    sectionKey="header"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                    multiline
                    className={`block text-base leading-[1.7] ${
                      isSoft ? "text-muted" : "text-slate-200"
                    }`}
                  />

                  <SelectableZone
                    label="Thẻ Hotline & hỗ trợ · Bấm để bật/tắt"
                    sectionKey="contact_card"
                    activeSection={activeSection}
                    onSelectSection={onSelectSection}
                  >
                    {p.showContactInfo ? (
                      <div
                        className={`rounded-2xl border p-5 ${
                          isSoft ? "border-line bg-white" : "border-white/10 bg-navy-light/70"
                        }`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                          Hotline & Zalo tư vấn trực tiếp
                        </p>
                        <p
                          className={`mt-2 inline-flex min-h-11 items-center gap-2.5 text-2xl font-extrabold @md:text-3xl ${
                            isSoft ? "text-navy" : "text-cta"
                          }`}
                        >
                          <Phone className="size-6 shrink-0" aria-hidden="true" />
                          {NAP.phoneDisplay}
                        </p>
                        <ul
                          className={`mt-4 space-y-2 border-t pt-4 text-sm ${
                            isSoft ? "border-line text-muted" : "border-white/10 text-slate-200"
                          }`}
                        >
                          <li className="flex items-center gap-2.5">
                            <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                            {NAP.email}
                          </li>
                          <li className="flex items-center gap-2.5">
                            <Clock className="size-4 shrink-0 text-accent" aria-hidden="true" />
                            {NAP.officeHours}
                          </li>
                          <li className="flex items-center gap-2.5">
                            <Headset className="size-4 shrink-0 text-accent" aria-hidden="true" />
                            {NAP.supportHours}
                          </li>
                        </ul>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-current/25 p-4 text-center text-xs opacity-75">
                        Đang ẩn thẻ Hotline & giờ hỗ trợ — bấm để bật lại
                      </div>
                    )}
                  </SelectableZone>
                </div>

                <SelectableZone
                  label="Cấu hình LeadForm · Bấm để chỉnh"
                  sectionKey="form_config"
                  activeSection={activeSection}
                  onSelectSection={onSelectSection}
                >
                  <div
                    className={`pointer-events-none rounded-2xl bg-white p-6 text-ink shadow-md @md:p-8 ${
                      isSoft ? "border border-line" : ""
                    }`}
                  >
                    <LeadForm
                      leadType={p.leadType}
                      sourcePage={pageSlug}
                      prefillNote={p.prefillNote}
                      submitLabel={p.submitLabel.trim() || undefined}
                    />
                  </div>
                </SelectableZone>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}
