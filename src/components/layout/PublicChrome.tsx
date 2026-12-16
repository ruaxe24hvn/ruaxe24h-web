"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Ẩn Header/Footer/Nút nổi của trang công khai khi đang mở khu vực /admin. */
export default function PublicChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
