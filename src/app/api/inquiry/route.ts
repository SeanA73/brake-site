import { sql } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { getConfig } from "@/lib/config";
import { ipOf, limited } from "@/lib/ratelimit";

const FIELDS: Record<string, { required: string[]; allowed: string[] }> = {
  quote: { required: ["name", "email"], allowed: ["name", "company", "email", "country", "message"] },
  distributor: { required: ["name", "company", "email", "country"], allowed: ["name", "company", "email", "phone", "country", "business_type", "message"] },
};
const LABEL: Record<string, string> = { name: "Full name", company: "Company", email: "Email", phone: "Phone", country: "Country", business_type: "Business type", message: "Products and volumes of interest" };

export async function POST(req: Request) {
  const ip = ipOf(req);
  if (limited("inq:" + ip, 5, 10 * 60_000)) return Response.json({ error: "Too many requests" }, { status: 429 });
  let body: { kind?: string; lang?: string; data?: Record<string, unknown> };
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400 }); }
  const kind = body.kind || "", spec = FIELDS[kind], raw = body.data || {};
  if (!spec) return Response.json({ error: "Bad request" }, { status: 400 });
  if (raw.website) return Response.json({ ok: true }); // honeypot filled: pretend success, store nothing
  const data: Record<string, string> = {};
  for (const k of spec.allowed) data[k] = String(raw[k] ?? "").trim().slice(0, k === "message" ? 5000 : 200);
  if (spec.required.some((k) => !data[k]) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    return Response.json({ error: "Missing or invalid fields" }, { status: 422 });

  const [row] = await sql`insert into submissions (kind, name, email, company, country, data, ip)
    values (${kind}, ${data.name}, ${data.email}, ${data.company || null}, ${data.country || null}, ${sql.json({ ...data, lang: body.lang || "en" })}, ${ip}) returning id`;

  const CONFIG = await getConfig();
  const title = kind === "quote" ? "New inquiry" : "New partner application";
  const text = `${title} (#${row.id}) from the ${CONFIG.brand} website\n\n` +
    spec.allowed.filter((k) => data[k]).map((k) => `${LABEL[k]}: ${data[k]}`).join("\n") +
    `\n\nLanguage: ${body.lang || "en"}\nView in admin: ${CONFIG.siteUrl}/admin/submissions/${row.id}\n`;
  const emailed = await sendMail({ subject: `${title}: ${data.company || data.name}`, text, replyTo: data.email });
  if (emailed) await sql`update submissions set emailed = true where id = ${row.id}`;
  return Response.json({ ok: true });
}
