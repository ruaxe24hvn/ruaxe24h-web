import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";
import { POLICIES } from "@/lib/default-data";

export const metadata: Metadata = { title: "Chính sách bảo hành" };

export default function ChinhSachBaoHanhPage() {
  return (
    <ComingSoonPage
      title="Chính sách bảo hành"
      description={`${POLICIES.warranty} ${POLICIES.delivery}`}
    />
  );
}
