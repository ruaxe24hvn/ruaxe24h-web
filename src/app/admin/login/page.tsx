import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import LoginForm from "@/components/admin/LoginForm";
import { getCurrentAdminSession } from "@/lib/admin-auth";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị",
  robots: { index: false, follow: false },
};

async function AdminLoginGate({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; mode?: string | string[] }>;
}): Promise<ReactNode> {
  await connection();
  const [params, session] = await Promise.all([
    searchParams,
    getCurrentAdminSession(),
  ]);
  const rawMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;

  if (session.authenticated && rawMode !== "signin") {
    redirect(resolveSafeAdminNext(rawNext));
  }

  return <LoginForm />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; mode?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-navy text-sm font-semibold text-white">
          Đang tải trang đăng nhập...
        </div>
      }
    >
      <AdminLoginGate searchParams={searchParams} />
    </Suspense>
  );
}
