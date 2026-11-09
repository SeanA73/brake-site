/* Creates an admin login or resets its password. Usage: npm run admin:create -- you@company.com "a-long-password" */
import "./env";
import { sql } from "../src/lib/db";
import { hashPassword } from "../src/lib/password";

(async () => {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 10) { console.log('Usage: npm run admin:create -- email "password (10+ characters)"'); process.exit(1); }
  const hash = await hashPassword(password);
  await sql`insert into admins (email, password_hash) values (${email.toLowerCase()}, ${hash})
    on conflict (email) do update set password_hash = excluded.password_hash`;
  await sql`delete from sessions where admin_id = (select id from admins where email = ${email.toLowerCase()})`;
  console.log(`Admin ${email} is ready. Sign in at /admin`);
  await sql.end();
})().catch((e) => { console.error(e); process.exit(1); });
