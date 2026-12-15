import { getDb, json, notConfigured } from "@/lib/server/db";
const UUID = /^[0-9a-f-]{36}$/i, DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const db = getDb(); if (!db) return notConfigured();
  const q = new URL(req.url).searchParams;
  const from = q.get("from") ?? "", service = q.get("service") ?? "", pro = q.get("professional");
  const days = Math.min(Math.max(parseInt(q.get("days") ?? "31", 10) || 31, 1), 62);
  if (!DATE.test(from) || !UUID.test(service) || (pro && !UUID.test(pro))) return json({ error: "invalid_params" }, 400);
  const { data, error } = await db.rpc("get_available_days", { p_from: from, p_days: days, p_service: service, p_professional: pro || null });
  if (error) return json({ error: "db_error", message: error.message }, 500);
  return json({ days: (data ?? []).map((r: { day: string }) => r.day) });
}
