/* eslint-disable @typescript-eslint/no-explicit-any */
import { getDb, json } from "@/lib/server/db";
import { adminGuard } from "@/lib/server/admin-auth";

type Ctx = { params: Promise<{ resource: string }> };
// Tabelas editáveis e as únicas colunas que o painel pode gravar.
const TABLES: Record<string, { cols: string[]; order: string[] }> = {
  services: { cols: ["name", "description", "price_text", "duration_min", "icon", "active", "sort_order"], order: ["sort_order", "created_at"] },
  professionals: { cols: ["name", "active", "sort_order"], order: ["sort_order", "created_at"] },
  blocks: { cols: ["professional_id", "starts_at", "ends_at", "reason"], order: ["starts_at"] },
};
const pick = (o: Record<string, unknown>, cols: string[]) => Object.fromEntries(cols.filter((c) => c in o).map((c) => [c, o[c]]));
const dbErr = (m: string) => json({ error: "db_error", message: m }, 400);

export async function GET(req: Request, { params }: Ctx) {
  const g = await adminGuard(req); if (!g.ok) return g.res;
  const db = getDb()!; const { resource } = await params; const q = new URL(req.url).searchParams;
  const ok = (d: unknown) => json(d, 200, g.cookies);

  if (resource === "bookings") {
    let query = db.from("bookings").select("*, services(name), professionals(name)").order("starts_at", { ascending: true }).limit(1000);
    if (q.get("from")) query = query.gte("starts_at", q.get("from")!);
    if (q.get("to")) query = query.lt("starts_at", q.get("to")!);
    const { data, error } = await query; return error ? dbErr(error.message) : ok(data);
  }
  if (resource === "clients") {
    const { data, error } = await db.from("bookings").select("customer_name, customer_phone, status, starts_at").order("starts_at", { ascending: false }).limit(5000);
    if (error) return dbErr(error.message);
    const map = new Map<string, { name: string; phone: string; total: number; cancelled: number; last: string }>();
    for (const b of data ?? []) {
      const c = map.get(b.customer_phone) ?? { name: b.customer_name, phone: b.customer_phone, total: 0, cancelled: 0, last: b.starts_at };
      if (b.status === "cancelled") c.cancelled++; else c.total++;
      map.set(b.customer_phone, c);
    }
    return ok([...map.values()]);
  }
  if (resource === "business_hours") {
    const { data, error } = await db.from("business_hours").select("*").order("weekday"); return error ? dbErr(error.message) : ok(data);
  }
  if (resource === "settings") {
    const { data, error } = await db.from("settings").select("*"); return error ? dbErr(error.message) : ok(data);
  }
  const t = TABLES[resource]; if (!t) return json({ error: "not_found" }, 404);
  let query = db.from(resource).select("*");
  for (const o of t.order) query = query.order(o);
  const { data, error } = await query; return error ? dbErr(error.message) : ok(data);
}

export async function POST(req: Request, { params }: Ctx) {
  const g = await adminGuard(req); if (!g.ok) return g.res;
  const db = getDb()!; const { resource } = await params; const t = TABLES[resource];
  if (!t) return json({ error: "not_found" }, 404);
  const body: any = await req.json().catch(() => ({}));
  const { data, error } = await db.from(resource).insert(pick(body, t.cols)).select().single();
  return error ? dbErr(error.message) : json(data, 201, g.cookies);
}

export async function PATCH(req: Request, { params }: Ctx) {
  const g = await adminGuard(req); if (!g.ok) return g.res;
  const db = getDb()!; const { resource } = await params; const body: any = await req.json().catch(() => ({}));
  const ok = (d: unknown) => json(d, 200, g.cookies);

  if (resource === "bookings") { // única alteração permitida: cancelar
    if (!body.id || body.status !== "cancelled") return json({ error: "invalid" }, 400);
    const { data, error } = await db.from("bookings").update({ status: "cancelled" }).eq("id", body.id).select().single();
    return error ? dbErr(error.message) : ok(data);
  }
  if (resource === "business_hours") { // recebe a lista dos 7 dias
    const rows = (Array.isArray(body) ? body : []).map((h: Record<string, unknown>) => ({
      weekday: Number(h.weekday), is_open: !!h.is_open, open_time: h.open_time, close_time: h.close_time,
      break_start: h.break_start || null, break_end: h.break_end || null,
    }));
    const { error } = await db.from("business_hours").upsert(rows); return error ? dbErr(error.message) : ok({ ok: true });
  }
  if (resource === "settings") { // { slot_interval_min, min_notice_min, max_days_ahead }
    const allowed = ["slot_interval_min", "min_notice_min", "max_days_ahead"];
    const rows = allowed.filter((k) => body[k] !== undefined).map((k) => ({ key: k, value: String(parseInt(body[k], 10)) }));
    if (rows.some((r) => r.value === "NaN")) return json({ error: "invalid" }, 400);
    const { error } = await db.from("settings").upsert(rows); return error ? dbErr(error.message) : ok({ ok: true });
  }
  const t = TABLES[resource]; if (!t || !body.id) return json({ error: "not_found" }, 404);
  const { data, error } = await db.from(resource).update(pick(body, t.cols)).eq("id", body.id).select().single();
  return error ? dbErr(error.message) : ok(data);
}

export async function DELETE(req: Request, { params }: Ctx) {
  const g = await adminGuard(req); if (!g.ok) return g.res;
  const db = getDb()!; const { resource } = await params;
  if (resource !== "blocks") return json({ error: "use_active_flag", message: "Desative em vez de excluir." }, 405);
  const id = new URL(req.url).searchParams.get("id"); if (!id) return json({ error: "invalid" }, 400);
  const { error } = await db.from("blocks").delete().eq("id", id);
  return error ? dbErr(error.message) : json({ ok: true }, 200, g.cookies);
}
