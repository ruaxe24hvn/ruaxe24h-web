-- Bảng lưu cấu trúc trang & lịch sử phiên bản cho EZ Wash Studio Canvas (/admin/site-builder).
-- Không thay đổi 11 bảng dữ liệu gốc. Chạy an toàn nhiều lần (idempotent).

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

revoke all on table public.studio_pages from anon, authenticated;
revoke all on table public.studio_page_revisions from anon, authenticated;

-- Khách truy cập công khai chỉ được đọc các trang đã xuất bản.
grant select on table public.studio_pages to anon;

-- Quản trị viên đã xác thực toàn quyền thao tác trang Studio và lịch sử phiên bản.
grant select, insert, update, delete on table public.studio_pages to authenticated;
grant select, insert, update, delete on table public.studio_page_revisions to authenticated;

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

-- Seed sẵn 2 trang hệ thống ở trạng thái draft (published_blocks = null) để web mặc định vẫn chạy code gốc.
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
  )
on conflict (slug) do nothing;

commit;

notify pgrst, 'reload schema';
