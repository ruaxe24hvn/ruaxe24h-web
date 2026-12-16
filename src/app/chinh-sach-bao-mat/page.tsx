import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

export default function ChinhSachBaoMatPage() {
  return (
    <ComingSoonPage
      title="Chính sách bảo mật thông tin"
      description="Công ty TNHH EZ Wash cam kết bảo mật thông tin khách hàng và chỉ sử dụng để tư vấn, lắp đặt và hỗ trợ kỹ thuật. Nội dung chi tiết sẽ được hoàn thiện ở chặng tiếp theo."
    />
  );
}
