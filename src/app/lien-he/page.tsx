import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Liên hệ" };

export default function LienHePage() {
  return (
    <ComingSoonPage
      title="Liên hệ tư vấn & lắp đặt"
      description="Biểu mẫu đăng ký tư vấn, 4 bộ phận hỗ trợ và 3 đại diện khu vực sẽ được kích hoạt cùng hệ thống gửi Lead ở chặng tiếp theo. Hiện tại bạn có thể gọi trực tiếp Hotline 0818.050.721."
    />
  );
}
