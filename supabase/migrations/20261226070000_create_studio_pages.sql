-- Migration hợp nhất duy nhất cho EZ Wash Studio Canvas (/admin/site-builder):
-- tạo 2 bảng, index, RLS, cấp quyền anon/authenticated/service_role (fix 42501)
-- và seed đủ 8 trang hệ thống ở trạng thái 'draft' (published_blocks = null).
-- Không thay đổi 11 bảng dữ liệu gốc. An toàn chạy lại nhiều lần (idempotent),
-- kể cả trên DB mới hoặc DB đã chạy bản cũ trước đó.

begin;

create table if not exists public.studio_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  page_type text not null default 'custom' check (page_type in ('system', 'custom')),
  seo_title text,
  seo_description text,
  og_image text,
  is_indexable boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published')),
  draft_blocks jsonb not null default '[]'::jsonb,
  published_blocks jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.studio_page_revisions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.studio_pages(id) on delete cascade,
  blocks jsonb not null,
  note text,
  created_at timestamptz not null default now()
);

-- Index tối ưu tra cứu trang công khai theo slug, sắp xếp danh sách Studio và truy vấn/cắt tỉa 20 bản revision gần nhất.
create index if not exists idx_studio_pages_published_slug
  on public.studio_pages (slug)
  where status = 'published';

create index if not exists idx_studio_pages_type_updated
  on public.studio_pages (page_type, updated_at desc);

create index if not exists idx_studio_page_revisions_page_created
  on public.studio_page_revisions (page_id, created_at desc);

alter table public.studio_pages enable row level security;
alter table public.studio_page_revisions enable row level security;

revoke all on table public.studio_pages from public, anon, authenticated;
revoke all on table public.studio_page_revisions from public, anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;

-- Khách truy cập công khai chỉ được đọc các trang đã xuất bản.
grant select on table public.studio_pages to anon;

-- Quản trị viên đã xác thực và Supabase Admin Client (service_role) toàn quyền thao tác trang Studio và lịch sử phiên bản.
grant select, insert, update, delete on table public.studio_pages to authenticated, service_role;
grant select, insert, update, delete on table public.studio_page_revisions to authenticated, service_role;

drop policy if exists "Public read published studio pages" on public.studio_pages;
create policy "Public read published studio pages" on public.studio_pages
  for select
  to anon
  using (status = 'published');

drop policy if exists "Authenticated manage studio pages" on public.studio_pages;
create policy "Authenticated manage studio pages" on public.studio_pages
  for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "Authenticated manage studio page revisions" on public.studio_page_revisions;
create policy "Authenticated manage studio page revisions" on public.studio_page_revisions
  for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

-- Seed đủ 8 trang hệ thống ở trạng thái 'draft' (published_blocks = null) để mặc định web vẫn chạy nguyên 100% code gốc.
insert into public.studio_pages (
  slug,
  title,
  page_type,
  seo_title,
  seo_description,
  is_indexable,
  status,
  draft_blocks,
  published_blocks
)
values
  (
    '/',
    'Trang chủ',
    'system',
    'Rửa xe 24h by EZ Wash | Giải pháp rửa xe tự phục vụ thanh toán QR',
    'Hệ thống quản lý rửa xe tự phục vụ BlinkPay: khách tự quét mã QR, tiền về thẳng tài khoản chủ điểm rửa xe, theo dõi doanh thu từ xa 24/7.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/san-pham',
    'Sản phẩm',
    'system',
    'Bộ điều khiển BlinkPay thanh toán QR cho máy rửa xe | Rửa xe 24h',
    'Thiết bị BlinkPay gắn trực tiếp lên máy rửa xe 1 pha hoặc 3 pha, giao và lắp đặt toàn quốc 3–5 ngày, bảo hành 12 tháng.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/cua-hang',
    'Cửa hàng thiết bị',
    'system',
    'Cửa hàng thiết bị và phụ kiện rửa xe tự phục vụ | Rửa xe 24h by EZ Wash',
    'Cửa hàng thiết bị chính hãng BlinkPay & EZ Wash: bộ quét mã QR, máy cao áp, bình bọt tuyết, phụ kiện lắp đặt và linh kiện thay thế. Bảo hành 12/6 tháng 1 đổi 1.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/bai-viet',
    'Bài viết & Kiến thức',
    'system',
    'Bài viết & Cẩm nang vận hành điểm rửa xe tự phục vụ | Rửa xe 24h by EZ Wash',
    'Kiến thức thực tế về đầu tư điểm rửa xe tự phục vụ 24/7, lắp đặt thanh toán QR BlinkPay, tối ưu chi phí và quản lý doanh thu từ xa.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/danh-gia',
    'Đánh giá khách hàng',
    'system',
    'Đánh giá khách hàng & Điểm rửa xe vận hành thực tế | Rửa xe 24h by EZ Wash',
    'Phản hồi thực tế từ các chủ điểm rửa xe tự phục vụ sử dụng hệ thống thanh toán QR BlinkPay, điểm tiêu biểu và đánh giá Google Maps.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/lien-he',
    'Liên hệ & Báo giá',
    'system',
    'Liên hệ tư vấn & lắp đặt thiết bị rửa xe tự phục vụ | Rửa xe 24h by EZ Wash',
    'Liên hệ Công ty TNHH EZ Wash (Rửa xe 24h) qua Hotline/Zalo 0818.050.721 hoặc email info@ezwash.vn. 4 bộ phận hỗ trợ và 3 đại diện khu vực toàn quốc.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/chinh-sach-bao-hanh',
    'Chính sách bảo hành',
    'system',
    'Chính sách bảo hành, giao hàng và thanh toán | Rửa xe 24h by EZ Wash',
    'Chính sách bảo hành BlinkPay 12 tháng, thiết bị khác 6 tháng, 1 đổi 1 lỗi kỹ thuật; giao lắp đặt 3–5 ngày toàn quốc và đặt cọc 30% của Công ty TNHH EZ Wash.',
    true,
    'draft',
    '[]'::jsonb,
    null
  ),
  (
    '/chinh-sach-bao-mat',
    'Chính sách bảo mật',
    'system',
    'Chính sách bảo mật dữ liệu cá nhân | Rửa xe 24h by EZ Wash',
    'Chính sách bảo mật và xử lý dữ liệu cá nhân của Công ty TNHH EZ Wash (Rửa xe 24h) tuân thủ Nghị định 13/2023/NĐ-CP.',
    true,
    'draft',
    '[]'::jsonb,
    null
  )
on conflict (slug) do nothing;

commit;

notify pgrst, 'reload schema';
