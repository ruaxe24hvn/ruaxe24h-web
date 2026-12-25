import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckCircle2, Inbox, PhoneCall, Sparkles } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import LeadsManager from "@/components/admin/LeadsManager";
import { createSupabaseAdmin } from "@/lib/admin-auth";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import type { Lead } from "@/types/database";

export const metadata: Metadata = {
  title: "Khách hàng & Đơn hàng",
};

async function LeadsContent() {
  await connection();
  const supabase = await createSupabaseAdmin();
  let leads: Lead[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    leads = (data as Lead[] | null) ?? [];
  }

  let newCount = 0;
  let contactedCount = 0;
  let closedCount = 0;
  for (const lead of leads) {
    if (lead.status === "new") newCount += 1;
    else if (lead.status === "contacted") contactedCount += 1;
    else if (lead.status === "closed") closedCount += 1;
  }

  const customerStats = [
    { label: "Tổng yêu cầu", value: leads.length, icon: Inbox, highlight: false },
    { label: "Khách mới", value: newCount, icon: Sparkles, highlight: true },
    { label: "Đã gọi tư vấn", value: contactedCount, icon: PhoneCall, highlight: false },
    { label: "Đã chốt đơn", value: closedCount, icon: CheckCircle2, highlight: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Khách hàng & Đơn hàng</h1>
        <p className="mt-1 text-sm text-muted">
          Chỉ hiển thị danh sách yêu cầu tư vấn, cấu hình máy BlinkPay và đơn đặt hàng của khách hàng.
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {customerStats.map(({ label, value, icon: Icon, highlight }) => (
          <div key={label} className={`${ADMIN_CARD} flex items-center justify-between`}>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
              <dd
                className={`mt-1 text-3xl font-extrabold ${
                  highlight ? "text-cta-hover" : "text-navy"
                }`}
              >
                {value}
              </dd>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Icon className="size-5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </dl>

      <LeadsManager initialLeads={leads} />
    </div>
  );
}

export default function AdminLeadsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Khách hàng & Đơn hàng" />}>
      <LeadsContent />
    </Suspense>
  );
}
