import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { normalizePhoneHref, safeJsonLd } from "@/lib/page-helpers";
import { getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Chính sách bảo hành, giao hàng và thanh toán";
const PAGE_DESC =
  "Chính sách bảo hành BlinkPay 12 tháng, thiết bị khác 6 tháng, 1 đổi 1 lỗi kỹ thuật; giao lắp đặt 3–5 ngày toàn quốc và đặt cọc 30% của Công ty TNHH EZ Wash.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/chinh-sach-bao-hanh"),
  ]);
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();

  if (studioPage) {
    const title = studioPage.seo_title?.trim() || "Chính sách bảo hành";
    const description = studioPage.seo_description?.trim() || PAGE_DESC;
    const ogImg = studioPage.og_image?.trim()
      ? resolveMediaUrl(studioPage.og_image, BRAND.logo, "f_auto,q_auto,w_1200,h_630,c_fill")
      : BRAND.logo;
    return {
      title,
      description,
      alternates: { canonical: `${RESOLVED_SITE_URL}/chinh-sach-bao-hanh` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/chinh-sach-bao-hanh`,
        siteName: fullName,
        title: `${title} | ${fullName}`,
        description,
        images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
      },
    };
  }

  return {
    title: "Chính sách bảo hành",
    description: PAGE_DESC,
    alternates: { canonical: "/chinh-sach-bao-hanh" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/chinh-sach-bao-hanh`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function ChinhSachBaoHanhPage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings] = await Promise.all([
    getPublishedStudioPage("/chinh-sach-bao-hanh"),
    getSiteSettings(),
  ]);
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: "Chính sách bảo hành", item: `${RESOLVED_SITE_URL}/chinh-sach-bao-hanh` },
        ],
      },
      {
        "@type": "WebPage",
        name: studioPage?.seo_title?.trim() || PAGE_TITLE,
        url: `${RESOLVED_SITE_URL}/chinh-sach-bao-hanh`,
        description: studioPage?.seo_description?.trim() || PAGE_DESC,
      },
    ],
  });

  if (studioPage) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <StudioRenderer
          blocks={studioPage.published_blocks}
          pageSlug="/chinh-sach-bao-hanh"
          systemData={{ settings }}
        />
      </>
    );
  }

  const sections = [
    {
      title: "1. Thời hạn bảo hành và chính sách 1 đổi 1",
      body: "Bộ điều khiển thanh toán QR BlinkPay được bảo hành chính hãng 12 tháng. Các thiết bị và phụ kiện khác trong hệ thống trạm rửa xe tự phục vụ được bảo hành 6 tháng. Trong thời hạn bảo hành, áp dụng chính sách 1 đổi 1 khi phát sinh lỗi kỹ thuật từ nhà sản xuất nhằm đảm bảo điểm rửa xe vận hành liên tục không gián đoạn.",
    },
    {
      title: "2. Điều kiện áp dụng và trường hợp ngoài phạm vi bảo hành",
      body: "Sản phẩm được bảo hành miễn phí khi còn thời hạn bảo hành, có đầy đủ tem hoặc số seri xác thực từ Công ty TNHH EZ Wash và hư hỏng do lỗi linh kiện hoặc sản xuất. Bảo hành không áp dụng đối với hư hỏng do đấu nối sai điện áp không theo hướng dẫn kỹ thuật, va đập cơ học mạnh, ngập nước vượt chuẩn bảo vệ, thiên tai hoặc tự ý tháo mở can thiệp bo mạch khi chưa có xác nhận của kỹ thuật viên.",
    },
    {
      title: "3. Chính sách giao hàng và lắp đặt toàn quốc",
      body: "Thời gian giao hàng và triển khai lắp đặt từ 3–5 ngày làm việc trên toàn quốc kể từ ngày xác nhận đơn hàng và hoàn tất đặt cọc. Miễn phí hoàn toàn chi phí giao nhận và lắp đặt tại khu vực nội thành TP. Hồ Chí Minh và Hà Nội. Với các tỉnh thành khác, đội ngũ kỹ thuật thông báo chi phí vận chuyển minh bạch trước khi chốt đơn.",
    },
    {
      title: "4. Chính sách thanh toán và tài khoản nhận cọc chính thức",
      body: `Khách hàng có thể lựa chọn đặt cọc 30% giá trị đơn hàng để giữ thiết bị và chốt lịch lắp đặt, thanh toán 70% còn lại ngay sau khi hoàn tất chạy thử và nghiệm thu thực tế; hoặc thanh toán trước 100% để hưởng ưu đãi theo chính sách hiện hành. Tài khoản ngân hàng chính thức duy nhất: ${settings.bank_name} · STK ${settings.bank_account_number} · Chủ tài khoản: ${settings.bank_account_holder}.`,
    },
    {
      title: "5. Quy trình tiếp nhận bảo hành & hỗ trợ kỹ thuật 24/7",
      body: `Khi cần hỗ trợ kỹ thuật hoặc kích hoạt bảo hành 1 đổi 1, quý khách liên hệ trực tiếp Hotline/Zalo ${settings.phone_display} hoặc email ${settings.email}. Kỹ thuật viên hỗ trợ kiểm tra từ xa 24/7, xác minh tình trạng thiết bị và gửi thiết bị đổi mới hoặc linh kiện thay thế nhanh nhất đến trạm.`,
    },
  ];

  return (
    <div className="bg-white py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="container-site max-w-4xl">
        <nav aria-label="Đường dẫn" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-navy">Trang chủ</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="font-semibold text-navy">Chính sách bảo hành</span>
        </nav>

        <header className="rounded-3xl bg-navy p-8 text-white md:p-10">
          <p className="eyebrow-pill bg-navy-light text-accent">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Cam kết chất lượng & hậu mãi
          </p>
          <h1 className="heading-section mt-4">{PAGE_TITLE}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 md:text-base">
            Chính sách thống nhất áp dụng cho toàn bộ bộ điều khiển QR BlinkPay, thiết bị trạm rửa và phụ kiện do {settings.legal_name} cung cấp.
          </p>
        </header>

        <div className="mt-10 space-y-8">
          {sections.map((sec) => (
            <section key={sec.title} className="rounded-2xl border border-line bg-surface-alt p-6">
              <h2 className="text-lg font-extrabold text-navy md:text-xl">{sec.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink md:text-base">{sec.body}</p>
            </section>
          ))}
        </div>

        <footer className="mt-10 rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          <p className="font-extrabold text-navy">Trung tâm bảo hành & hỗ trợ kỹ thuật</p>
          <p className="mt-1">{settings.legal_name} · MST: {settings.tax_id}</p>
          <p className="mt-1">Địa chỉ: {settings.address}</p>
          <p className="mt-1">
            Hotline/Zalo 24/7: <a href={phoneHref} className="font-bold text-navy underline">{settings.phone_display}</a> · Email:{" "}
            <a href={`mailto:${settings.email}`} className="font-bold text-navy underline">{settings.email}</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
