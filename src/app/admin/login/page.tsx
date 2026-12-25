import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import LoginForm from "@/components/admin/LoginForm";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";

export const metadata: Metadata = {
  title: "Đăng nhập tài khoản nhân sự",
  robots: { index: false, follow: false },
};

async function AdminLoginGate({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; mode?: string | string[] }>;
}): Promise<ReactNode> {
  await connection();
  const params = await searchParams;
  const rawMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  if (rawMode === "signin") {
    return <LoginForm />;
  }
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  redirect(resolveSafeAdminNext(rawNext));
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
          Đang tải trang quản trị...
        </div>
      }
    >
      <AdminLoginGate searchParams={searchParams} />
    </Suspense>
  );
}
