import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import AdminShell from "@/components/admin/AdminShell";
import { getCurrentAdminSession } from "@/lib/admin-auth";

async function AdminSessionShell({ children }: { children: ReactNode }) {
  // Đảm bảo luôn render động theo từng request thực tế với cacheComponents: true.
  await connection();
  const session = await getCurrentAdminSession();

  return (
    <AdminShell
      userEmail={session.email}
      userName={session.fullName}
      userRoleLabel={session.roleLabel}
      permissions={session.permissions}
      isDirectMode={session.mode === "direct"}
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
