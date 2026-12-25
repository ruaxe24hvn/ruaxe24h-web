import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { loadAdminAccounts } from "@/app/admin/actions/users";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import UsersManager from "@/components/admin/UsersManager";

export const metadata: Metadata = {
  title: "Tài khoản & Phân quyền",
};

async function UsersContent() {
  await connection();
  const { accounts, storageMode, hasServiceRole } = await loadAdminAccounts();

  return (
    <UsersManager
      initialAccounts={accounts}
      storageMode={storageMode}
      hasServiceRole={hasServiceRole}
    />
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Tài khoản & Phân quyền" />}>
      <UsersContent />
    </Suspense>
  );
}
