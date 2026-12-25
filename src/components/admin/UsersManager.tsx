"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  Check,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  deleteAdminAccountAction,
  saveAdminAccountAction,
  toggleAdminAccountActiveAction,
} from "@/app/admin/actions/users";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
} from "@/lib/admin-helpers";
import {
  ADMIN_PERMISSION_META,
  ADMIN_ROLE_PRESETS,
  ALL_ADMIN_PERMISSIONS,
  getPresetPermissions,
  getRoleMeta,
  inferRoleFromPermissions,
  type AdminAccountRecord,
  type AdminPermission,
  type AdminRoleKey,
} from "@/lib/admin-permissions";

interface UsersManagerProps {
  initialAccounts: readonly AdminAccountRecord[];
  storageMode: "table" | "fallback" | "none";
  hasServiceRole: boolean;
}

interface FormState {
  id?: string;
  full_name: string;
  email: string;
  password: string;
  role: AdminRoleKey;
  permissions: AdminPermission[];
  is_active: boolean;
  note: string;
}

function emptyForm(): FormState {
  return {
    full_name: "",
    email: "",
    password: "",
    role: "content_editor",
    permissions: getPresetPermissions("content_editor"),
    is_active: true,
    note: "",
  };
}

export default function UsersManager({
  initialAccounts,
  storageMode,
  hasServiceRole,
}: UsersManagerProps) {
  const [accounts, setAccounts] = useState<AdminAccountRecord[]>([...initialAccounts]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | AdminRoleKey>("all");
  const [editingOpen, setEditingOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      const matchRole = roleFilter === "all" || acc.role === roleFilter;
      const matchQuery =
        !q ||
        acc.full_name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.note ?? "").toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [accounts, roleFilter, search]);

  const activeCount = accounts.filter((a) => a.is_active).length;
  const lockedCount = accounts.length - activeCount;

  function openNew() {
    setFeedback(null);
    setForm(emptyForm());
    setEditingOpen(true);
  }

  function openEdit(acc: AdminAccountRecord) {
    setFeedback(null);
    setForm({
      id: acc.id,
      full_name: acc.full_name,
      email: acc.email,
      password: "",
      role: acc.role,
      permissions: [...acc.permissions],
      is_active: acc.is_active,
      note: acc.note ?? "",
    });
    setEditingOpen(true);
  }

  function selectRolePreset(role: AdminRoleKey) {
    setForm((prev) => ({
      ...prev,
      role,
      permissions: role === "custom" ? prev.permissions : getPresetPermissions(role),
    }));
  }

  function togglePermission(perm: AdminPermission) {
    setForm((prev) => {
      const exists = prev.permissions.includes(perm);
      const next = exists
        ? prev.permissions.filter((p) => p !== perm)
        : ALL_ADMIN_PERMISSIONS.filter((p) => p === perm || prev.permissions.includes(p));
      if (next.length === 0) return prev;
      return {
        ...prev,
        permissions: next,
        role: inferRoleFromPermissions(next),
      };
    });
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveAdminAccountAction({
        id: form.id,
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        permissions: form.permissions,
        is_active: form.is_active,
        note: form.note,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        const saved = res.data;
        setAccounts((prev) => {
          const exists = prev.some((item) => item.id === saved.id);
          return exists ? prev.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...prev];
        });
        setEditingOpen(false);
        setForm(emptyForm());
      }
    });
  }

  function handleToggleActive(acc: AdminAccountRecord) {
    const nextState = !acc.is_active;
    const prev = accounts;
    setFeedback(null);
    setAccounts((list) => list.map((a) => (a.id === acc.id ? { ...a, is_active: nextState } : a)));
    startTransition(async () => {
      const res = await toggleAdminAccountActiveAction(acc.id, nextState);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setAccounts(prev);
    });
  }

  function handleDelete(acc: AdminAccountRecord) {
    if (!window.confirm(`Xóa tài khoản "${acc.full_name}" (${acc.email})?`)) return;
    const prev = accounts;
    setFeedback(null);
    setAccounts((list) => list.filter((a) => a.id !== acc.id));
    startTransition(async () => {
      const res = await deleteAdminAccountAction(acc.id);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setAccounts(prev);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Tài khoản & Phân quyền</h1>
          <p className="mt-1 text-sm text-muted">
            Thêm/bớt nhân sự, đặt mật khẩu đăng nhập Supabase Auth và chia quyền chi tiết cho từng khu vực quản trị.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/login?mode=signin" className={ADMIN_BTN_SECONDARY}>
            <LogIn className="size-4 text-accent" aria-hidden="true" />
            Đăng nhập bằng tài khoản
          </Link>
          <button type="button" onClick={openNew} className="btn-cta">
            <Plus className="size-4" aria-hidden="true" />
            Thêm tài khoản
          </button>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`${ADMIN_CARD} flex items-center justify-between`}>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Tổng tài khoản</dt>
            <dd className="mt-1 text-3xl font-extrabold text-navy">{accounts.length}</dd>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Users className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className={`${ADMIN_CARD} flex items-center justify-between`}>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Đang hoạt động</dt>
            <dd className="mt-1 text-3xl font-extrabold text-emerald-700">{activeCount}</dd>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <UserCheck className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className={`${ADMIN_CARD} flex items-center justify-between`}>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Đang tạm khóa</dt>
            <dd className="mt-1 text-3xl font-extrabold text-amber-700">{lockedCount}</dd>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Lock className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div className={`${ADMIN_CARD} flex items-center justify-between`}>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-muted">Đồng bộ Auth</dt>
            <dd className="mt-1 text-sm font-extrabold text-navy">
              {hasServiceRole ? "Đã kết nối Admin API" : "Chưa bật Service Role"}
            </dd>
            <p className="mt-0.5 text-[11px] text-muted">
              {storageMode === "table"
                ? "Bảng admin_accounts"
                : storageMode === "fallback"
                  ? "Lưu dự phòng JSONB"
                  : "Chưa kết nối DB"}
            </p>
          </div>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
        </div>
      </dl>

      {storageMode === "fallback" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          <strong>Ghi chú cơ sở dữ liệu:</strong> Danh sách phân quyền hiện đang lưu dự phòng an toàn trong cấu hình site. Để tách riêng thành bảng chuẩn, hãy chạy file migration{" "}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">
            supabase/migrations/20261225220000_create_admin_accounts.sql
          </code>{" "}
          trong Supabase SQL Editor.
        </div>
      ) : null}

      <AdminFeedback feedback={feedback} />

      {editingOpen ? (
        <form onSubmit={handleSave} className={`${ADMIN_CARD} space-y-5 border-2 border-accent/40`}>
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h2 className="text-base font-extrabold text-navy">
                {form.id ? "Chỉnh sửa tài khoản & phân quyền" : "Thêm tài khoản quản trị mới"}
              </h2>
              <p className="text-xs text-muted">
                Mật khẩu không bao giờ lưu trong cơ sở dữ liệu website — chỉ đồng bộ trực tiếp sang Supabase Auth.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingOpen(false)}
              aria-label="Đóng biểu mẫu"
              className="tap-target rounded-xl border border-line bg-surface-alt text-navy hover:bg-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="u-name" className={ADMIN_LABEL}>Họ và tên</label>
              <input
                id="u-name"
                required
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                placeholder="Nguyễn Văn An"
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="u-email" className={ADMIN_LABEL}>Email đăng nhập</label>
              <input
                id="u-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="nhanvien@ezwash.vn"
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="u-pass" className={ADMIN_LABEL}>
                <span className="inline-flex items-center gap-1">
                  <KeyRound className="size-3.5 text-accent" aria-hidden="true" />
                  {form.id ? "Đổi mật khẩu (bỏ trống nếu giữ nguyên)" : "Mật khẩu đăng nhập"}
                </span>
              </label>
              <input
                id="u-pass"
                type="password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Tối thiểu 6 ký tự"
                className={ADMIN_INPUT}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className={ADMIN_LABEL}>Chọn nhanh Vai trò mẫu</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ADMIN_ROLE_PRESETS.map((preset) => {
                const active = form.role === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => selectRolePreset(preset.key)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-navy bg-navy text-white shadow-xs"
                        : "border-line bg-surface-alt text-navy hover:border-accent hover:bg-accent-soft/50"
                    }`}
                  >
                    <p className="text-xs font-extrabold">{preset.label}</p>
                    <p className={`mt-0.5 text-[11px] leading-snug ${active ? "text-slate-300" : "text-muted"}`}>
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className={ADMIN_LABEL}>Ma trận 6 quyền chi tiết</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_ADMIN_PERMISSIONS.map((perm) => {
                const checked = form.permissions.includes(perm);
                const meta = ADMIN_PERMISSION_META[perm];
                return (
                  <button
                    key={perm}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => togglePermission(perm)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      checked
                        ? "border-accent bg-accent-soft/60 text-navy"
                        : "border-line bg-white text-muted hover:border-accent/50"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border ${
                        checked ? "border-navy bg-navy text-white" : "border-slate-300 bg-white"
                      }`}
                    >
                      {checked ? <Check className="size-3.5" aria-hidden="true" /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-extrabold text-navy">{meta.label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                        {meta.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor="u-note" className={ADMIN_LABEL}>Ghi chú nội bộ</label>
              <input
                id="u-note"
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="Ví dụ: Phụ trách cập nhật bài viết và sản phẩm chi nhánh miền Nam"
                className={ADMIN_INPUT}
              />
            </div>

            <label className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-surface-alt px-4 text-xs font-bold text-navy">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                className="size-4 accent-navy"
              />
              Cho phép hoạt động
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
            <button type="button" onClick={() => setEditingOpen(false)} className={ADMIN_BTN_SECONDARY}>
              Hủy
            </button>
            <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : form.id ? "Lưu thay đổi quyền" : "Tạo tài khoản"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email..."
            aria-label="Tìm tài khoản quản trị"
            className={`${ADMIN_INPUT} pl-10`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lọc theo vai trò">
          <button
            type="button"
            role="tab"
            aria-selected={roleFilter === "all"}
            onClick={() => setRoleFilter("all")}
            className={`min-h-10 rounded-xl px-3 text-xs font-bold ${
              roleFilter === "all" ? "bg-navy text-white" : "border border-line bg-white text-navy"
            }`}
          >
            Tất cả ({accounts.length})
          </button>
          {ADMIN_ROLE_PRESETS.map((preset) => {
            const count = accounts.filter((a) => a.role === preset.key).length;
            if (count === 0 && roleFilter !== preset.key) return null;
            return (
              <button
                key={preset.key}
                type="button"
                role="tab"
                aria-selected={roleFilter === preset.key}
                onClick={() => setRoleFilter(preset.key)}
                className={`min-h-10 rounded-xl px-3 text-xs font-bold ${
                  roleFilter === preset.key ? "bg-navy text-white" : "border border-line bg-white text-navy"
                }`}
              >
                {preset.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        {visibleAccounts.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-bold text-navy">Chưa có tài khoản nhân sự nào được tạo.</p>
            <p className="mt-1 text-xs text-muted">
              Bấm &ldquo;Thêm tài khoản&rdquo; để cấp quyền quản lý sản phẩm, tạo nội dung hoặc xử lý khách hàng cho từng nhân sự.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs font-bold uppercase text-navy">
                <tr>
                  <th className="px-4 py-3">Nhân sự</th>
                  <th className="px-4 py-3">Vai trò & Quyền được cấp</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibleAccounts.map((acc) => {
                  const roleMeta = getRoleMeta(acc.role);
                  return (
                    <tr key={acc.id} className="hover:bg-surface-alt/60">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-bold text-navy">{acc.full_name}</p>
                        <p className="text-xs text-muted">{acc.email}</p>
                        {acc.note ? <p className="mt-1 text-[11px] text-slate-500">{acc.note}</p> : null}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${roleMeta.badgeCls}`}>
                          {roleMeta.label}
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {acc.permissions.map((perm) => (
                            <span
                              key={perm}
                              className="rounded-md bg-surface-alt px-2 py-0.5 text-[11px] font-semibold text-navy"
                            >
                              {ADMIN_PERMISSION_META[perm].label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleActive(acc)}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold ${
                            acc.is_active
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-amber-300 bg-amber-50 text-amber-800"
                          }`}
                        >
                          {acc.is_active ? (
                            <>
                              <Unlock className="size-3.5" aria-hidden="true" />
                              Hoạt động
                            </>
                          ) : (
                            <>
                              <Lock className="size-3.5" aria-hidden="true" />
                              Đã khóa
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(acc)}
                            className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 py-1.5 text-xs`}
                          >
                            <Pencil className="size-3.5 text-accent" aria-hidden="true" />
                            Sửa
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(acc)}
                            aria-label={`Xóa tài khoản ${acc.full_name}`}
                            className={`${ADMIN_BTN_DANGER} min-h-9 px-2.5 py-1.5`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
