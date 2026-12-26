import { NAP } from "@/lib/default-data";
import { getBlockDisplayMeta } from "@/lib/studio/registry";
import type { StudioBlock } from "@/lib/studio/schema";

export type StudioAuditLevel = "pass" | "warning" | "error";

export interface StudioAuditItem {
  id: string;
  level: StudioAuditLevel;
  label: string;
  detail: string;
  blockId?: string;
}

export interface StudioAuditResult {
  passed: boolean;
  hasErrors: boolean;
  hasWarnings: boolean;
  items: StudioAuditItem[];
}

export interface StudioAuditInput {
  seoTitle: string;
  seoDescription: string;
  isIndexable: boolean;
  blocks: readonly StudioBlock[];
}

const PLACEHOLDER_RE = /\[[^\]]{1,60}\]/;

const LEGACY_CONTACT_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: "058.995.9568", regex: /058[.\s-]?995[.\s-]?9568/i },
  { label: "0961 464 483", regex: /0961[.\s-]?464[.\s-]?483/i },
  { label: "Ruaxe24h.vn@gmail.com", regex: /ruaxe24h\.vn@gmail\.com/i },
];

const SYSTEM_IMAGE_ALT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["heroImage", "heroImageAlt"],
  ["singleImage", "singleImageAlt"],
  ["chainImage", "chainImageAlt"],
  ["featuredImage", "featuredImageAlt"],
];

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    if (value.trim()) out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value as Record<string, unknown>)) {
      collectStrings(v, out);
    }
  }
}

/** Kiểm tra nhanh SEO, dữ liệu sạch và khả năng lập chỉ mục trước khi xuất bản. */
export function runPrePublishAudit(input: StudioAuditInput): StudioAuditResult {
  const items: StudioAuditItem[] = [];
  const titleLen = input.seoTitle.trim().length;
  const descLen = input.seoDescription.trim().length;

  // 1. Có ít nhất 1 block
  if (input.blocks.length === 0) {
    items.push({
      id: "blocks-empty",
      level: "error",
      label: "Nội dung trang đang trống",
      detail: "Cần thêm ít nhất 1 khối nội dung trước khi xuất bản.",
    });
  } else {
    items.push({
      id: "blocks-count",
      level: "pass",
      label: "Số lượng khối nội dung",
      detail: `Trang có ${input.blocks.length} khối sẵn sàng xuất bản.`,
    });
  }

  // 2. Độ dài SEO Title (45–65 ký tự)
  if (titleLen >= 45 && titleLen <= 65) {
    items.push({
      id: "seo-title",
      level: "pass",
      label: "Độ dài SEO Title đạt chuẩn",
      detail: `${titleLen} ký tự (khuyến nghị 45–65 ký tự).`,
    });
  } else {
    items.push({
      id: "seo-title",
      level: "warning",
      label: "Độ dài SEO Title chưa tối ưu",
      detail: `Hiện có ${titleLen} ký tự. Khuyến nghị 45–65 ký tự để hiển thị đẹp trên Google.`,
    });
  }

  // 3. Độ dài SEO Description (120–160 ký tự)
  if (descLen >= 120 && descLen <= 160) {
    items.push({
      id: "seo-desc",
      level: "pass",
      label: "Độ dài SEO Description đạt chuẩn",
      detail: `${descLen} ký tự (khuyến nghị 120–160 ký tự).`,
    });
  } else {
    items.push({
      id: "seo-desc",
      level: "warning",
      label: "Độ dài SEO Description chưa tối ưu",
      detail: `Hiện có ${descLen} ký tự. Khuyến nghị 120–160 ký tự.`,
    });
  }

  // 4. Ảnh thiếu alt
  const missingAltBlocks: StudioBlock[] = [];
  for (const block of input.blocks) {
    if (block.type === "hero" || block.type === "media_text") {
      if (block.props.imagePublicId.trim() && !block.props.imageAlt.trim()) {
        missingAltBlocks.push(block);
      }
    } else if (block.type === "system_section") {
      const ov = block.props.overrides;
      let missing = false;
      for (const [imgKey, altKey] of SYSTEM_IMAGE_ALT_PAIRS) {
        const imgVal = ov[imgKey];
        const altVal = ov[altKey];
        if (typeof imgVal === "string" && imgVal.trim() && !(typeof altVal === "string" && altVal.trim())) {
          missing = true;
          break;
        }
      }
      if (!missing) {
        for (const val of Object.values(ov)) {
          if (!Array.isArray(val)) continue;
          for (const item of val) {
            if (item && typeof item === "object") {
              const imgVal = (item as Record<string, unknown>).image;
              const altVal = (item as Record<string, unknown>).imageAlt;
              if (
                typeof imgVal === "string" &&
                imgVal.trim() &&
                !(typeof altVal === "string" && altVal.trim())
              ) {
                missing = true;
                break;
              }
            }
          }
          if (missing) break;
        }
      }
      if (missing) {
        missingAltBlocks.push(block);
      }
    }
  }
  if (missingAltBlocks.length === 0) {
    items.push({
      id: "image-alt",
      level: "pass",
      label: "Mô tả ảnh (Alt SEO)",
      detail: "Tất cả hình ảnh đã gắn đều có thuộc tính alt.",
    });
  } else {
    for (const blk of missingAltBlocks) {
      const meta = getBlockDisplayMeta(blk);
      items.push({
        id: `image-alt-${blk.id}`,
        level: "warning",
        label: `Thiếu mô tả ảnh (alt) tại "${meta.label}"`,
        detail: "Bấm vào dòng này để mở khối và bổ sung mô tả ảnh chuẩn SEO.",
        blockId: blk.id,
      });
    }
  }

  // 5. Chữ giữ chỗ [...]
  let placeholderHits = 0;
  const seoFields = [input.seoTitle, input.seoDescription];
  for (const field of seoFields) {
    const match = PLACEHOLDER_RE.exec(field);
    if (match) {
      placeholderHits += 1;
      items.push({
        id: `placeholder-seo-${placeholderHits}`,
        level: "error",
        label: "Phát hiện chữ giữ chỗ trong thông tin SEO",
        detail: `Tìm thấy đoạn "${match[0]}". Vui lòng thay bằng nội dung thực tế.`,
      });
    }
  }

  for (const blk of input.blocks) {
    const strings: string[] = [];
    collectStrings(blk.type === "system_section" ? blk.props.overrides : blk.props, strings);
    const hit = strings.map((s) => PLACEHOLDER_RE.exec(s)).find(Boolean);
    if (hit) {
      placeholderHits += 1;
      const meta = getBlockDisplayMeta(blk);
      items.push({
        id: `placeholder-${blk.id}`,
        level: "error",
        label: `Phát hiện chữ giữ chỗ tại "${meta.label}"`,
        detail: `Tìm thấy đoạn "${hit[0]}". Bấm để chỉnh sửa trước khi xuất bản.`,
        blockId: blk.id,
      });
    }
  }
  if (placeholderHits === 0) {
    items.push({
      id: "placeholder-clean",
      level: "pass",
      label: "Không có chữ giữ chỗ",
      detail: "Toàn bộ nội dung đã được thay bằng dữ liệu thật.",
    });
  }

  // 6. Số điện thoại / Email cũ
  let legacyHits = 0;
  const seoJoined = `${input.seoTitle} ${input.seoDescription}`;
  for (const pat of LEGACY_CONTACT_PATTERNS) {
    if (pat.regex.test(seoJoined)) {
      legacyHits += 1;
      items.push({
        id: `legacy-seo-${pat.label}`,
        level: "error",
        label: `Phát hiện thông tin liên hệ cũ trong SEO (${pat.label})`,
        detail: `Vui lòng cập nhật sang Hotline ${NAP.phoneDisplay} / email ${NAP.email}.`,
      });
    }
  }
  for (const blk of input.blocks) {
    const strings: string[] = [];
    collectStrings(blk.type === "system_section" ? blk.props.overrides : blk.props, strings);
    const joined = strings.join(" ");
    for (const pat of LEGACY_CONTACT_PATTERNS) {
      if (pat.regex.test(joined)) {
        legacyHits += 1;
        const meta = getBlockDisplayMeta(blk);
        items.push({
          id: `legacy-${blk.id}-${pat.label}`,
          level: "error",
          label: `Thông tin liên hệ cũ tại "${meta.label}" (${pat.label})`,
          detail: `Vui lòng thay bằng Hotline ${NAP.phoneDisplay} / email ${NAP.email}.`,
          blockId: blk.id,
        });
      }
    }
  }
  if (legacyHits === 0) {
    items.push({
      id: "legacy-clean",
      level: "pass",
      label: "Thông tin liên hệ chuẩn hóa",
      detail: "Không phát hiện số điện thoại hoặc email cũ.",
    });
  }

  // 7. Trạng thái Index Google
  if (input.isIndexable) {
    items.push({
      id: "indexable",
      level: "pass",
      label: "Cho phép Google lập chỉ mục (Index)",
      detail: "Trang công khai được bật index, follow chuẩn SEO.",
    });
  } else {
    items.push({
      id: "indexable",
      level: "warning",
      label: "Trang đang tắt Index Google (noindex)",
      detail: "Google sẽ không lập chỉ mục trang này. Chỉ giữ tắt nếu đây là trang nội bộ.",
    });
  }

  const hasErrors = items.some((i) => i.level === "error");
  const hasWarnings = items.some((i) => i.level === "warning");

  return {
    passed: !hasErrors && !hasWarnings,
    hasErrors,
    hasWarnings,
    items,
  };
}
