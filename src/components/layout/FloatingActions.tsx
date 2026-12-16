import { MapPin, MessageCircle, Phone } from "lucide-react";
import { NAP } from "@/lib/default-data";

const ACTIONS = [
  {
    key: "call",
    label: `Gọi ngay ${NAP.phoneDisplay}`,
    short: "Gọi ngay",
    href: NAP.phoneHref,
    icon: Phone,
    cls: "bg-cta text-navy hover:bg-cta-hover",
    external: false,
  },
  {
    key: "zalo",
    label: "Chat Zalo",
    short: "Zalo",
    href: NAP.zaloHref,
    icon: MessageCircle,
    cls: "bg-accent text-navy hover:bg-accent-soft",
    external: true,
  },
  {
    key: "maps",
    label: "Chỉ đường Google Maps",
    short: "Bản đồ",
    href: NAP.mapsUrl,
    icon: MapPin,
    cls: "bg-white text-navy hover:bg-accent-soft",
    external: true,
  },
] as const;

/** 3 nút nổi: thanh dưới cùng trên di động, cột nút tròn góc phải trên máy tính. */
export default function FloatingActions() {
  return (
    <aside aria-label="Liên hệ nhanh">
      {/* Di động: thanh 3 nút cố định đáy màn hình */}
      <ul className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-px border-t border-navy-light bg-navy-light lg:hidden">
        {ACTIONS.map(({ key, label, short, href, icon: Icon, external }) => (
          <li key={key}>
            <a
              href={href}
              aria-label={label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-200 ${
                key === "call" ? "bg-cta text-navy" : "bg-navy text-white hover:bg-navy-light"
              }`}
            >
              <Icon className="size-5" aria-hidden />
              {short}
            </a>
          </li>
        ))}
      </ul>

      {/* Máy tính: cột nút tròn góc phải dưới */}
      <ul className="fixed bottom-6 right-6 z-30 hidden flex-col gap-3 lg:flex">
        {ACTIONS.map(({ key, label, href, icon: Icon, cls, external }) => (
          <li key={key}>
            <a
              href={href}
              aria-label={label}
              title={label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`flex size-12 items-center justify-center rounded-full shadow-lg ring-1 ring-navy/10 transition-colors duration-200 ${cls}`}
            >
              <Icon className="size-6" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
