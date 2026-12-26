"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import {
  ExternalLink,
  FileText,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions/auth";
import {
  ALL_ADMIN_PERMISSIONS,
  hasAdminPermission,
  type AdminPermission,
} from "@/lib/admin-permissions";
import { BRAND } from "@/lib/default-data";

const SIDEBAR_STORAGE_KEY = "ruaxe24h_admin_sidebar_collapsed";
const SIDEBAR_CHANGE_EVENT = "admin-sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot(): boolean {
  return false;
}

function setSidebarCollapsed(next: boolean) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Bỏ qua lỗi lưu trữ cục bộ (chế độ ẩn danh / đầy bộ nhớ)
  }
  window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
}

interface AdminNavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact: boolean;
  permission: AdminPermission;
}

const ADMIN_NAV_GROUPS: ReadonlyArray<{
  key: string;
  label: string;
  items: readonly AdminNavItem[];
}> = [
  {
    key: "overview-leads",
    label: "Tổng quan & Khách hàng",
    items: [
      { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true, permission: "view_overview" },
      { href: "/admin/leads", label: "Khách hàng & Đơn hàng", icon: Inbox, exact: false, permission: "manage_leads" },
    ],
  },
  {
    key: "studio",
    label: "Studio Giao diện",
    items: [
      { href: "/admin/site-builder", label: "Studio Giao diện", icon: Layers, exact: false, permission: "manage_site" },
    ],
  },
  {
    key: "products-pricing",
    label: "Sản phẩm & Bảng giá",
    items: [
      { href: "/admin/products", label: "Sản phẩm & Bảng giá", icon: Package, exact: false, permission: "manage_products" },
    ],
  },
  {
    key: "posts",
    label: "Bài viết",
    items: [
      { href: "/admin/posts", label: "Bài viết", icon: FileText, exact: false, permission: "manage_content" },
    ],
  },
  {
    key: "community",
    label: "Nội dung cộng đồng",
    items: [
      { href: "/admin/content", label: "Nội dung cộng đồng", icon: LayoutGrid, exact: false, permission: "manage_content" },
    ],
  },
  {
    key: "settings-users",
    label: "Cài đặt & Tài khoản",
    items: [
      { href: "/admin/settings", label: "Cài đặt", icon: Settings, exact: false, permission: "manage_site" },
      { href: "/admin/users", label: "Tài khoản & Phân quyền", icon: Users, exact: false, permission: "manage_users" },
    ],
  },
];

export interface AdminShellProps {
  userEmail: string;
  userName?: string;
  userRoleLabel?: string;
  permissions?: readonly AdminPermission[];
  isDirectMode?: boolean;
  children: ReactNode;
}

export default function AdminShell({
  userEmail,
  userName = "",
  userRoleLabel = "Quản trị trực tiếp",
  permissions = ALL_ADMIN_PERMISSIONS,
  isDirectMode = true,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "b") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      setSidebarCollapsed(!getSidebarSnapshot());
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const visibleGroups = ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasAdminPermission(permissions, item.permission)),
  })).filter((group) => group.items.length > 0);
  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const renderNav = (compact: boolean) => (
    <div className="flex h-full flex-col bg-navy text-white">
      <div
        className={`flex border-b border-navy-light ${
          compact
            ? "flex-col items-center gap-2 px-2 py-3"
            : "items-center justify-between gap-2 px-4 py-4"
        }`}
      >
        <Link
          href="/admin"
          onClick={() => setDrawerOpen(false)}
          title={compact ? `${BRAND.name} — Tổng quan` : undefined}
          className={`flex min-h-11 items-center ${compact ? "justify-center" : "min-w-0 gap-2.5"}`}
        >
          <Image src={BRAND.logo} alt={BRAND.name} width={36} height={36} className="size-9 shrink-0 rounded-lg" />
          {compact ? (
            <span className="sr-only">{BRAND.name} — EZ Wash Admin</span>
          ) : (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold">Rửa xe <span className="text-cta">24h</span></span>
              <span className="block truncate text-[11px] font-semibold uppercase tracking-wide text-accent">EZ Wash Admin</span>
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          title={collapsed ? "Mở rộng thanh bên (Ctrl+B)" : "Thu gọn thanh bên (Ctrl+B)"}
          aria-expanded={!collapsed}
          aria-controls="admin-sidebar"
          className="hidden min-h-9 min-w-9 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-navy-light hover:text-white lg:inline-flex"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-4" aria-hidden="true" />
          )}
        </button>

        {!compact ? (
          <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Đóng menu quản trị" className="tap-target rounded-lg text-white hover:bg-navy-light lg:hidden">
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav aria-label="Menu quản trị" className={`flex-1 overflow-y-auto py-4 ${compact ? "px-2" : "px-3"}`}>
        <div className="space-y-3">
          {visibleGroups.map((group, groupIndex) => (
            <div
              key={group.key}
              className={groupIndex > 0 ? "border-t border-navy-light/70 pt-3" : ""}
            >
              <ul className="space-y-1">
                {group.items.map(({ href, label, icon: Icon, exact }) => {
                  const active = isActive(href, exact);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setDrawerOpen(false)}
                        aria-current={active ? "page" : undefined}
                        title={compact ? label : undefined}
                        className={`flex min-h-11 items-center rounded-xl py-2 text-sm font-semibold transition-colors duration-200 ${
                          compact ? "justify-center px-0" : "gap-2.5 px-3"
                        } ${
                          active ? "bg-cta text-navy shadow-sm" : "text-slate-100 hover:bg-navy-light hover:text-white"
                        }`}
                      >
                        <Icon className={`size-4 shrink-0 ${active ? "text-navy" : "text-accent"}`} aria-hidden="true" />
                        <span className={compact ? "sr-only" : "leading-snug"}>{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className={`space-y-2 border-t border-navy-light ${compact ? "p-2" : "p-3"}`}>
        {!compact ? (
          <div className="rounded-xl bg-navy-light/80 px-3 py-2">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-accent">
              <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{userRoleLabel}</span>
            </p>
            {userName || userEmail ? (
              <p className="mt-0.5 truncate text-xs text-slate-200" title={userEmail || userName}>
                {userName || userEmail}
              </p>
            ) : null}
          </div>
        ) : null}

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={compact ? "Xem trang web" : undefined}
          className={`flex min-h-11 w-full items-center justify-center rounded-xl border border-white/25 bg-navy-light py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-navy ${
            compact ? "px-0" : "gap-2 px-3"
          }`}
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          <span className={compact ? "sr-only" : ""}>Xem trang web</span>
        </a>

        {!isDirectMode && userEmail ? (
          <button
            type="button"
            disabled={signingOut}
            title={compact ? (signingOut ? "Đang đăng xuất..." : "Đăng xuất") : undefined}
            onClick={() => startSignOut(() => signOutAction())}
            className={`flex min-h-11 w-full items-center justify-center rounded-xl border border-red-400/40 bg-red-500/15 py-2 text-sm font-semibold text-red-100 transition-colors duration-200 hover:bg-red-500/30 disabled:opacity-60 ${
              compact ? "px-0" : "gap-2 px-3"
            }`}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span className={compact ? "sr-only" : ""}>
              {signingOut ? "Đang đăng xuất..." : "Đăng xuất"}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-alt">
      <aside
        id="admin-sidebar"
        className={`hidden shrink-0 transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "w-[72px]" : "w-72"
        }`}
      >
        {renderNav(collapsed)}
      </aside>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Đóng thanh bên" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-navy/60" />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">{renderNav(false)}</div>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
          <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Mở menu quản trị" aria-expanded={drawerOpen} className="tap-target rounded-lg text-navy hover:bg-surface-alt">
            <Menu className="size-6" aria-hidden="true" />
          </button>
          <span className="text-sm font-extrabold text-navy">EZ Wash Admin</span>
          <a href="/" target="_blank" rel="noopener noreferrer" aria-label="Xem trang web" className="tap-target rounded-lg text-navy hover:bg-surface-alt">
            <ExternalLink className="size-5 text-accent" aria-hidden="true" />
          </a>
        </header>
        <div
          className={`mx-auto w-full flex-1 p-4 md:p-6 lg:p-8 ${
            collapsed ? "max-w-none" : "max-w-7xl"
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
