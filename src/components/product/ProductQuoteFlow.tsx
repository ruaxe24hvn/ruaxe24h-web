"use client";

import { useState, type ReactNode } from "react";
import SectionGate from "@/components/layout/SectionGate";
import ProductConfigurator, { type SelectedQuoteConfig } from "@/components/product/ProductConfigurator";
import LeadBanner from "@/components/shared/LeadBanner";
import type { PageSectionRow, PricingAddon, PricingPackage } from "@/types/database";

export interface ProductQuoteFlowProps {
  configuratorSection?: PageSectionRow;
  quoteFormSection?: PageSectionRow;
  packages: readonly PricingPackage[];
  addons: readonly PricingAddon[];
  phoneDisplay: string;
  email: string;
  officeHours: string;
  supportHours: string;
  middleSlot: ReactNode;
}

/** Kết nối khối Chọn cấu hình (Khối 3) với Form báo giá (Khối 10) mà vẫn giữ các khối giữa là Server Component. */
export default function ProductQuoteFlow({
  configuratorSection,
  quoteFormSection,
  packages,
  addons,
  phoneDisplay,
  email,
  officeHours,
  supportHours,
  middleSlot,
}: ProductQuoteFlowProps) {
  const [quoteConfig, setQuoteConfig] = useState<SelectedQuoteConfig | null>(null);

  function handleApplyConfig(config: SelectedQuoteConfig) {
    setQuoteConfig(config);
    document.getElementById("bao-gia")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <SectionGate
        id="cau-hinh"
        showDesktop={configuratorSection?.show_desktop}
        showMobile={configuratorSection?.show_mobile}
      >
        <ProductConfigurator
          packages={packages}
          addons={addons}
          onApplyConfig={handleApplyConfig}
        />
      </SectionGate>

      {middleSlot}

      <SectionGate
        id="bao-gia"
        showDesktop={quoteFormSection?.show_desktop}
        showMobile={quoteFormSection?.show_mobile}
      >
        <LeadBanner
          eyebrow="Báo giá cấu hình BlinkPay"
          title="NHẬN BÁO GIÁ CHI TIẾT & LỊCH LẮP ĐẶT"
          description="Cấu hình bạn vừa chọn đã sẵn sàng. Gửi thông tin để nhận bảng báo giá trọn gói, phương án đấu nối máy 1 pha/3 pha và ưu đãi thanh toán."
          leadType="quote"
          sourcePage="/san-pham"
          phoneDisplay={phoneDisplay}
          email={email}
          officeHours={officeHours}
          supportHours={supportHours}
          prefillNote={quoteConfig?.note ?? ""}
          payload={quoteConfig?.payload ?? null}
          submitLabel="Gửi yêu cầu báo giá chi tiết"
        />
      </SectionGate>
    </>
  );
}
