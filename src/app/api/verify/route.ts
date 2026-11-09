import { sql } from "@/lib/db";
import { ipOf, limited } from "@/lib/ratelimit";

/* Checks a code from a box against the auth_codes table. */
export async function POST(req: Request) {
  if (limited("verify:" + ipOf(req), 20, 10 * 60_000)) return Response.json({ ok: false, error: "Too many attempts" }, { status: 429 });
  let code = "";
  try { code = String((await req.json()).code || "").trim().toUpperCase().slice(0, 64); } catch {}
  if (!code) return Response.json({ ok: false });
  const r = await sql`update auth_codes set verify_count = verify_count + 1, first_verified_at = coalesce(first_verified_at, now())
    where code = ${code} returning part_number, verify_count`;
  if (!r.length) return Response.json({ ok: false });
  return Response.json({ ok: true, part: r[0].part_number, checks: r[0].verify_count });
}
