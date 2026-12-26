import type { ReactNode } from "react";
import SectionGate from "@/components/layout/SectionGate";
import CtaBlock from "@/lib/studio/blocks/CtaBlock";
import FaqBlock from "@/lib/studio/blocks/FaqBlock";
import FeatureGridBlock from "@/lib/studio/blocks/FeatureGridBlock";
import HeroBlock from "@/lib/studio/blocks/HeroBlock";
import LeadFormBlock from "@/lib/studio/blocks/LeadFormBlock";
import MediaTextBlock from "@/lib/studio/blocks/MediaTextBlock";
import PricingBlock from "@/lib/studio/blocks/PricingBlock";
import ProcessStepsBlock from "@/lib/studio/blocks/ProcessStepsBlock";
import { renderSystemSection } from "@/lib/studio/render-system-section";
import type { StudioBlock } from "@/lib/studio/schema";
import {
  SYSTEM_SECTION_META,
  type StudioSystemData,
} from "@/lib/studio/system-sections";

export interface StudioRendererProps {
  blocks: readonly StudioBlock[];
  pageSlug?: string;
  disableJsonLd?: boolean;
  systemData?: StudioSystemData;
  /** Wrapper tùy chọn cho Canvas Admin (chọn khối, highlight, thanh thao tác nổi). */
  renderBlockWrapper?: (block: StudioBlock, index: number, content: ReactNode) => ReactNode;
}

function renderSingleBlock(
  block: StudioBlock,
  pageSlug: string,
  disableJsonLd: boolean,
  systemData?: StudioSystemData,
): ReactNode {
  switch (block.type) {
    case "hero":
      return <HeroBlock block={block} />;
    case "media_text":
      return <MediaTextBlock block={block} />;
    case "feature_grid":
      return <FeatureGridBlock block={block} />;
    case "pricing":
      return <PricingBlock block={block} />;
    case "process_steps":
      return <ProcessStepsBlock block={block} />;
    case "faq":
      return <FaqBlock block={block} disableJsonLd={disableJsonLd} />;
    case "cta":
      return <CtaBlock block={block} />;
    case "lead_form":
      return <LeadFormBlock block={block} pageSlug={pageSlug} />;
    case "system_section":
      if (!systemData) return null;
      return renderSystemSection(block, systemData, { disableJsonLd });
  }
}

/**
 * Bộ render dùng chung cho cả trang công khai (Server Component) và bản Xem trước.
 * Hỗ trợ xen kẽ cả `system_section` (giao diện gốc của `/` & `/san-pham`) và 8 block tự do.
 */
export default function StudioRenderer({
  blocks,
  pageSlug = "/",
  disableJsonLd = false,
  systemData,
  renderBlockWrapper,
}: StudioRendererProps) {
  return (
    <>
      {blocks.map((block, index) => {
        const inner = renderSingleBlock(block, pageSlug, disableJsonLd, systemData);
        if (!inner) return null;

        const anchorId =
          block.type === "system_section"
            ? SYSTEM_SECTION_META[block.props.sectionKey].anchorId
            : undefined;

        if (renderBlockWrapper) {
          const gatedForCanvas = (
            <SectionGate id={anchorId} showDesktop showMobile>
              {inner}
            </SectionGate>
          );
          return (
            <div key={block.id}>
              {renderBlockWrapper(block, index, gatedForCanvas)}
            </div>
          );
        }

        return (
          <SectionGate
            key={block.id}
            id={anchorId}
            showDesktop={block.visibleDesktop}
            showMobile={block.visibleMobile}
          >
            {inner}
          </SectionGate>
        );
      })}
    </>
  );
}
