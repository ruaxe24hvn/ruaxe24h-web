import type { Metadata } from "next";
import ComingSoonPage from "@/components/layout/ComingSoonPage";

export const metadata: Metadata = { title: "Cửa hàng" };

export default function CuaHangPage() {
  return (
    <ComingSoonPage
      title="Hệ thống điểm vận hành Rửa xe 24h"
      description="Danh sách 60+ điểm rửa xe tự phục vụ đang hoạt động trên toàn quốc sẽ được cập nhật ở chặng tiếp theo."
    />
  );
}
