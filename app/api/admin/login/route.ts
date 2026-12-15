import { json, getDb } from "@/lib/server/db";
import { signIn, sessionCookies, isAllowedEmail } from "@/lib/server/admin-auth";

export async function POST(req: Request) {
  if (!getDb()) return json({ error: "backend_not_configured", message: "Supabase não configurado." }, 503);
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ error: "bad_origin" }, 403);
  const { email, password } = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  if (!email || !password) return json({ error: "invalid", message: "Informe e-mail e senha." }, 400);
  if (!isAllowedEmail(email)) return json({ error: "invalid_credentials", message: "E-mail ou senha incorretos." }, 401);
  const t = await signIn(email, password);
  if (!t) return json({ error: "invalid_credentials", message: "E-mail ou senha incorretos." }, 401);
  return json({ ok: true }, 200, sessionCookies(req, t));
}
