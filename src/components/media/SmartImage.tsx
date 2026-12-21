"use client";

import Image from "next/image";
import { useState } from "react";
import { CldImage } from "next-cloudinary";
import { BRAND } from "@/lib/default-data";

export interface SmartImageProps {
  publicId?: string | null;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
const HAS_CLOUDINARY = CLOUD_NAME.length > 0 && !CLOUD_NAME.includes("YOUR_CLOUDINARY");

/**
 * Wrapper cho Cloudinary CldImage (f_auto, q_auto).
 * Nếu chưa có publicId hoặc ảnh lỗi, hiển thị khung giữ tỷ lệ sạch kèm logo thương hiệu.
 */
export default function SmartImage({
  publicId,
  alt,
  width = 800,
  height = 600,
  fill = false,
  aspectClass = "aspect-[4/3]",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  className = "",
  imgClassName = "object-cover",
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const src = publicId?.trim() ?? "";
  const isLocal = src.startsWith("/");
  const canRenderCld = !failed && src.length > 0 && !isLocal && HAS_CLOUDINARY;
  const canRenderLocal = !failed && isLocal;

  if (!canRenderCld && !canRenderLocal) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-line bg-surface-alt p-6 text-center ${
          fill ? "h-full w-full" : aspectClass
        } ${className}`.trim()}
      >
        <span className="flex size-16 items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
          <Image
            src={BRAND.logo}
            alt=""
            aria-hidden="true"
            width={56}
            height={56}
            className="h-full w-full rounded-lg object-contain"
          />
        </span>
        <span className="text-xs font-semibold tracking-wide text-navy">{BRAND.fullName}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${fill ? "h-full w-full" : aspectClass} ${className}`.trim()}
    >
      {canRenderLocal ? (
        <Image
          src={src}
          alt={alt}
          {...(fill ? { fill: true } : { width, height })}
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className={`h-full w-full ${imgClassName}`.trim()}
        />
      ) : (
        <CldImage
          src={src}
          alt={alt}
          {...(fill ? { fill: true } : { width, height })}
          sizes={sizes}
          priority={priority}
          format="auto"
          quality="auto"
          onError={() => setFailed(true)}
          className={`h-full w-full ${imgClassName}`.trim()}
        />
      )}
    </div>
  );
}
