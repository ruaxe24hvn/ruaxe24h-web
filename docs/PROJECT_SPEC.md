# PROJECT_SPEC — ruaxe24h.vn

> Nguồn sự thật duy nhất (Single Source of Truth) cho mọi chặng phát triển. Khi dữ liệu thay đổi, cập nhật tệp này trước, sau đó đồng bộ `src/lib/default-data.ts`.

## 1. Thương hiệu
- Tên hiển thị: **Rửa xe 24h by EZ Wash**
- BlinkPay: thiết bị và đối tác công nghệ thanh toán QR (không phải tên thương hiệu chính).
- Logo chính: `public/images/logo-ruaxe24h.jpg` (nền Navy, chữ Cam). Logo phụ: `public/images/logo-ezwash.png`.
- Tên miền: https://ruaxe24h.vn

## 2. Pháp nhân
| Mục | Giá trị |
|---|---|
| Tên công ty | Công ty TNHH EZ Wash |
| Mã số thuế | 0319797485 |
| Địa chỉ | Số 60, đường số 37, KĐT An Phú An Khánh, Phường Bình Trưng, TP. Hồ Chí Minh |
| Google Maps | https://maps.app.goo.gl/xaEWENpeZ6WdvzGW8 |

## 3. Ngân hàng
- Ngân hàng: **MB Bank** · STK: **66889959568** · Chủ TK: **Công ty TNHH EZ Wash**

## 4. Liên hệ (thống nhất toàn site)
- Hotline & Zalo: **0818.050.721** — `tel:0818050721` · `https://zalo.me/0818050721`
- Email: **info@ezwash.vn**
- Giờ làm việc: Giờ hành chính 08:00 – 17:30 (Thứ 2 – Thứ 7) · Hỗ trợ kỹ thuật 24/7
- **Không dùng bất kỳ số điện thoại / email cũ nào khác.**

### Trang Liên hệ (`/lien-he`)
- 4 bộ phận: Kinh doanh · Kỹ thuật & lắp đặt · Hỗ trợ khách hàng · Hợp tác
- 3 đại diện khu vực: Nguyễn Phú · Nguyễn Đức · Lý Duy
- Tạm thời tất cả dùng thông tin liên hệ chung ở trên.

## 5. Hệ màu & Font
| Vai trò | Mã màu |
|---|---|
| Navy chủ đạo | `#08243E` (nhạt `#103457`) |
| Cam CTA | `#F27121` (hover `#E46719`, chuẩn hóa WCAG AA từ `#D95D12`) |
| Xanh dương nhấn phụ | `#0095E8` (nền nhạt `#E6F5FE`) |
| Nền sáng | `#FFFFFF`, `#F8FAFC` |

- Font duy nhất: **Be Vietnam Pro**. Chi tiết quy tắc: `docs/DESIGN_SYSTEM.md`.

## 6. Chỉ số Hero
15.000+ giao dịch/tháng · 100+ thiết bị hoạt động · 60+ điểm vận hành

## 7. Bảng giá minh bạch
| Hạng mục | Giá |
|---|---|
| Bộ quét QR | từ 5.000.000 đ / máy |
| Phí duy trì | 50.000 đ / tháng |
| Phí giao dịch | 0,8% |

## 8. Trọn bộ hệ thống rửa xe tự phục vụ (6 nhóm)
1. Bộ điều khiển hệ thống rửa xe tự phục vụ — BlinkPay v1, v1.2, v2
2. Máy rửa xe cao áp — 1 pha / 3 pha
3. Bộ tạo bọt tuyết
4. Máy nén khí
5. Máy hút bụi
6. Phụ kiện lắp đặt

## 9. Chính sách
- **Giao & lắp đặt:** 3–5 ngày toàn quốc; miễn phí nội thành TP.HCM & Hà Nội.
- **Dòng tiền:** tiền khách quét QR về thẳng tài khoản ngân hàng của chủ điểm rửa xe ngay lập tức.
- **Thanh toán:** đặt cọc 30% (70% còn lại sau nghiệm thu) hoặc trả trước 100% có ưu đãi.
- **Bảo hành:** BlinkPay 12 tháng; sản phẩm khác 6 tháng; 1 đổi 1 khi lỗi kỹ thuật.

## 10. Kiến trúc nền tảng
- Next.js App Router (TypeScript, Tailwind CSS) triển khai trên **Vercel**.
- **Cloudinary** lưu trữ và tối ưu hình ảnh (`next-cloudinary`).
- **Supabase Mức 2** (kết nối từ Chặng 2):
  - `/admin` quản trị trực quan.
  - Bật/tắt độc lập từng khối nội dung cho máy tính (`show_desktop`) và di động (`show_mobile`).
  - Gửi thông báo Lead về Telegram + Email (Resend).
  - Tự ẩn link mạng xã hội và khối Video khi chưa có dữ liệu.

## 11. Lộ trình
- **Chặng 1 (hiện tại):** khung dự án, Design System, layout (Header, Footer, nút nổi), trang chủ xem thử. Chưa kết nối Supabase.
- Các chặng sau: Supabase + `/admin`, trang con, form Lead, Cloudinary.
