import type { ReactNode } from "react";

type SectionGateProps = {
  /** Hiển thị trên máy tính (>= 1024px). */
  showDesktop?: boolean;
  /** Hiển thị trên di động/máy tính bảng (< 1024px). */
  showMobile?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Bọc từng khối nội dung để bật/tắt độc lập theo thiết bị.
 * Dùng CSS (không dùng JS) để không gây lệch hydration và giữ trang tĩnh.
 */
export default function SectionGate({
  showDesktop = true,
  showMobile = true,
  id,
  className = "",
  children,
}: SectionGateProps) {
  if (!showDesktop && !showMobile) return null;

  const visibility =
    showDesktop && showMobile ? "" : showDesktop ? "hidden lg:block" : "lg:hidden";

  const anchorOffset = id ? "scroll-mt-20 lg:scroll-mt-24" : "";

  return (
    <section id={id} className={`${visibility} ${anchorOffset} ${className}`.trim()}>
      {children}
    </section>
  );
}
