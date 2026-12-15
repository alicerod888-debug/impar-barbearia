import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/server/db";
export default function robots(): MetadataRoute.Robots {
  const base = getEnv("SITE_URL") ?? "http://localhost:3001";
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }], sitemap: `${base}/sitemap.xml` };
}
