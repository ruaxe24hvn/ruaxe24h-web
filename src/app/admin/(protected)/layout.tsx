import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { signOutAction } from "@/app/admin/actions/auth";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import AdminShell from "@/components/admin/AdminShell";
import { getCurrentAdminSession } from "@/lib/admin-auth";

async function AdminSessionShell({ children }: { children: ReactNode }) {
  // Đảm bảo luôn render động theo từng request thực tế với cacheComponents: true.
  await connection();
  const session = await getCurrentAdminSession();

  if (!session.authenticated) {
    redirect("/admin/login");
  }

  if (!session.isActive) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-lg">
          <h1 className="text-xl font-extrabold text-navy">Tài khoản đang tạm khóa</h1>
          <p className="mt-2 text-sm text-muted">
            Tài khoản <span className="font-semibold text-navy">{session.email}</span> hiện không được phép truy cập khu vực quản trị. Vui lòng liên hệ quản trị viên tối cao.
          </p>
          <form action={signOutAction} className="mt-6">
            <button type="submit" className="btn-cta w-full">
              Đăng xuất & quay lại đăng nhập
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      userEmail={session.email}
      userName={session.fullName}
      userRoleLabel={session.roleLabel}
      permissions={session.permissions}
      isDirectMode={false}
    >
      {children}
    </AdminShell>
  );
}

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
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
      <AdminSessionShell>{children}</AdminSessionShell>
    </Suspense>
  );
}
