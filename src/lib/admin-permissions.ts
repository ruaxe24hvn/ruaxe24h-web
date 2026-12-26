export type AdminPermission =
  | "view_overview"
  | "manage_leads"
  | "manage_site"
  | "manage_products"
  | "manage_content"
  | "manage_users";

export type AdminRoleKey =
  | "super_admin"
  | "manager"
  | "product_manager"
  | "content_editor"
  | "sales"
  | "custom";

export interface AdminAccountRecord {
  id: string;
  email: string;
  full_name: string;
  role: AdminRoleKey;
  permissions: AdminPermission[];
  is_active: boolean;
  auth_user_id?: string | null;
  note?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const ALL_ADMIN_PERMISSIONS: readonly AdminPermission[] = [
  "view_overview",
  "manage_leads",
  "manage_site",
  "manage_products",
  "manage_content",
  "manage_users",
];

export const ADMIN_PERMISSION_META: Record<
  AdminPermission,
  { label: string; description: string; routes: string }
> = {
  view_overview: {
    label: "Xem Tổng quan",
    description: "Xem số liệu thống kê tổng thể website tại trang Tổng quan.",
    routes: "/admin",
  },
  manage_leads: {
    label: "Quản lý Khách hàng",
    description: "Xem, đổi trạng thái và xóa yêu cầu tư vấn / đặt hàng.",
    routes: "/admin/leads",
  },
  manage_site: {
    label: "Studio Giao diện & Cài đặt",
    description: "Chỉnh giao diện Studio, cài đặt chung, Favicon, NAP và bật/tắt Header/Footer/Nút nổi.",
    routes: "/admin/site-builder, /admin/settings",
  },
  manage_products: {
    label: "Sản phẩm & Bảng giá",
    description: "Thêm, sửa, xóa thiết bị, phụ kiện, gói lắp đặt và tùy chọn bảng giá.",
    routes: "/admin/products",
  },
  manage_content: {
    label: "Tạo & sửa Nội dung",
    description: "Quản lý bài viết, điểm lắp, đánh giá, video và câu hỏi FAQ.",
    routes: "/admin/posts, /admin/content",
  },
  manage_users: {
    label: "Tài khoản & Phân quyền",
    description: "Thêm/bớt tài khoản quản trị, đổi mật khẩu, khóa và chia quyền.",
    routes: "/admin/users",
  },
};

export const ADMIN_ROLE_PRESETS: ReadonlyArray<{
  key: AdminRoleKey;
  label: string;
  description: string;
  permissions: readonly AdminPermission[];
  badgeCls: string;
}> = [
  {
    key: "super_admin",
    label: "Quản trị tối cao",
    description: "Toàn quyền truy cập mọi tính năng, nội dung và phân quyền.",
    permissions: ALL_ADMIN_PERMISSIONS,
    badgeCls: "bg-navy text-white border-navy",
  },
  {
    key: "manager",
    label: "Quản lý vận hành",
    description: "Quản lý khách hàng, Studio, sản phẩm và nội dung (không sửa phân quyền).",
    permissions: [
      "view_overview",
      "manage_leads",
      "manage_site",
      "manage_products",
      "manage_content",
    ],
    badgeCls: "bg-accent-soft text-navy border-accent/40",
  },
  {
    key: "product_manager",
    label: "Quản lý sản phẩm",
    description: "Tập trung thêm/sửa thiết bị, phụ kiện, giá và hình ảnh Cửa hàng.",
    permissions: ["view_overview", "manage_products"],
    badgeCls: "bg-amber-50 text-amber-900 border-amber-300",
  },
  {
    key: "content_editor",
    label: "Biên tập nội dung",
    description: "Viết bài Markdown, cập nhật điểm lắp, đánh giá, video và FAQ.",
    permissions: ["view_overview", "manage_content"],
    badgeCls: "bg-emerald-50 text-emerald-800 border-emerald-300",
  },
  {
    key: "sales",
    label: "Tư vấn khách hàng",
    description: "Theo dõi và xử lý yêu cầu tư vấn, đơn hàng mới từ khách.",
    permissions: ["view_overview", "manage_leads"],
    badgeCls: "bg-cta/15 text-navy border-cta/50",
  },
  {
    key: "custom",
    label: "Tùy chỉnh quyền",
    description: "Tự chọn từng quyền cụ thể theo nhu cầu nhân sự.",
    permissions: ["view_overview"],
    badgeCls: "bg-slate-100 text-slate-700 border-slate-300",
  },
];

const PERMISSION_SET = new Set<string>(ALL_ADMIN_PERMISSIONS);

export function normalizePermissions(raw: unknown): AdminPermission[] {
  if (!Array.isArray(raw)) return ["view_overview"];
  const seen = new Set<AdminPermission>();
  for (const item of raw) {
    if (typeof item === "string" && PERMISSION_SET.has(item)) {
      seen.add(item as AdminPermission);
    }
  }
  if (seen.size === 0) return ["view_overview"];
  return ALL_ADMIN_PERMISSIONS.filter((p) => seen.has(p));
}

export function getPresetPermissions(role: AdminRoleKey): AdminPermission[] {
  const found = ADMIN_ROLE_PRESETS.find((r) => r.key === role);
  return [...(found?.permissions ?? ["view_overview"])];
}

export function inferRoleFromPermissions(permissions: readonly AdminPermission[]): AdminRoleKey {
  const target = new Set(permissions);
  for (const preset of ADMIN_ROLE_PRESETS) {
    if (preset.key === "custom") continue;
    if (
      preset.permissions.length === target.size &&
      preset.permissions.every((p) => target.has(p))
    ) {
      return preset.key;
    }
  }
  return "custom";
}

export function getRoleMeta(role: AdminRoleKey) {
  return (
    ADMIN_ROLE_PRESETS.find((r) => r.key === role) ??
    ADMIN_ROLE_PRESETS[ADMIN_ROLE_PRESETS.length - 1]
  );
}

export function hasAdminPermission(
  permissions: readonly AdminPermission[],
  required: AdminPermission,
): boolean {
  return permissions.includes(required);
}
