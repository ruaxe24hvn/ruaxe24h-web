export const ADMIN_SESSION_COOKIE = "ruaxe24h_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface AdminSessionPayload {
  u: string;
  role: "super_admin";
  exp: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function getPrimaryAdminCredentials(): { username: string; password: string } {
  return {
    username: (process.env.ADMIN_USERNAME?.trim() || "admin").toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "ezwash@2026",
  };
}

function getSessionSecret(): string {
  const base =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "ruaxe24h-ezwash-admin-session-v1";
  return `${base}::ruaxe24h_admin_session_v1`;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(b64url: string): Uint8Array | null {
  try {
    const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function utf8ToBase64Url(value: string): string {
  return bytesToBase64Url(textEncoder.encode(value));
}

function base64UrlToUtf8(b64url: string): string | null {
  const bytes = base64UrlToBytes(b64url);
  if (!bytes) return null;
  try {
    return textDecoder.decode(bytes);
  } catch {
    return null;
  }
}

async function timingSafeEqualStrings(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", textEncoder.encode(a)),
    crypto.subtle.digest("SHA-256", textEncoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signPayload(payloadB64: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payloadB64));
  return bytesToBase64Url(new Uint8Array(sig));
}

export async function verifyPrimaryAdminCredentials(
  usernameInput: string,
  passwordInput: string,
): Promise<boolean> {
  const creds = getPrimaryAdminCredentials();
  const [userOk, passOk] = await Promise.all([
    timingSafeEqualStrings(usernameInput.trim().toLowerCase(), creds.username),
    timingSafeEqualStrings(passwordInput, creds.password),
  ]);
  return userOk && passOk;
}

export async function createAdminSessionToken(username: string): Promise<string> {
  const payload: AdminSessionPayload = {
    u: username.trim().toLowerCase(),
    role: "super_admin",
    exp: Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000,
  };
  const payloadB64 = utf8ToBase64Url(JSON.stringify(payload));
  const sigB64 = await signPayload(payloadB64);
  return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null,
): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payloadB64, sigB64] = parts;

  const expectedSig = await signPayload(payloadB64);
  const sigValid = await timingSafeEqualStrings(sigB64, expectedSig);
  if (!sigValid) return null;

  const rawJson = base64UrlToUtf8(payloadB64);
  if (!rawJson) return null;

  try {
    const parsed = JSON.parse(rawJson) as Partial<AdminSessionPayload>;
    if (
      typeof parsed.u !== "string" ||
      parsed.u.trim().length === 0 ||
      parsed.role !== "super_admin" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return { u: parsed.u, role: "super_admin", exp: parsed.exp };
  } catch {
    return null;
  }
}

export function getAdminSessionCookieOptions(maxAge = ADMIN_SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
