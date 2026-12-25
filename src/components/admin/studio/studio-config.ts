export type StudioPageKey =
  | "branding"
  | "home"
  | "product"
  | "shop"
  | "blog"
  | "reviews"
  | "contact";

export type StudioBlockEditType = "inline" | "collection" | "toggle-only";

export interface StudioBlockDef {
  id: string;
  sectionKey?: string;
  label: string;
  summary: string;
  editType: StudioBlockEditType;
}

export interface StudioPageDef {
  key: StudioPageKey;
  label: string;
  shortDesc: string;
  publicHref: string;
  blocks: readonly StudioBlockDef[];
}

export const STUDIO_PAGES: readonly StudioPageDef[] = [
  {
    key: "branding",
    label: "Nhận diện & SEO",
    shortDesc: "Favicon, title, MXH & khối chung",
    publicHref: "/",
    blocks: [
      { id: "branding_meta", label: "Tiêu đề & SEO", summary: "Thẻ title, mẫu trang con và meta description", editType: "inline" },
      { id: "branding_media", label: "Favicon & Ảnh OG", summary: "Icon tab trình duyệt và ảnh chia sẻ Zalo/FB", editType: "inline" },
      { id: "branding_socials", label: "4 kênh Mạng xã hội", summary: "Zalo, Facebook, TikTok, YouTube (trống tự ẩn)", editType: "inline" },
      { id: "global_header", sectionKey: "global_header", label: "Header đầu trang", summary: "Thanh điều hướng kính Navy dùng chung toàn site", editType: "toggle-only" },
      { id: "global_footer", sectionKey: "global_footer", label: "Footer chân trang", summary: "Chân trang 4 cột pháp nhân & liên hệ toàn site", editType: "toggle-only" },
      { id: "global_floating", sectionKey: "global_floating", label: "Nút liên hệ nổi", summary: "Nút gọi / Zalo nổi góc màn hình", editType: "toggle-only" },
    ],
  },
  {
    key: "home",
    label: "Trang chủ",
    shortDesc: "8 khối thực tế trên /",
    publicHref: "/",
    blocks: [
      { id: "home_hero", sectionKey: "home_hero", label: "Hero mở đầu", summary: "Badge, mô tả, 3 chỉ số nổi bật và ảnh Hero", editType: "inline" },
      { id: "home_models", sectionKey: "home_models", label: "Mô hình vận hành", summary: "2 ảnh thẻ quy mô 1–5 máy & chuỗi nhiều điểm", editType: "inline" },
      { id: "home_pricing", sectionKey: "home_pricing", label: "Chi phí minh bạch", summary: "3 thẻ chi phí chính hiển thị trên Trang chủ", editType: "inline" },
      { id: "home_journey", sectionKey: "home_journey", label: "Hành trình triển khai", summary: "Quy trình lắp đặt & hỗ trợ 24/7 (dùng hotline chung)", editType: "toggle-only" },
      { id: "home_stations", sectionKey: "home_stations", label: "Điểm vận hành", summary: "Bản đồ Google My Maps & thẻ điểm rửa xe thực tế", editType: "collection" },
      { id: "home_cashless_chart", sectionKey: "home_cashless_chart", label: "Xu hướng thanh toán QR", summary: "Biểu đồ xu hướng thanh toán không tiền mặt", editType: "toggle-only" },
      { id: "home_faq", sectionKey: "home_faq", label: "Câu hỏi thường gặp", summary: "FAQ phạm vi Trang chủ (scope: home)", editType: "collection" },
      { id: "home_lead_form", sectionKey: "home_lead_form", label: "Form tư vấn", summary: "Biểu mẫu nhận tư vấn cuối Trang chủ", editType: "toggle-only" },
    ],
  },
  {
    key: "product",
    label: "Sản phẩm",
    shortDesc: "8 khối thực tế trên /san-pham",
    publicHref: "/san-pham",
    blocks: [
      { id: "product_hero", sectionKey: "product_hero", label: "Hero sản phẩm", summary: "Giới thiệu BlinkPay (dùng chung ảnh Hero chính)", editType: "inline" },
      { id: "product_system_overview", sectionKey: "product_system_overview", label: "Tổng quan hệ thống", summary: "Sơ đồ các thành phần trạm rửa xe tự phục vụ", editType: "toggle-only" },
      { id: "product_configurator", sectionKey: "product_configurator", label: "Bảng chọn cấu hình", summary: "Lấy trực tiếp sản phẩm từ bảng products", editType: "collection" },
      { id: "product_accessories", sectionKey: "product_accessories", label: "Phụ kiện nổi bật", summary: "Hiển thị 3 sản phẩm đầu từ bảng products", editType: "collection" },
      { id: "product_why_choose", sectionKey: "product_why_choose", label: "Lý do chọn BlinkPay", summary: "Điểm nổi bật về dòng tiền & vận hành", editType: "toggle-only" },
      { id: "product_software", sectionKey: "product_software", label: "Phần mềm quản lý", summary: "Giới thiệu hệ thống theo dõi từ xa 24/7", editType: "toggle-only" },
      { id: "product_payment_terms", sectionKey: "product_payment_terms", label: "Phương án thanh toán", summary: "Nội dung ưu đãi thanh toán trước 100%", editType: "inline" },
      { id: "product_faq", sectionKey: "product_faq", label: "Câu hỏi thường gặp", summary: "FAQ phạm vi Sản phẩm (scope: product)", editType: "collection" },
    ],
  },
  {
    key: "shop",
    label: "Cửa hàng",
    shortDesc: "6 khối thực tế trên /cua-hang",
    publicHref: "/cua-hang",
    blocks: [
      { id: "shop_hero", sectionKey: "shop_hero", label: "Hero cửa hàng", summary: "Thanh tìm kiếm nhanh & thống kê danh mục", editType: "toggle-only" },
      { id: "shop_categories", sectionKey: "shop_categories", label: "6 Nhóm sản phẩm", summary: "Tự đếm theo danh mục từ bảng products", editType: "toggle-only" },
      { id: "shop_new_arrivals", sectionKey: "shop_new_arrivals", label: "Sản phẩm mới", summary: "Sản phẩm có gắn nhãn Mới trong Cửa hàng", editType: "collection" },
      { id: "shop_order_steps", sectionKey: "shop_order_steps", label: "Quy trình đặt hàng", summary: "Các bước đặt mua & lắp đặt thiết bị", editType: "toggle-only" },
      { id: "shop_catalog", sectionKey: "shop_catalog", label: "Danh mục thiết bị", summary: "Quản lý toàn bộ sản phẩm, giá, SKU & ảnh", editType: "collection" },
      { id: "shop_faq", sectionKey: "shop_faq", label: "Hỏi đáp mua hàng", summary: "FAQ phạm vi Cửa hàng (scope: shop)", editType: "collection" },
    ],
  },
  {
    key: "blog",
    label: "Bài viết",
    shortDesc: "4 khối thực tế trên /bai-viet",
    publicHref: "/bai-viet",
    blocks: [
      { id: "blog_hero", sectionKey: "blog_hero", label: "Hero bài viết", summary: "Giới thiệu cẩm nang & số lượng bài viết", editType: "toggle-only" },
      { id: "blog_topics", sectionKey: "blog_topics", label: "8 Chủ đề nổi bật", summary: "Tự đếm số bài theo từng chủ đề", editType: "toggle-only" },
      { id: "blog_roadmap", sectionKey: "blog_roadmap", label: "Lộ trình đọc 4 bước", summary: "Các bài viết gắn cờ roadmap_step 1–4", editType: "collection" },
      { id: "blog_latest_posts", sectionKey: "blog_latest_posts", label: "Danh sách bài viết", summary: "Quản lý soạn thảo Markdown & ảnh bìa", editType: "collection" },
    ],
  },
  {
    key: "reviews",
    label: "Đánh giá",
    shortDesc: "6 khối thực tế trên /danh-gia",
    publicHref: "/danh-gia",
    blocks: [
      { id: "reviews_hero", sectionKey: "reviews_hero", label: "Hero đánh giá Google", summary: "Chỉnh điểm sao trung bình & lượt nhận xét", editType: "inline" },
      { id: "reviews_featured_stations", sectionKey: "reviews_featured_stations", label: "Điểm tiêu biểu", summary: "Lấy từ danh sách Điểm vận hành", editType: "collection" },
      { id: "reviews_social_channels", sectionKey: "reviews_social_channels", label: "Kênh kết nối MXH", summary: "Tự lấy từ 4 link Mạng xã hội chung", editType: "inline" },
      { id: "reviews_all_reviews", sectionKey: "reviews_all_reviews", label: "Tất cả đánh giá", summary: "Quản lý phản hồi thực tế từ khách hàng", editType: "collection" },
      { id: "reviews_videos", sectionKey: "reviews_videos", label: "Video thực tế", summary: "Tự ẩn trên trang chính nếu chưa có video", editType: "collection" },
      { id: "reviews_google_maps", sectionKey: "reviews_google_maps", label: "Bản đồ Google Maps", summary: "Nút mở Google Maps công ty (link chung)", editType: "inline" },
    ],
  },
  {
    key: "contact",
    label: "Liên hệ",
    shortDesc: "5 khối thực tế trên /lien-he",
    publicHref: "/lien-he",
    blocks: [
      { id: "contact_info_cards", sectionKey: "contact_info_cards", label: "Thông tin & Ngân hàng", summary: "Hotline, email, địa chỉ, pháp nhân & STK", editType: "inline" },
      { id: "contact_departments", sectionKey: "contact_departments", label: "4 Bộ phận hỗ trợ", summary: "Kinh doanh, Kỹ thuật, CSKH, Hợp tác", editType: "inline" },
      { id: "contact_regional_reps", sectionKey: "contact_regional_reps", label: "3 Đại diện khu vực", summary: "Thông tin liên hệ theo từng khu vực", editType: "inline" },
      { id: "contact_office_map", sectionKey: "contact_office_map", label: "Bản đồ văn phòng", summary: "Nút chỉ đường Google Maps văn phòng", editType: "inline" },
      { id: "contact_contact_form", sectionKey: "contact_contact_form", label: "Form liên hệ", summary: "Biểu mẫu gửi yêu cầu trực tuyến", editType: "toggle-only" },
    ],
  },
];

const VALID_PAGE_KEYS = new Set<StudioPageKey>(STUDIO_PAGES.map((p) => p.key));

export function normalizeStudioPage(raw: string): StudioPageKey {
  const lower = raw.trim().toLowerCase() as StudioPageKey;
  return VALID_PAGE_KEYS.has(lower) ? lower : "home";
}

export const EDIT_TYPE_BADGE: Record<StudioBlockEditType, { label: string; cls: string }> = {
  inline: { label: "Sửa trực tiếp", cls: "bg-cta/20 text-navy" },
  collection: { label: "Kho dữ liệu", cls: "bg-accent-soft text-navy" },
  "toggle-only": { label: "Ẩn / Hiện", cls: "bg-slate-100 text-slate-600" },
};
