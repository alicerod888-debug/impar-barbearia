import { json } from "@/lib/server/db";
import { clearCookies } from "@/lib/server/admin-auth";
export async function POST(req: Request) { return json({ ok: true }, 200, clearCookies(req)); }
