import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/server/db";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getEnv("SITE_URL") ?? "http://localhost:3001";
  return [{ url: `${base}/`, changeFrequency: "weekly", priority: 1 }];
}
