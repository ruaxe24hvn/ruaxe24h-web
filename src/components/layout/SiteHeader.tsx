"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { BRAND, NAP, NAV_ITEMS } from "@/lib/default-data";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="header-glass sticky top-0 z-40 text-white">
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-3" aria-label={`${BRAND.fullName} - Trang chủ`}>
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/85 bg-navy shadow-xs lg:size-11">
            <Image
              src={BRAND.logo}
              alt={`Logo ${BRAND.name}`}
              width={44}
              height={44}
              priority
              className="h-full w-full object-cover"
            />
          </span>
          <span className="flex flex-col gap-1">
            <span className="pr-0.5 font-display text-lg font-extrabold italic leading-[1.15] tracking-normal lg:text-xl">
              Rửa xe <span className="text-cta">24h</span>
            </span>
            <span className="w-fit rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-[0.08em] text-navy">
              {BRAND.tagline}
            </span>
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden lg:block">
          <ul className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-lg px-3.5 text-[15px] font-semibold leading-none transition-colors duration-200 ${
                      active ? "bg-white/12 text-cta" : "text-white hover:bg-white/10 hover:text-cta"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={NAP.phoneHref}
            className="hidden min-h-11 items-center gap-2 rounded-lg px-2 font-bold text-white transition-colors duration-200 hover:text-cta xl:inline-flex"
          >
            <Phone className="size-5 text-cta" aria-hidden />
            {NAP.phoneDisplay}
          </a>
          <Link href="/lien-he" className="btn-cta hidden sm:inline-flex">
            Nhận tư vấn
          </Link>
          <button
            type="button"
            className="tap-target rounded-lg text-white transition-colors duration-200 hover:bg-navy-light lg:hidden"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            aria-controls="mobile-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full bg-gradient-to-r from-white/10 via-accent/70 to-white/10"
      />

      {open ? (
        <div className="fixed inset-0 top-16 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Đóng menu"
            className="absolute inset-0 bg-navy/60"
            onClick={close}
          />
          <nav
            id="mobile-drawer"
            aria-label="Điều hướng di động"
            className="absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col gap-1 overflow-y-auto bg-navy p-4 shadow-xl"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center rounded-lg px-4 text-base font-semibold transition-colors duration-200 ${
                    active ? "bg-navy-light text-cta" : "text-white hover:bg-navy-light"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-4 flex flex-col gap-3 border-t border-navy-light pt-4">
              <a href={NAP.phoneHref} className="btn-ghost">
                <Phone className="size-5" aria-hidden />
                Hotline {NAP.phoneDisplay}
              </a>
              <Link href="/lien-he" onClick={close} className="btn-cta">
                Nhận tư vấn
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
