import { json } from "@/lib/server/db";
import { adminGuard } from "@/lib/server/admin-auth";
export async function GET(req: Request) {
  const g = await adminGuard(req); if (!g.ok) return g.res;
  return json({ email: g.email }, 200, g.cookies);
}
