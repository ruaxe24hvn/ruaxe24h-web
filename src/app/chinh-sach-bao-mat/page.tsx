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
const PAGE_TITLE = "Chính sách bảo mật dữ liệu cá nhân";
const PAGE_DESC =
  "Chính sách bảo mật và xử lý dữ liệu cá nhân của Công ty TNHH EZ Wash (Rửa xe 24h) tuân thủ Nghị định 13/2023/NĐ-CP.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/chinh-sach-bao-mat"),
  ]);
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();

  if (studioPage) {
    const title = studioPage.seo_title?.trim() || PAGE_TITLE;
    const description = studioPage.seo_description?.trim() || PAGE_DESC;
    const ogImg = studioPage.og_image?.trim()
      ? resolveMediaUrl(studioPage.og_image, BRAND.logo, "f_auto,q_auto,w_1200,h_630,c_fill")
      : BRAND.logo;
    return {
      title,
      description,
      alternates: { canonical: `${RESOLVED_SITE_URL}/chinh-sach-bao-mat` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/chinh-sach-bao-mat`,
        siteName: fullName,
        title: `${title} | ${fullName}`,
        description,
        images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
      },
    };
  }

  return {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    alternates: { canonical: "/chinh-sach-bao-mat" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/chinh-sach-bao-mat`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function ChinhSachBaoMatPage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings] = await Promise.all([
    getPublishedStudioPage("/chinh-sach-bao-mat"),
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
          { "@type": "ListItem", position: 2, name: PAGE_TITLE, item: `${RESOLVED_SITE_URL}/chinh-sach-bao-mat` },
        ],
      },
      {
        "@type": "WebPage",
        name: studioPage?.seo_title?.trim() || PAGE_TITLE,
        url: `${RESOLVED_SITE_URL}/chinh-sach-bao-mat`,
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
          pageSlug="/chinh-sach-bao-mat"
          systemData={{ settings }}
        />
      </>
    );
  }

  const sections = [
    {
      title: "1. Đơn vị kiểm soát và xử lý dữ liệu cá nhân",
      body: `Website ruaxe24h.vn do ${settings.legal_name} (Mã số thuế: ${settings.tax_id}, địa chỉ: ${settings.address}) trực tiếp quản lý và vận hành. Chúng tôi cam kết bảo vệ dữ liệu cá nhân của khách hàng tuân thủ quy định pháp luật Việt Nam hiện hành, bao gồm Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.`,
    },
    {
      title: "2. Loại dữ liệu cá nhân được thu thập",
      body: "Khi quý khách gửi biểu mẫu tư vấn, yêu cầu báo giá, đặt hàng thiết bị hoặc liên hệ hỗ trợ, chúng tôi chỉ thu thập các thông tin cần thiết gồm: họ và tên, số điện thoại, địa chỉ email (nếu cung cấp), tỉnh/thành phố lắp đặt, bộ phận cần liên hệ và nội dung nhu cầu kỹ thuật hoặc danh sách thiết bị quan tâm.",
    },
    {
      title: "3. Mục đích xử lý dữ liệu",
      body: "Dữ liệu cá nhân chỉ được sử dụng cho các mục đích minh bạch sau: liên hệ tư vấn mô hình đầu tư và gửi báo giá; xác nhận đơn hàng, giao vận và lắp đặt thiết bị; cung cấp dịch vụ bảo hành, bảo trì kỹ thuật 24/7; xuất hóa đơn, hợp đồng và thực hiện nghĩa vụ pháp lý liên quan.",
    },
    {
      title: "4. Phạm vi chia sẻ và cam kết không mua bán dữ liệu",
      body: `${settings.legal_name} tuyệt đối không bán, cho thuê hoặc trao đổi dữ liệu cá nhân của khách hàng cho bên thứ ba vì mục đích thương mại. Dữ liệu chỉ được chia sẻ ở mức tối thiểu với đơn vị vận chuyển hoặc kỹ thuật viên lắp đặt được ủy quyền khi cần bàn giao thiết bị tại địa điểm của khách hàng.`,
    },
    {
      title: "5. Thời gian lưu trữ và biện pháp bảo mật",
      body: "Thông tin khách hàng được lưu trữ trong suốt thời gian tư vấn, thực hiện hợp đồng, thời hạn bảo hành thiết bị và theo thời hạn lưu trữ chứng từ kế toán theo quy định pháp luật. Toàn bộ dữ liệu truyền tải trên website được mã hóa qua giao thức HTTPS và phân quyền kiểm soát truy cập nội bộ chặt chẽ.",
    },
    {
      title: "6. Quyền của khách hàng đối với dữ liệu cá nhân",
      body: `Quý khách có toàn quyền yêu cầu truy cập, chỉnh sửa, rút lại sự đồng ý hoặc yêu cầu xóa dữ liệu cá nhân đã gửi cho chúng tôi bất kỳ lúc nào thông qua email ${settings.email} hoặc Hotline/Zalo ${settings.phone_display}. Chúng tôi cam kết tiếp nhận và xử lý yêu cầu trong thời hạn sớm nhất theo quy định.`,
    },
  ];

  return (
    <div className="bg-white py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="container-site max-w-4xl">
        <nav aria-label="Đường dẫn" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-navy">Trang chủ</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span className="font-semibold text-navy">{PAGE_TITLE}</span>
        </nav>

        <header className="rounded-3xl bg-navy p-8 text-white md:p-10">
          <p className="eyebrow-pill bg-navy-light text-accent">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Pháp lý & Bảo mật
          </p>
          <h1 className="heading-section mt-4">{PAGE_TITLE}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 md:text-base">
            Áp dụng cho mọi khách hàng, đối tác truy cập và gửi thông tin trên hệ thống website chính thức của {settings.brand_name} {settings.brand_tagline}.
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
          <p className="font-extrabold text-navy">Đầu mối tiếp nhận yêu cầu về dữ liệu cá nhân</p>
          <p className="mt-1">{settings.legal_name} · MST: {settings.tax_id}</p>
          <p className="mt-1">Địa chỉ: {settings.address}</p>
          <p className="mt-1">
            Hotline/Zalo: <a href={phoneHref} className="font-bold text-navy underline">{settings.phone_display}</a> · Email:{" "}
            <a href={`mailto:${settings.email}`} className="font-bold text-navy underline">{settings.email}</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
