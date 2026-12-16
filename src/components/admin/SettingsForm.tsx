"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSiteSettingsAction, type SiteSettingsInput } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import SettingsCoreFields from "@/components/admin/SettingsCoreFields";
import SettingsPricingSocialFields from "@/components/admin/SettingsPricingSocialFields";
import SettingsTeamMediaFields from "@/components/admin/SettingsTeamMediaFields";

export default function SettingsForm({ initial }: { initial: SiteSettingsInput }) {
  const [form, setForm] = useState<SiteSettingsInput>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange<K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsAction(form);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <AdminFeedback feedback={feedback} />

      <SettingsCoreFields form={form} onChange={handleChange} />
      <SettingsPricingSocialFields form={form} onChange={handleChange} />
      <SettingsTeamMediaFields form={form} onChange={handleChange} />

      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs font-medium text-muted">
          Lưu xong hệ thống sẽ tự động làm mới cache toàn trang web.
        </p>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu cấu hình..." : "Lưu cấu hình chung"}
        </button>
      </div>
    </form>
  );
}
