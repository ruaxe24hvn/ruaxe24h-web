import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { NAP } from "@/lib/default-data";

type ComingSoonPageProps = {
  title: string;
  description: string;
};

/** Trang tạm cho các mục menu/chính sách ở Chặng 1, tránh lỗi 404. */
export default function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <section className="bg-surface-alt py-16 md:py-24">
      <div className="container-site max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-navy-light">Đang hoàn thiện</p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy md:text-4xl">{title}</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={NAP.phoneHref} className="btn-cta">
            <Phone className="size-5" aria-hidden />
            Gọi {NAP.phoneDisplay}
          </a>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-navy/20 bg-white px-5 py-2.5 text-base font-semibold text-navy transition-colors duration-200 hover:bg-accent-soft"
          >
            <ArrowLeft className="size-5" aria-hidden />
            Về trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
