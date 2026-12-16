import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Sản phẩm" };

export default function SanPhamPage() {
  return (
    <ComingSoonPage
      title="Trọn bộ thiết bị rửa xe tự phục vụ"
      description="Danh mục 6 nhóm sản phẩm (BlinkPay v1/v1.2/v2, máy rửa cao áp, bọt tuyết, máy nén khí, máy hút bụi, phụ kiện) sẽ được hiển thị đầy đủ ở chặng tiếp theo."
    />
  );
}
