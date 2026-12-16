import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Bài viết" };

export default function BaiVietPage() {
  return (
    <ComingSoonPage
      title="Kiến thức & Tin tức vận hành"
      description="Các bài hướng dẫn đầu tư, lắp đặt và tối ưu doanh thu điểm rửa xe tự phục vụ sẽ ra mắt ở chặng tiếp theo."
    />
  );
}
