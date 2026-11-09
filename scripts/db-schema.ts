/* Creates the database tables. Usage: npm run db:schema */
import "./env";
import { readFileSync } from "node:fs";
import { sql } from "../src/lib/db";

(async () => {
  await sql.unsafe(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  /* First run only: copy the current .env branding into site_settings so nothing is lost. Existing rows are never touched. */
  const env = (k: string) => (process.env[k] || "").trim() || null;
  const seed = {
    id: 1, brand: env("BRAND_NAME"), phone: env("CONTACT_PHONE"), email: env("CONTACT_EMAIL"), support_email: env("SUPPORT_EMAIL"),
    address: env("CONTACT_ADDRESS"), city: env("CONTACT_CITY"), whatsapp: env("CONTACT_WHATSAPP"),
    facebook: env("SOCIAL_FACEBOOK"), instagram: env("SOCIAL_INSTAGRAM"), linkedin: env("SOCIAL_LINKEDIN"),
    stat_parts: env("STAT_PARTS"), stat_models: env("STAT_MODELS"), stat_countries: env("STAT_COUNTRIES"), stat_years: env("STAT_YEARS"),
    accent: "#FFC20E",
  };
  await sql`insert into site_settings ${sql(seed)} on conflict (id) do nothing`;
  console.log("Schema ready.");
  await sql.end();
})().catch((e) => { console.error(e); process.exit(1); });
