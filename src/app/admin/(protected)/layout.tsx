import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import AdminShell from "@/components/admin/AdminShell";

async function DirectAdminShell({ children }: { children: ReactNode }) {
  // Đảm bảo luôn render động theo từng request thực tế với cacheComponents: true.
  await connection();
  return <AdminShell userEmail="">{children}</AdminShell>;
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
      <DirectAdminShell>{children}</DirectAdminShell>
    </Suspense>
  );
}
