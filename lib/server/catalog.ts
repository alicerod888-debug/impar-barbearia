import { getDb } from "./db";
import { fallbackServices } from "../site";
import type { Catalog } from "../types";

export async function getCatalog(): Promise<Catalog> {
  const db = getDb();
  if (!db) return { configured: false, services: fallbackServices, professionals: [], hours: [] };
  try {
    const [s, p, h] = await Promise.all([
      db.from("services").select("*").eq("active", true).order("sort_order").order("created_at"),
      db.from("professionals").select("*").eq("active", true).order("sort_order").order("created_at"),
      db.from("business_hours").select("*").order("weekday"),
    ]);
    if (s.error || p.error || h.error) throw new Error(s.error?.message ?? p.error?.message ?? h.error?.message);
    return { configured: true, services: s.data ?? [], professionals: p.data ?? [], hours: h.data ?? [] };
  } catch (e) {
    console.error("catalog_error", e);
    return { configured: false, services: fallbackServices, professionals: [], hours: [] };
  }
}
