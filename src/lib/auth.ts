import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";

const COOKIE = "admin_session";
const DAYS = 7;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  await sql`delete from sessions where expires_at < now()`;
  await sql`insert into sessions (token_hash, admin_id, expires_at) values (${hash(token)}, ${adminId}, now() + ${DAYS + " days"}::interval)`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}

export async function getAdmin(): Promise<{ id: number; email: string } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const r = await sql`select a.id, a.email from sessions s join admins a on a.id = s.admin_id where s.token_hash = ${hash(token)} and s.expires_at > now()`;
  return (r[0] as unknown as { id: number; email: string }) || null;
}

export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect("/admin/login");
  return a;
}

export async function destroySession() {
  const c = await cookies(), token = c.get(COOKIE)?.value;
  if (token) await sql`delete from sessions where token_hash = ${hash(token)}`;
  c.delete(COOKIE);
}
