import { getDb, json, notConfigured } from "@/lib/server/db";
const UUID = /^[0-9a-f-]{36}$/i;
const MESSAGES: Record<string, [number, string]> = {
  slot_taken: [409, "Esse horário acabou de ser reservado. Escolha outro horário."],
  invalid_name: [400, "Informe seu nome completo."],
  invalid_phone: [400, "Informe um telefone com DDD válido."],
  invalid_time: [400, "Horário inválido."],
  too_many_bookings: [429, "Você já tem 3 agendamentos futuros. Fale conosco pelo WhatsApp para mais horários."],
};

export async function POST(req: Request) {
  const db = getDb(); if (!db) return notConfigured();
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ error: "bad_origin" }, 403);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  if (b.website) return json({ ok: true }); // honeypot: bots preenchem, humanos não veem
  const { service, professional, name, phone, date, time } = b as Record<string, string | null>;
  if (!service || !UUID.test(service) || (professional && !UUID.test(professional)) || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !name || !phone || !time)
    return json({ error: "invalid_params", message: "Dados incompletos." }, 400);

  const { data, error } = await db.rpc("create_booking", {
    p_service: service, p_professional: professional || null, p_name: name, p_phone: phone, p_date: date, p_time: time,
  });
  if (error) {
    const key = Object.keys(MESSAGES).find((k) => error.message.includes(k));
    if (key) return json({ error: key, message: MESSAGES[key][1] }, MESSAGES[key][0]);
    console.error("book_error", error);
    return json({ error: "db_error", message: "Não foi possível concluir o agendamento. Tente novamente." }, 500);
  }
  const row = Array.isArray(data) ? data[0] : data;
  return json({ booking: row }, 201);
}
