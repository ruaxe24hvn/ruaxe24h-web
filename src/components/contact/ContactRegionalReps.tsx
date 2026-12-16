import { MessageCircle, Phone, UserCheck } from "lucide-react";
import type { ResolvedRegionalRep } from "@/lib/contact-helpers";

export default function ContactRegionalReps({ reps }: { reps: readonly ResolvedRegionalRep[] }) {
  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <UserCheck className="size-4 text-accent" aria-hidden="true" />
            Đồng hành tận nơi
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            ĐẠI DIỆN KHU VỰC
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">
            Liên hệ trực tiếp phụ trách khu vực để được tư vấn mặt bằng, lịch giao hàng và lắp đặt trọn gói.
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {reps.map((rep) => (
            <li
              key={rep.name}
              className="flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-extrabold text-cta">
                    {rep.name.trim().split(/\s+/).pop()?.charAt(0) ?? "E"}
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-navy">{rep.name}</h3>
                    <p className="text-xs font-semibold text-muted">{rep.region}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted">
                  Hotline phụ trách: <strong className="text-navy">{rep.phoneDisplay}</strong>
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <a href={rep.phoneHref} className="btn-cta w-full px-3 text-sm">
                  <Phone className="size-4" aria-hidden="true" />
                  Gọi ngay
                </a>
                <a
                  href={rep.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-navy bg-white px-3 text-sm font-bold text-navy transition-colors duration-200 hover:bg-navy hover:text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Nhắn Zalo
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
