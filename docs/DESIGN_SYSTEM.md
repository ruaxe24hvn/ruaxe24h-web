# DESIGN_SYSTEM — Rửa xe 24h by EZ Wash

Nguồn: `ui-ux-pro-max` (style *Social Proof-Focused*, B2B, WCAG AA) + `vercel-react-best-practices`, ghi đè bằng màu/font thương hiệu trong `PROJECT_SPEC.md`. Token cấu hình tại `src/app/globals.css` (`@theme`).

## Màu (token Tailwind)
| Token | Hex | Dùng cho |
|---|---|---|
| `navy` | #08243E | Header/Hero/Footer, chữ tiêu đề, chữ trên nút cam |
| `navy-light` | #103457 | Thẻ trên nền navy, viền tối |
| `cta` | #F27121 | Nút chính, điểm nhấn trên nền navy |
| `cta-hover` | #E46719 | Trạng thái hover của nút chính (điều chỉnh từ #D95D12 để đạt AA) |
| `accent` | #0095E8 | Icon, viền, gạch chân, chữ nhấn trên nền navy |
| `accent-soft` | #E6F5FE | Nền nhạt cho badge/khối thông tin |
| `surface` / `surface-alt` | #FFFFFF / #F8FAFC | Nền trang / nền khối xen kẽ |
| `ink` / `muted` | #0F172A / #475569 | Chữ thân / chữ phụ (tối thiểu slate-600) |

## Tương phản (WCAG 2.2)
| Cặp màu | Tỉ lệ | Kết luận |
|---|---|---|
| Trắng trên navy | 15.8:1 | AAA |
| Cam trên navy (chữ) | 5.4:1 | AA |
| Navy trên cam (chữ nút) | 5.4:1 | AA — **chữ nút cam luôn màu navy** |
| Navy trên cam hover (#E46719) | 4.7:1 | AA cho cả chữ thường 16px |
| Accent trên navy | 4.9:1 | AA |
| Trắng trên cam | 2.9:1 | **Cấm** dùng |
| Accent trên trắng (chữ) | 3.3:1 | **Cấm** cho chữ thân, chỉ dùng icon/viền |

## Typography
- Font duy nhất **Be Vietnam Pro** (`next/font/google`, subset `vietnamese` + `latin`, `display: swap`).
- Cỡ: H1 `text-3xl md:text-5xl font-extrabold`, H2 `text-2xl md:text-4xl font-bold`, thân `text-base leading-relaxed`, tối thiểu 14px.

## Bố cục & khoảng cách
- Container `max-w-7xl mx-auto px-4 md:px-6`; khối `py-14 md:py-20`.
- Responsive kiểm tra tại 375 / 768 / 1024 / 1440px, không cuộn ngang.
- Điểm chia máy tính/di động cho `SectionGate`: `lg` (1024px).
- Bo góc: thẻ `rounded-2xl`, nút `rounded-xl`; bóng `shadow-sm` → `hover:shadow-md`.

## Tương tác
- Mọi nút/link chạm trên di động: **tối thiểu 44×44px** (`min-h-11 min-w-11`).
- `cursor-pointer`, chuyển màu `transition-colors duration-200`; hover không dùng `scale` (tránh xô lệch bố cục).
- Focus nhìn thấy rõ: `focus-visible:outline-2 outline-offset-2 outline-accent`.
- Tôn trọng `prefers-reduced-motion` (tắt animation/transition).

## Icon & hình ảnh
- **Chỉ dùng `lucide-react`**, kích thước 20/24px, `aria-hidden` khi đi kèm chữ. **Cấm emoji** trong UI và nội dung.
- Ảnh qua `next/image` (sau này Cloudinary), luôn có `alt`; logo Header dùng `priority`.

## Thành phần cốt lõi
- `.btn-cta`: nền cam, chữ navy đậm, hover cam đậm. `.btn-ghost`: viền trắng/navy, nền trong suốt.
- Header dính đầu trang (`sticky top-0`), Drawer di động có `aria-expanded`, đóng bằng Esc/nhấn link.
- FloatingActions: 3 nút tròn 48px (Gọi, Zalo, Maps) góc phải dưới, có `aria-label`.

## Hiệu năng (vercel-react-best-practices)
- Server Component mặc định; `"use client"` chỉ cho Header (menu active + Drawer).
- Import icon trực tiếp từ `lucide-react` (tree-shaking), không tạo barrel file.
- Dữ liệu tĩnh hoist ở cấp module (`default-data.ts`); dùng ternary thay `&&` khi render có điều kiện.
- Không chặn render bởi script bên thứ ba; JSON-LD nhúng tĩnh trong `layout.tsx`.

## Anti-pattern cần tránh
- Điều hướng phức tạp, ẩn thông tin liên hệ, chữ xám nhạt hơn slate-600, nút nhỏ hơn 44px, emoji.
