"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import {
  Calculator, ExternalLink, FileText, Inbox, Layers, LayoutGrid, LogOut, Menu, Package, Settings, SlidersHorizontal, X,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions/auth";
import { BRAND } from "@/lib/default-data";

const ADMIN_NAV = [
  { href: "/admin", label: "Khách hàng & Đơn hàng", icon: Inbox, exact: true },
  { href: "/admin/pages", label: "Chỉnh sửa từng trang", icon: Layers, exact: false },
  { href: "/admin/sections", label: "Bật/Tắt khối Desktop & Mobile", icon: SlidersHorizontal, exact: false },
  { href: "/admin/settings", label: "Cấu hình chung & Favicon", icon: Settings, exact: false },
  { href: "/admin/products", label: "Sản phẩm & Cửa hàng", icon: Package, exact: false },
  { href: "/admin/pricing", label: "Gói & Tuỳ chọn tính giá", icon: Calculator, exact: false },
  { href: "/admin/posts", label: "Bài viết", icon: FileText, exact: false },
  { href: "/admin/content", label: "Điểm lắp · Đánh giá · Video · FAQ", icon: LayoutGrid, exact: false },
] as const;

export default function AdminShell({ userEmail, children }: { userEmail: string; children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const navContent = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex items-center justify-between gap-3 border-b border-navy-light px-4 py-4">
        <Link href="/admin" onClick={() => setDrawerOpen(false)} className="flex min-h-11 items-center gap-2.5">
          <Image src={BRAND.logo} alt={BRAND.name} width={36} height={36} className="size-9 rounded-lg" />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold">Rửa xe <span className="text-cta">24h</span></span>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-accent">Quản trị hệ thống</span>
          </span>
        </Link>
        <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Đóng menu quản trị" className="tap-target rounded-lg text-white hover:bg-navy-light lg:hidden">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Menu quản trị" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                    active ? "bg-cta text-navy shadow-sm" : "text-slate-100 hover:bg-navy-light hover:text-white"
                  }`}
                >
                  <Icon className={`size-4 shrink-0 ${active ? "text-navy" : "text-accent"}`} aria-hidden="true" />
                  <span className="leading-snug">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-navy-light p-3">
        {userEmail ? <p className="truncate px-2 text-xs text-slate-300" title={userEmail}>{userEmail}</p> : null}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-navy-light px-3 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-navy"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Xem trang web
        </a>
        {userEmail ? (
          <button
            type="button"
            disabled={signingOut}
            onClick={() => startSignOut(() => signOutAction())}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-100 transition-colors duration-200 hover:bg-red-500/30 disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden="true" />
            {signingOut ? "Đang đăng xuất..." : "Đăng xuất"}
          </button>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-alt">
      <aside className="hidden w-72 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">{navContent}</aside>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Đóng thanh bên" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-navy/60" />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">{navContent}</div>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
          <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Mở menu quản trị" aria-expanded={drawerOpen} className="tap-target rounded-lg text-navy hover:bg-surface-alt">
            <Menu className="size-6" aria-hidden="true" />
          </button>
          <span className="text-sm font-extrabold text-navy">Quản trị Rửa xe 24h</span>
          <a href="/" target="_blank" rel="noopener noreferrer" aria-label="Xem trang web" className="tap-target rounded-lg text-navy hover:bg-surface-alt">
            <ExternalLink className="size-5 text-accent" aria-hidden="true" />
          </a>
        </header>
        <div className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
