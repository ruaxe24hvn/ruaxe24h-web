export interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

export type SupabaseEnvVarName =
  | "NEXT_PUBLIC_SUPABASE_URL"
  | "NEXT_PUBLIC_SUPABASE_ANON_KEY";

export interface SupabaseEnvValidation {
  valid: boolean;
  config: SupabaseEnvConfig | null;
  missingOrInvalid: SupabaseEnvVarName[];
  errorMessage: string | null;
}

const URL_PLACEHOLDERS = [
  "your_project_id",
  "your-project-id",
  "your_supabase_url",
  "your-supabase-url",
];

const KEY_PLACEHOLDERS = [
  "your_supabase_anon_key",
  "your-supabase-anon-key",
  "your_anon_key",
  "your-anon-key",
];

function isValidSupabaseUrl(raw: string): boolean {
  if (!raw.startsWith("https://") && !raw.startsWith("http://")) {
    return false;
  }
  const lower = raw.toLowerCase();
  if (URL_PLACEHOLDERS.some((token) => lower.includes(token))) {
    return false;
  }
  try {
    const parsed = new URL(raw);
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidSupabaseAnonKey(raw: string): boolean {
  if (raw.length === 0) {
    return false;
  }
  const lower = raw.toLowerCase();
  if (KEY_PLACEHOLDERS.some((token) => lower.includes(token))) {
    return false;
  }
  return true;
}

/**
 * Kiểm tra đồng nhất biến môi trường Supabase cho cả Client, Server và Middleware.
 * Truy cập tĩnh `process.env.NEXT_PUBLIC_*` để Next.js/Turbopack inline đúng vào Client bundle.
 */
export function validateSupabaseEnv(): SupabaseEnvValidation {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  const missingOrInvalid: SupabaseEnvVarName[] = [];

  if (!isValidSupabaseUrl(url)) {
    missingOrInvalid.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!isValidSupabaseAnonKey(anonKey)) {
    missingOrInvalid.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  if (missingOrInvalid.length > 0) {
    return {
      valid: false,
      config: null,
      missingOrInvalid,
      errorMessage: `Thiếu hoặc sai cấu hình biến môi trường Supabase: ${missingOrInvalid.join(" và ")}.`,
    };
  }

  return {
    valid: true,
    config: { url, anonKey },
    missingOrInvalid: [],
    errorMessage: null,
  };
}

export function getSupabaseEnvConfig(): SupabaseEnvConfig | null {
  return validateSupabaseEnv().config;
}
