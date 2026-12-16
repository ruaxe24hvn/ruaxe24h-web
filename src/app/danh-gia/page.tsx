import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Đánh giá" };

export default function DanhGiaPage() {
  return (
    <ComingSoonPage
      title="Đánh giá từ chủ điểm rửa xe"
      description="Phản hồi thực tế và hình ảnh công trình đã bàn giao sẽ được cập nhật đầy đủ ở chặng tiếp theo."
    />
  );
}
