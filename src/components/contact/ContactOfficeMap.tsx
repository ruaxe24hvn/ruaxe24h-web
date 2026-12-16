import { ExternalLink, Landmark, MapPin } from "lucide-react";
import type { SiteSettings } from "@/types/database";

export default function ContactOfficeMap({ settings }: { settings: SiteSettings }) {
  const mapQuery = encodeURIComponent(`${settings.legal_name}, ${settings.address}`);
  const embedSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div className="space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <MapPin className="size-4 text-accent" aria-hidden="true" />
              Văn phòng chính thức
            </p>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
              BẢN ĐỒ VĂN PHÒNG {settings.legal_name.toUpperCase()}
            </h2>
            <dl className="space-y-3 rounded-2xl border border-line bg-surface-alt p-5 text-sm">
              <div className="flex items-start gap-3">
                <Landmark className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">{settings.legal_name}</dt>
                  <dd className="text-muted">Mã số thuế: {settings.tax_id}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <dt className="font-bold text-navy">Địa chỉ trụ sở</dt>
                  <dd className="text-muted">{settings.address}</dd>
                </div>
              </div>
            </dl>

            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cta w-fit"
            >
              Mở chỉ đường trên Google Maps
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl border border-line bg-surface-alt shadow-sm">
            <iframe
              title={`Bản đồ văn phòng ${settings.legal_name}`}
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full border-0 md:h-[380px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
