import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Lê variável do Worker (vars/secrets via nodejs_compat) ou do ambiente local. */
export const getEnv = (name: string): string | undefined => {
  const v = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name];
  return v && v.trim() ? v.trim() : undefined;
};

export const isConfigured = () => Boolean(getEnv("SUPABASE_URL") && getEnv("SUPABASE_SERVICE_ROLE_KEY"));

/** Cliente com service_role: usar SOMENTE no servidor. Nunca importar em componentes client. */
export function getDb(): SupabaseClient | null {
  const url = getEnv("SUPABASE_URL"), key = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const json = (data: unknown, status = 200, cookies: string[] = []) => {
  const h = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
  cookies.forEach((c) => h.append("set-cookie", c));
  return new Response(JSON.stringify(data), { status, headers: h });
};
export const notConfigured = () => json({ error: "backend_not_configured", message: "Supabase não configurado. Veja o README." }, 503);
