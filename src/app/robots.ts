import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/default-data";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: `${RESOLVED_SITE_URL}/sitemap.xml`,
    host: RESOLVED_SITE_URL,
  };
}
