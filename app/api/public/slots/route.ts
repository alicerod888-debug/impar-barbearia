import { getDb, json, notConfigured } from "@/lib/server/db";
const UUID = /^[0-9a-f-]{36}$/i, DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const db = getDb(); if (!db) return notConfigured();
  const q = new URL(req.url).searchParams;
  const date = q.get("date") ?? "", service = q.get("service") ?? "", pro = q.get("professional");
  if (!DATE.test(date) || !UUID.test(service) || (pro && !UUID.test(pro))) return json({ error: "invalid_params" }, 400);
  const { data, error } = await db.rpc("get_slots", { p_date: date, p_service: service, p_professional: pro || null });
  if (error) return json({ error: "db_error", message: error.message }, 500);
  return json({ slots: data ?? [] });
}
