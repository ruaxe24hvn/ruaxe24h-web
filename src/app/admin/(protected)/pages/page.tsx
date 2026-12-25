import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

async function RedirectPages({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}): Promise<ReactNode> {
  await connection();
  const params = await searchParams;
  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const page = rawTab?.trim() ? `?page=${encodeURIComponent(rawTab.trim())}` : "";
  redirect(`/admin/site-builder${page}`);
}

export default function LegacyAdminPagesRedirect({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  return (
    <Suspense fallback={null}>
      <RedirectPages searchParams={searchParams} />
    </Suspense>
  );
}
