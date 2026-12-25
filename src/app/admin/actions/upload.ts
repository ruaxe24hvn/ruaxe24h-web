"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSupabaseAdmin, requireAdmin, type ActionResult } from "@/lib/admin-auth";

export interface UploadedImageData {
  value: string;
  source: "cloudinary" | "supabase" | "local";
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

function sanitizeFolder(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, "")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");
  return cleaned || "ruaxe24h";
}

function sanitizeFilename(rawName: string, mimeType: string): string {
  const extFromMime = MIME_TO_EXT[mimeType] ?? "png";
  const base = rawName
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${base || "anh"}-${Date.now()}.${extFromMime}`;
}

async function tryCloudinaryUpload(
  file: File,
  folder: string,
): Promise<UploadedImageData | null> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() ?? "";
  if (
    !cloudName ||
    cloudName.toLowerCase().includes("your_cloudinary") ||
    !uploadPreset ||
    uploadPreset.toLowerCase().includes("your_upload_preset")
  ) {
    return null;
  }

  try {
    const body = new FormData();
    body.set("file", file);
    body.set("upload_preset", uploadPreset);
    body.set("folder", folder);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: "POST", body },
    );
    if (!res.ok) return null;

    const json = (await res.json()) as { public_id?: unknown; secure_url?: unknown };
    const value =
      (typeof json.public_id === "string" && json.public_id.trim()) ||
      (typeof json.secure_url === "string" && json.secure_url.trim()) ||
      "";
    return value ? { value, source: "cloudinary" } : null;
  } catch {
    return null;
  }
}

async function trySupabaseStorageUpload(
  file: File,
  objectPath: string,
): Promise<UploadedImageData | null> {
  const supabase = await createSupabaseAdmin();
  if (!supabase) return null;

  const bucketName = "media";
  const buffer = Buffer.from(await file.arrayBuffer());

  const runUpload = () =>
    supabase.storage.from(bucketName).upload(objectPath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  let { error } = await runUpload();
  if (error && /bucket.*not found/i.test(error.message)) {
    const created = await supabase.storage.createBucket(bucketName, { public: true });
    if (!created.error) {
      ({ error } = await runUpload());
    }
  }

  if (error) return null;

  const { data } = supabase.storage.from(bucketName).getPublicUrl(objectPath);
  const publicUrl = data?.publicUrl?.trim() ?? "";
  return publicUrl ? { value: publicUrl, source: "supabase" } : null;
}

async function tryLocalDevUpload(
  file: File,
  objectPath: string,
): Promise<UploadedImageData | null> {
  if (process.env.NODE_ENV === "production") return null;

  try {
    const targetPath = path.join(process.cwd(), "public", "uploads", objectPath);
    const dir = path.dirname(targetPath);
    await mkdir(dir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, buffer);
    return { value: `/uploads/${objectPath}`, source: "local" };
  } catch {
    return null;
  }
}

/**
 * Tải ảnh trực tiếp từ máy tính trong khu vực `/admin`.
 * Thứ tự lưu trữ: Cloudinary Unsigned API -> Supabase Storage (`media`) -> `public/uploads/` (local dev).
 */
export async function uploadAdminImageAction(
  formData: FormData,
): Promise<ActionResult<UploadedImageData>> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const rawFile = formData.get("file");
  if (!(rawFile instanceof File) || rawFile.size === 0) {
    return { ok: false, message: "Vui lòng chọn một tệp ảnh hợp lệ để tải lên." };
  }

  if (!ALLOWED_MIME_TYPES.has(rawFile.type)) {
    return {
      ok: false,
      message: "Định dạng chưa hỗ trợ. Chỉ chấp nhận JPG, PNG, WebP, GIF, SVG hoặc ICO.",
    };
  }

  if (rawFile.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, message: "Dung lượng ảnh vượt quá giới hạn 5MB." };
  }

  const folder = sanitizeFolder(String(formData.get("folder") ?? "ruaxe24h"));
  const fileName = sanitizeFilename(rawFile.name, rawFile.type);
  const objectPath = `${folder}/${fileName}`;

  const cloudinaryResult = await tryCloudinaryUpload(rawFile, folder);
  if (cloudinaryResult) {
    return { ok: true, message: "Đã tải ảnh lên Cloudinary thành công.", data: cloudinaryResult };
  }

  const supabaseResult = await trySupabaseStorageUpload(rawFile, objectPath);
  if (supabaseResult) {
    return {
      ok: true,
      message: "Đã tải ảnh lên Supabase Storage thành công.",
      data: supabaseResult,
    };
  }

  const localResult = await tryLocalDevUpload(rawFile, objectPath);
  if (localResult) {
    return {
      ok: true,
      message: "Đã lưu ảnh tạm trong máy (public/uploads) để xem trước nhanh.",
      data: localResult,
    };
  }

  return {
    ok: false,
    message:
      "Chưa cấu hình kho lưu ảnh đám mây (Cloudinary preset hoặc SUPABASE_SERVICE_ROLE_KEY). Bạn có thể chuyển sang tab \"Gắn link ảnh\" để dán đường dẫn ảnh trực tiếp.",
  };
}
