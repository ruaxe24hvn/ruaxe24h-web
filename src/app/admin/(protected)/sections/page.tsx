import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import SectionsManager from "@/components/admin/SectionsManager";
import { DEFAULT_PAGE_SECTIONS } from "@/lib/default-data";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { PageSectionRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Bật/Tắt khối Desktop & Mobile",
};

const DEFAULT_GLOBAL_SECTIONS: readonly PageSectionRow[] = [
  { key: "global_header", page: "global", label: "Header đầu trang", sort_order: 1, show_desktop: true, show_mobile: true },
  { key: "global_footer", page: "global", label: "Footer chân trang", sort_order: 2, show_desktop: true, show_mobile: true },
  { key: "global_floating", page: "global", label: "Nút liên hệ nổi", sort_order: 3, show_desktop: true, show_mobile: true },
];

async function SectionsContent() {
  const baseRows: PageSectionRow[] = [...DEFAULT_GLOBAL_SECTIONS, ...DEFAULT_PAGE_SECTIONS];
  const mergedMap = new Map<string, PageSectionRow>(baseRows.map((row) => [row.key, row]));

  const supabase = await createSupabaseServer();
  if (supabase) {
    const { data } = await supabase.from("page_sections").select("*").order("sort_order", { ascending: true });
    for (const row of (data as PageSectionRow[] | null) ?? []) {
      const fallback = mergedMap.get(row.key);
      mergedMap.set(row.key, {
        ...(fallback ?? row),
        ...row,
        label: row.label || fallback?.label || row.key,
      });
    }
  }

  const sections = Array.from(mergedMap.values()).sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Bật/Tắt khối Desktop & Mobile</h1>
        <p className="mt-1 text-sm text-muted">
          Bật hoặc tắt độc lập từng khối nội dung cho giao diện Máy tính (từ 1024px) và Di động. Thay đổi có hiệu lực ngay sau khi bấm.
        </p>
      </div>
      <SectionsManager initialSections={sections} />
    </div>
  );
}

export default function AdminSectionsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Bật/Tắt khối Desktop & Mobile" />}>
      <SectionsContent />
    </Suspense>
  );
}
