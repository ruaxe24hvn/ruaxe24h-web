-- Bảng lưu danh sách tài khoản nhân sự & phân quyền khu vực /admin.
-- Không bao giờ lưu mật khẩu trong bảng này (mật khẩu được quản lý bởi Supabase Auth).
-- Chạy an toàn nhiều lần (idempotent).

begin;

create table if not exists public.admin_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(trim(email))),
  full_name text not null,
  role text not null default 'content_editor',
  permissions text[] not null default array['view_overview']::text[],
  is_active boolean not null default true,
  auth_user_id uuid,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_accounts_auth_user_id
  on public.admin_accounts (auth_user_id);

alter table public.admin_accounts enable row level security;

revoke all on table public.admin_accounts from anon;
revoke truncate, references, trigger on table public.admin_accounts from authenticated;
grant select, insert, update, delete on table public.admin_accounts to authenticated;

drop policy if exists "Authenticated manage admin accounts" on public.admin_accounts;
create policy "Authenticated manage admin accounts" on public.admin_accounts
  for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

commit;

notify pgrst, 'reload schema';
