import { getDb, getEnv, json } from "./db";

const ACCESS = "impar_at", REFRESH = "impar_rt";
const secure = (req: Request) => new URL(req.url).protocol === "https:";
const cookie = (req: Request, name: string, value: string, maxAge: number) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure(req) ? "; Secure" : ""}`;
export const clearCookies = (req: Request) => [cookie(req, ACCESS, "", 0), cookie(req, REFRESH, "", 0)];

const readCookie = (req: Request, name: string) =>
  (req.headers.get("cookie") ?? "").split(/;\s*/).map((c) => c.split("=")).find(([k]) => k === name)?.[1];

const allowed = (email?: string | null) =>
  !!email && (getEnv("ADMIN_EMAILS") ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).includes(email.toLowerCase());

type Tokens = { access_token: string; refresh_token: string; expires_in: number };
async function authCall(grant: "password" | "refresh_token", body: Record<string, string>): Promise<Tokens | null> {
  const url = getEnv("SUPABASE_URL"), anon = getEnv("SUPABASE_ANON_KEY");
  if (!url || !anon) return null;
  const r = await fetch(`${url}/auth/v1/token?grant_type=${grant}`, {
    method: "POST", headers: { apikey: anon, "content-type": "application/json" }, body: JSON.stringify(body),
  });
  return r.ok ? ((await r.json()) as Tokens) : null;
}

export const sessionCookies = (req: Request, t: Tokens) => [
  cookie(req, ACCESS, t.access_token, t.expires_in), cookie(req, REFRESH, t.refresh_token, 60 * 60 * 24 * 14),
];
export const signIn = (email: string, password: string) => authCall("password", { email, password });

async function userFromToken(token?: string) {
  const db = getDb();
  if (!db || !token) return null;
  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user;
}

type Guard = { ok: true; email: string; cookies: string[] } | { ok: false; res: Response };
/** Valida sessão (renova com refresh token se preciso), e-mail autorizado e origem em mutações. */
export async function adminGuard(req: Request): Promise<Guard> {
  const deny = (status: number, error: string): Guard => ({ ok: false, res: json({ error }, status) });
  if (!getDb()) return deny(503, "backend_not_configured");
  if (req.method !== "GET") {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(req.url).host) return deny(403, "bad_origin");
  }
  let cookies: string[] = [];
  let user = await userFromToken(readCookie(req, ACCESS));
  if (!user) {
    const rt = readCookie(req, REFRESH);
    const t = rt ? await authCall("refresh_token", { refresh_token: rt }) : null;
    if (t) { user = await userFromToken(t.access_token); cookies = sessionCookies(req, t); }
  }
  if (!user) return deny(401, "unauthenticated");
  if (!allowed(user.email)) return deny(403, "not_admin");
  return { ok: true, email: user.email!, cookies };
}
export const isAllowedEmail = allowed;
