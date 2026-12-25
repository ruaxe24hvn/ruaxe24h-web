-- Tọa độ điểm rửa xe, lấy từ link Google Maps hoặc nhập tay trong /admin. Để trống = ghim theo địa chỉ.
-- Không thay đổi dữ liệu có sẵn, chạy lại nhiều lần vẫn an toàn.

alter table public.stations
  add column if not exists lat double precision,
  add column if not exists lng double precision;

-- Báo cho API đọc lại danh sách cột.
notify pgrst, 'reload schema';
