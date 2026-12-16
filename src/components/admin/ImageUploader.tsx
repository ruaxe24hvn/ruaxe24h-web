"use client";

import { useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import SmartImage from "@/components/media/SmartImage";
import { ADMIN_BTN_DANGER, ADMIN_BTN_SECONDARY, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";

export interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (publicId: string) => void;
  folder?: string;
  aspectClass?: string;
  hint?: string;
}

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() ?? "";
const CAN_UPLOAD =
  CLOUD_NAME.length > 0 &&
  !CLOUD_NAME.includes("YOUR_CLOUDINARY") &&
  UPLOAD_PRESET.length > 0 &&
  !UPLOAD_PRESET.includes("YOUR_UPLOAD_PRESET");

function extractPublicId(results: unknown): string {
  if (!results || typeof results !== "object") return "";
  const info = (results as { info?: unknown }).info;
  if (info && typeof info === "object" && "public_id" in info) {
    const pid = (info as { public_id?: unknown }).public_id;
    return typeof pid === "string" ? pid : "";
  }
  return "";
}

export default function ImageUploader({
  label,
  value,
  onChange,
  folder = "ruaxe24h",
  aspectClass = "aspect-[16/10]",
  hint,
}: ImageUploaderProps) {
  const [uploadError, setUploadError] = useState("");
  const current = value.trim();

  return (
    <div className="space-y-2.5 rounded-2xl border border-line bg-surface-alt p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={ADMIN_LABEL.replace("mb-1.5 ", "")}>{label}</span>
        {current ? (
          <span className="max-w-full truncate font-mono text-xs text-muted" title={current}>
            {current}
          </span>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <SmartImage
          publicId={current || null}
          alt={label}
          aspectClass={aspectClass}
          sizes="(max-width: 768px) 100vw, 400px"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CAN_UPLOAD ? (
          <CldUploadWidget
            uploadPreset={UPLOAD_PRESET}
            options={{
              multiple: false,
              maxFiles: 1,
              resourceType: "image",
              folder,
              sources: ["local", "url", "camera"],
            }}
            onSuccess={(results, widget) => {
              const pid = extractPublicId(results);
              if (pid) {
                setUploadError("");
                onChange(pid);
              }
              widget.close();
            }}
            onError={() => {
              setUploadError("Không thể tải ảnh lên Cloudinary. Kiểm tra kết nối hoặc Upload Preset.");
            }}
          >
            {({ open }) => (
              <button type="button" onClick={() => open()} className={ADMIN_BTN_SECONDARY}>
                {current ? (
                  <>
                    <RefreshCw className="size-4 text-accent" aria-hidden="true" />
                    Đổi ảnh
                  </>
                ) : (
                  <>
                    <ImagePlus className="size-4 text-accent" aria-hidden="true" />
                    Tải ảnh lên
                  </>
                )}
              </button>
            )}
          </CldUploadWidget>
        ) : (
          <p className="text-xs text-muted">
            Chưa cấu hình Cloudinary preset — có thể nhập trực tiếp public ID bên dưới.
          </p>
        )}

        {current ? (
          <button
            type="button"
            onClick={() => {
              setUploadError("");
              onChange("");
            }}
            className={ADMIN_BTN_DANGER}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Xóa ảnh
          </button>
        ) : null}
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cloudinary public_id (vd: ruaxe24h/hero-tram-1) hoặc /images/..."
        aria-label={`Mã ảnh Cloudinary cho ${label}`}
        className={ADMIN_INPUT}
      />

      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      {uploadError ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
