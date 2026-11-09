/* Tests the database connection. Usage: npm run db:check */
import "./env";
import { sql } from "../src/lib/db";

function explain(e: unknown): string {
  const err = e as { code?: string; message?: string; errors?: { code?: string }[] };
  const codes = [err.code, ...(err.errors ?? []).map((x) => x.code)];
  const msg = err.message ?? String(e);
  if (codes.includes("ECONNREFUSED")) return "ECONNREFUSED: nothing is listening at that host/port. If it says localhost, DATABASE_URL still points at your own computer.";
  if (codes.includes("ENOTFOUND")) return "ENOTFOUND: the host name in DATABASE_URL does not exist. Check it for typos.";
  if (codes.includes("ETIMEDOUT")) return "ETIMEDOUT: host did not answer. Direct connections (db.<ref>.supabase.co) are IPv6-only; use the Session pooler URI.";
  if (/password authentication failed/i.test(msg) || err.code === "28P01") return "password authentication failed: wrong password in DATABASE_URL (URL-encode special characters).";
  if (/tenant or user not found/i.test(msg)) return "Tenant or user not found: wrong user (must be postgres.<project-ref>) or wrong pooler region host.";
  if (/does not exist/i.test(msg) && /database/i.test(msg)) return "Database name in DATABASE_URL does not exist (Supabase uses 'postgres').";
  return msg;
}

(async () => {
  const [r] = await sql`select version() as version, current_database() as db, now() as now`;
  console.log(`Connected OK. Database: ${r.db}`);
  console.log(`Server: ${String(r.version).split(" on ")[0]}`);
  console.log(`Time:   ${r.now}`);
  await sql.end();
})().catch((e) => {
  console.error("Connection FAILED.");
  console.error(explain(e));
  process.exit(1);
});
