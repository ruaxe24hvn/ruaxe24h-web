import type { PostgrestError } from "@supabase/supabase-js";

export interface StudioDbErrorBanner {
  kind: "missing_table" | "error";
  title: string;
  message: string;
  code?: string | null;
  details?: string | null;
  hint?: string | null;
  missingServiceRoleKey?: boolean;
}

/**
 * Chỉ coi là thiếu bảng Studio khi mã lỗi Postgres/PostgREST chính xác là
 * `42P01` (undefined_table) hoặc `PGRST205` (table not in schema cache).
 */
export function isStudioMissingTableCode(
  error: Pick<PostgrestError, "code"> | null | undefined,
): boolean {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

function buildRawSummary(error: PostgrestError): string {
  const parts: string[] = [];
  if (error.code) parts.push(`[${error.code}]`);
  if (error.message) parts.push(error.message);
  if (error.details) parts.push(`Chi tiết: ${error.details}`);
  if (error.hint) parts.push(`Gợi ý: ${error.hint}`);
  return parts.join(" ").trim();
}

/**
 * Định dạng lỗi DB trong Server Actions của Studio mà luôn giữ nguyên mã lỗi
 * và thông điệp gốc; chỉ nhắc chạy migration SQL khi mã lỗi là `42P01` hoặc `PGRST205`.
 */
export function formatStudioDbError(
  error: PostgrestError | null | undefined,
  fallback: string,
  options?: { hasServiceRole?: boolean },
): string {
  if (!error) return fallback;
  const rawSummary = buildRawSummary(error);

  if (isStudioMissingTableCode(error)) {
    return `${fallback} — Bảng Studio chưa tồn tại trên Supabase. Hãy chạy file supabase/migrations/20261226070000_create_studio_pages.sql. Lỗi gốc: ${rawSummary}`;
  }

  if (error.code === "42501") {
    const roleHint =
      options?.hasServiceRole === false
        ? " Máy chủ hiện thiếu SUPABASE_SERVICE_ROLE_KEY nên không vượt qua được RLS."
        : "";
    return `${fallback} — Lỗi quyền truy cập (RLS).${roleHint} Lỗi gốc: ${rawSummary}`;
  }

  if (error.code === "23505") {
    return `${fallback} — Giá trị bị trùng lặp (ví dụ: slug đã tồn tại). Lỗi gốc: ${rawSummary}`;
  }

  return rawSummary ? `${fallback} — ${rawSummary}` : fallback;
}

/**
 * Tạo dữ liệu banner hiển thị trên `/admin/site-builder` hoặc trang preview.
 * `kind: "missing_table"` CHỈ được trả về khi mã lỗi là `42P01` hoặc `PGRST205`.
 */
export function buildStudioLoadBanner(
  error: PostgrestError,
  tableLabel: string,
  hasServiceRole: boolean,
): StudioDbErrorBanner {
  if (isStudioMissingTableCode(error)) {
    return {
      kind: "missing_table",
      title: `Chưa chạy migration SQL cho ${tableLabel} trên Supabase`,
      message: error.message || `Không tìm thấy ${tableLabel} trên Supabase.`,
      code: error.code ?? null,
      details: error.details ?? null,
      hint: error.hint ?? null,
      missingServiceRoleKey: false,
    };
  }

  const title =
    error.code === "42501"
      ? `Lỗi quyền RLS khi đọc ${tableLabel}`
      : `Lỗi truy vấn ${tableLabel} từ Supabase`;

  return {
    kind: "error",
    title,
    message: error.message || `Không thể truy vấn ${tableLabel}.`,
    code: error.code ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null,
    missingServiceRoleKey: !hasServiceRole,
  };
}
