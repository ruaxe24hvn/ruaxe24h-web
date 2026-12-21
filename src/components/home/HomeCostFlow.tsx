"use client";

import { useState, type ReactNode } from "react";
import { ArrowDownRight, Calculator, Check } from "lucide-react";
import SectionGate from "@/components/layout/SectionGate";
import LeadBanner from "@/components/shared/LeadBanner";
import type { PageSectionRow } from "@/types/database";

export interface HomeCostFlowProps {
  costSection?: PageSectionRow;
  leadSection?: PageSectionRow;
  phoneDisplay: string;
  email: string;
  officeHours: string;
  supportHours: string;
  faqSlot: ReactNode;
}

const MACHINE_OPTIONS = ["1 máy", "2–5 máy", "Trên 5 máy"] as const;
const STATUS_OPTIONS = ["Đã có sẵn thiết bị rửa xe", "Mở mới"] as const;
const optBtn = (active: boolean) =>
  `flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-colors duration-200 ${
    active ? "border-navy bg-navy text-white" : "border-line bg-surface-alt text-navy hover:border-accent"
  }`;

export default function HomeCostFlow({
  costSection, leadSection, phoneDisplay, email, officeHours, supportHours, faqSlot,
}: HomeCostFlowProps) {
  const [machineScale, setMachineScale] = useState<string>(MACHINE_OPTIONS[0]);
  const [provinceInput, setProvinceInput] = useState("");
  const [currentMode, setCurrentMode] = useState<string>(STATUS_OPTIONS[1]);
  const [prefill, setPrefill] = useState<{ note: string; province: string; payload: Record<string, unknown> | null }>({
    note: "", province: "", payload: null,
  });

  function handleApplyEstimate() {
    const cleanProvince = provinceInput.trim();
    const note = [
      `Quy mô dự kiến: ${machineScale}`,
      cleanProvince ? `Khu vực lắp đặt: ${cleanProvince}` : null,
      `Tình trạng hiện tại: ${currentMode}`,
      "Mong muốn nhận dự toán chi phí lắp đặt bộ điều khiển QR BlinkPay.",
    ].filter(Boolean).join(" | ");

    setPrefill({
      note,
      province: cleanProvince,
      payload: { source: "home_cost_estimator", machineScale, province: cleanProvince || "Chưa nhập", currentMode },
    });
    document.getElementById("tu-van")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <SectionGate
        id="tinh-chi-phi"
        showDesktop={costSection?.show_desktop}
        showMobile={costSection?.show_mobile}
        className="bg-surface-alt py-14 md:py-20"
      >
        <div className="container-site">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-bold uppercase leading-snug tracking-[0.06em] text-navy">
              <Calculator className="size-4 shrink-0 text-accent" aria-hidden="true" />
              Dự toán nhanh trong 30 giây
            </p>
            <h2 className="mt-4 font-display text-2xl font-extrabold uppercase leading-[1.35] tracking-normal text-navy md:text-4xl md:leading-[1.3]">
              TÍNH CHI PHÍ CHO ĐIỂM RỬA XE CỦA BẠN
            </h2>
            <p className="mt-4 text-base leading-[1.7] text-muted">
              Chọn 3 thông tin bên dưới để hệ thống điền sẵn yêu cầu và nhận báo giá sát thực tế nhất.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-4xl space-y-7 rounded-3xl border border-line bg-white p-6 shadow-sm md:mt-12 md:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Bước 01 · Số lượng máy rửa xe</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {MACHINE_OPTIONS.map((opt) => (
                  <button key={opt} type="button" onClick={() => setMachineScale(opt)} aria-pressed={machineScale === opt} className={optBtn(machineScale === opt)}>
                    {machineScale === opt ? <Check className="size-4 text-cta" aria-hidden="true" /> : null}
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="estimator-province" className="block text-xs font-bold uppercase tracking-wider text-muted">
                Bước 02 · Tỉnh / Thành phố dự kiến lắp đặt
              </label>
              <input
                id="estimator-province"
                type="text"
                value={provinceInput}
                onChange={(e) => setProvinceInput(e.target.value)}
                placeholder="Ví dụ: TP. Hồ Chí Minh, Hà Nội, Bình Dương, Đà Nẵng..."
                className="mt-3 min-h-12 w-full rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink placeholder:text-slate-500 focus:border-accent focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Bước 03 · Tình trạng hiện tại</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {STATUS_OPTIONS.map((opt) => (
                  <button key={opt} type="button" onClick={() => setCurrentMode(opt)} aria-pressed={currentMode === opt} className={optBtn(currentMode === opt)}>
                    {currentMode === opt ? <Check className="size-4 text-cta" aria-hidden="true" /> : null}
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
              <p className="text-sm text-muted">
                Đang chọn: <strong className="text-navy">{machineScale}</strong> · <strong className="text-navy">{currentMode}</strong>
                {provinceInput.trim() ? ` · ${provinceInput.trim()}` : ""}
              </p>
              <button type="button" onClick={handleApplyEstimate} className="btn-cta w-full sm:w-auto">
                Nhận dự toán chi phí ngay
                <ArrowDownRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </SectionGate>

      {faqSlot}

      <SectionGate id="tu-van" showDesktop={leadSection?.show_desktop} showMobile={leadSection?.show_mobile}>
        <LeadBanner
          eyebrow="Tư vấn & khảo sát miễn phí"
          title="NHẬN PHƯƠNG ÁN LẮP ĐẶT CHO ĐIỂM RỬA XE CỦA BẠN"
          description="Để lại thông tin, đội ngũ kỹ thuật Rửa xe 24h by EZ Wash sẽ liên hệ tư vấn cấu hình phù hợp nhất với mặt bằng và số lượng máy của bạn."
          leadType="consultation" sourcePage="/"
          phoneDisplay={phoneDisplay} email={email} officeHours={officeHours} supportHours={supportHours}
          prefillNote={prefill.note} prefillProvince={prefill.province} payload={prefill.payload}
        />
      </SectionGate>
    </>
  );
}
