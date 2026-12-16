import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import AdminShell from "@/components/admin/AdminShell";
import { createSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "Quản trị hệ thống",
    template: "%s | Quản trị Rửa xe 24h",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

async function AdminAuthGate({ children }: { children: ReactNode }) {
  const hdrs = await headers();
  const pathname = hdrs.get("x-pathname") ?? "";
  const isLoginRoute = pathname === "/admin/login" || pathname.startsWith("/admin/login/");

  if (isLoginRoute) {
    return <>{children}</>;
  }

  const supabase = await createSupabaseServer();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return <AdminShell userEmail={user.email ?? ""}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-alt p-6 md:p-10">
          <div className="mx-auto max-w-5xl">
            <AdminPageSkeleton />
          </div>
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}
