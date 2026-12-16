import { AlertCircle, CheckCircle2 } from "lucide-react";

export interface FeedbackState {
  ok: boolean;
  message: string;
}

export function AdminFeedback({ feedback }: { feedback: FeedbackState | null }) {
  if (!feedback) return null;
  return (
    <div
      role={feedback.ok ? "status" : "alert"}
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
        feedback.ok
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-red-200 bg-red-50 text-red-800"
      }`}
    >
      {feedback.ok ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
      )}
      <span>{feedback.message}</span>
    </div>
  );
}

export function AdminPageSkeleton({ title }: { title?: string }) {
  return (
    <div className="space-y-4">
      {title ? <h1 className="text-2xl font-extrabold text-navy">{title}</h1> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((k) => (
          <div key={k} className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-line bg-white" />
    </div>
  );
}
