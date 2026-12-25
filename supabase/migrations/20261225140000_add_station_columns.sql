-- Thêm các cột mà form "Điểm vận hành" trong /admin cần nhưng bảng stations chưa có.
-- Thiếu is_active nên tick "Hiển thị trên website" không được lưu và trang chủ không đọc được điểm nào.
-- Không xóa dữ liệu, chạy lại nhiều lần vẫn an toàn.

begin;

alter table public.stations
  add column if not exists is_active boolean not null default true,
  add column if not exists bays_count integer,
  add column if not exists district text,
  add column if not exists maps_url text,
  add column if not exists phone text,
  add column if not exists status text,
  add column if not exists created_at timestamptz not null default now();

-- Số khoang trước đây nằm ở machine_count.
update public.stations set bays_count = machine_count where bays_count is null;

-- Form admin không gửi hai cột cũ này nên phải cho phép để trống.
alter table public.stations
  alter column machine_count drop not null,
  alter column owner_quote drop not null;

-- Khách chỉ đọc được điểm đang bật hiển thị; admin vẫn thấy tất cả qua policy "Admin all stations".
drop policy if exists "Public read stations" on public.stations;
create policy "Public read stations" on public.stations
  for select using (is_active = true);

commit;

-- Báo cho API đọc lại danh sách cột.
notify pgrst, 'reload schema';
