"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { uploadAdminImageAction } from "@/app/admin/actions/upload";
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
const CAN_CLOUD_WIDGET =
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

function getSourceBadge(src: string): string | null {
  if (!src) return null;
  if (/^https?:\/\//i.test(src)) return "Link ảnh trực tiếp";
  if (src.startsWith("/")) return "Ảnh nội bộ";
  return "Cloudinary ID";
}

export default function ImageUploader({
  label,
  value,
  onChange,
  folder = "ruaxe24h",
  aspectClass = "aspect-[16/10]",
  hint,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"upload" | "link">("upload");
  const [dragOver, setDragOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isUploading, startUpload] = useTransition();

  const current = value.trim();
  const sourceBadge = getSourceBadge(current);

  function handleFile(file: File | undefined | null) {
    if (!file) return;
    setStatusMessage(null);
    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", folder);

    startUpload(async () => {
      const res = await uploadAdminImageAction(formData);
      if (res.ok && res.data?.value) {
        onChange(res.data.value);
        setStatusMessage({ ok: true, text: res.message });
      } else {
        setStatusMessage({ ok: false, text: res.message });
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  }

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface-alt p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={ADMIN_LABEL.replace("mb-1.5 ", "")}>{label}</span>
        {sourceBadge ? (
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-navy shadow-xs">
            {sourceBadge}
          </span>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <SmartImage
          publicId={current || null}
          alt={label}
          aspectClass={aspectClass}
          sizes="(max-width: 768px) 100vw, 480px"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={`Cách thêm ảnh cho ${label}`}
          className="inline-flex rounded-xl border border-line bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "upload"}
            onClick={() => {
              setMode("upload");
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors duration-200 ${
              mode === "upload" ? "bg-navy text-white" : "text-navy hover:bg-surface-alt"
            }`}
          >
            <Upload className="size-3.5" aria-hidden="true" />
            Tải ảnh trực tiếp
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "link"}
            onClick={() => {
              setMode("link");
              setStatusMessage(null);
            }}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors duration-200 ${
              mode === "link" ? "bg-navy text-white" : "text-navy hover:bg-surface-alt"
            }`}
          >
            <Link2 className="size-3.5" aria-hidden="true" />
            Gắn link ảnh
          </button>
        </div>

        {current ? (
          <button
            type="button"
            onClick={() => {
              setStatusMessage(null);
              onChange("");
            }}
            className={`${ADMIN_BTN_DANGER} min-h-9 px-3 py-1.5 text-xs`}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Xóa ảnh
          </button>
        ) : null}
      </div>

      {mode === "upload" ? (
        <div className="space-y-2.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors duration-200 ${
              dragOver
                ? "border-accent bg-accent-soft/60"
                : "border-line bg-white hover:border-accent/60"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              disabled={isUploading}
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="sr-only"
              aria-label={`Chọn tệp ảnh tải lên cho ${label}`}
            />
            {isUploading ? (
              <>
                <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
                <p className="text-xs font-bold text-navy">Đang tải ảnh lên...</p>
              </>
            ) : (
              <>
                <ImagePlus className="size-6 text-accent" aria-hidden="true" />
                <p className="text-xs font-semibold text-navy">
                  Kéo thả ảnh vào đây hoặc chọn từ máy tính
                </p>
                <p className="text-[11px] text-muted">
                  Hỗ trợ JPG, PNG, WebP, GIF, SVG, ICO (tối đa 5MB)
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 py-1.5 text-xs`}
                  >
                    <Upload className="size-3.5 text-accent" aria-hidden="true" />
                    Chọn ảnh từ máy
                  </button>
                  {CAN_CLOUD_WIDGET ? (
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
                          setStatusMessage({ ok: true, text: "Đã chọn ảnh từ Cloudinary." });
                          onChange(pid);
                        }
                        widget.close();
                      }}
                      onError={() => {
                        setStatusMessage({
                          ok: false,
                          text: "Không thể mở Cloudinary Widget. Hãy thử tải trực tiếp hoặc gắn link ảnh.",
                        });
                      }}
                    >
                      {({ open }) => (
                        <button
                          type="button"
                          onClick={() => open()}
                          className={`${ADMIN_BTN_SECONDARY} min-h-9 px-3 py-1.5 text-xs`}
                        >
                          Mở thư viện Cloudinary
                        </button>
                      )}
                    </CldUploadWidget>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setStatusMessage(null);
              onChange(e.target.value);
            }}
            placeholder="https://... hoặc /images/... hoặc Cloudinary public_id"
            aria-label={`Đường dẫn ảnh cho ${label}`}
            className={ADMIN_INPUT}
          />
          <p className="text-[11px] text-muted">
            Chấp nhận link ảnh trực tiếp (`https://...`), ảnh trong `public/images/...` hoặc mã Cloudinary `public_id`.
          </p>
        </div>
      )}

      {current ? (
        <p className="truncate font-mono text-[11px] text-muted" title={current}>
          Giá trị đang lưu: {current}
        </p>
      ) : null}

      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      {statusMessage ? (
        <p
          role={statusMessage.ok ? "status" : "alert"}
          className={`text-xs font-semibold ${
            statusMessage.ok ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {statusMessage.text}
        </p>
      ) : null}
    </div>
  );
}
