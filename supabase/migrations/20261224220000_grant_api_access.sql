-- Cấp quyền truy cập bảng cho API (vai trò anon và authenticated).
-- Các bảng đã có RLS policy nhưng thiếu GRANT nên mọi thao tác đọc/ghi báo lỗi 42501.
--
-- QUAN TRỌNG: policy hiện tại coi MỌI tài khoản đã đăng nhập là admin. Phải tắt
-- "Allow new users to sign up" trong Supabase Authentication trước khi chạy file này.

begin;

grant usage on schema public to anon, authenticated;

-- Khách truy cập và tài khoản web không cần các quyền này.
revoke truncate, references, trigger on table
  public.site_settings, public.page_sections, public.products,
  public.pricing_packages, public.pricing_addons, public.posts,
  public.stations, public.reviews, public.videos, public.faqs, public.leads
from anon, authenticated;

-- Khách: chỉ đọc nội dung công khai (RLS lọc tiếp bài nháp, mục đã ẩn).
grant select on table
  public.site_settings, public.page_sections, public.products,
  public.pricing_packages, public.pricing_addons, public.posts,
  public.stations, public.reviews, public.videos, public.faqs
to anon;

-- Khách: chỉ gửi được form tư vấn, không đọc được danh sách khách hàng.
grant insert on table public.leads to anon;

-- Tài khoản đăng nhập /admin: quản lý toàn bộ nội dung.
grant select, insert, update, delete on table
  public.site_settings, public.page_sections, public.products,
  public.pricing_packages, public.pricing_addons, public.posts,
  public.stations, public.reviews, public.videos, public.faqs, public.leads
to authenticated;

commit;
