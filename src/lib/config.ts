/* Site settings. CONFIG holds the .env defaults; getConfig() layers the admin "Appearance" settings (site_settings table) on top. */
import { cache } from "react";
import { sql } from "./db";

const e = (k: string, d = "") => process.env[k] ?? d;

export const COMPANY_CONTACT = {
  name: "V-33 Group",
  address: "Business Centre, Sharjah Publishing City Free Zone, Sharjah, United Arab Emirates",
  phone: "+971 6 501 2064",
  tel: "tel:+97165012064",
} as const;

export const CONFIG = {
  siteUrl: e("SITE_URL", "http://localhost:3000").replace(/\/$/, ""),
  brand: e("BRAND_NAME", "[BRAND]"),
  phone: e("CONTACT_PHONE", "[+000 0000 0000]"),
  email: e("CONTACT_EMAIL", "[sales@yourbrand.com]"),
  supportEmail: e("SUPPORT_EMAIL", "[support@yourbrand.com]"),
  address: e("CONTACT_ADDRESS", "[Street address]"),
  city: e("CONTACT_CITY", "[City, Country]"),
  whatsapp: e("CONTACT_WHATSAPP", "[000000000]"),
  social: { facebook: e("SOCIAL_FACEBOOK", "#"), instagram: e("SOCIAL_INSTAGRAM", "#"), linkedin: e("SOCIAL_LINKEDIN", "#") },
  stats: { parts: e("STAT_PARTS", "[000]+"), models: e("STAT_MODELS", "[000]+"), countries: e("STAT_COUNTRIES", "[00]"), years: e("STAT_YEARS", "[00]") },
  sampleNotice: e("SAMPLE_DATA_NOTICE", "true") === "true",
  mapsKey: e("NEXT_PUBLIC_GOOGLE_MAPS_KEY"),
  gaId: e("NEXT_PUBLIC_GA_ID"),
  siteVerification: e("GOOGLE_SITE_VERIFICATION"),
  uploadDir: e("UPLOAD_DIR", "./uploads"),
};

export const LINES = ["Standard", "Premium Ceramic", "Sport"] as const;
export const COUNTRIES = ["Lebanon", "UAE", "Saudi Arabia", "Iraq", "Jordan", "Egypt"] as const;

export const DEFAULT_ACCENT = "#F7C600";
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/* Returns "#RRGGBB" (upper-case) or null when the text is not a valid hex colour. */
export function normalizeHex(v: string): string | null {
  const s = v.trim();
  if (!HEX.test(s)) return null;
  const h = s.slice(1);
  return "#" + (h.length === 3 ? h.split("").map((c) => c + c).join("") : h).toUpperCase();
}

/* CSS variables derived from one accent colour (hover tint, soft background, readable text on top of it). */
export function accentVars(hex: string): Record<string, string> {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.25);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return {
    "--accent": hex, "--accent-dark": hex,
    "--accent-hover": `rgb(${mix(r)},${mix(g)},${mix(b)})`,
    "--accent-soft": `rgba(${r},${g},${b},.12)`,
    "--on-accent": lum > 0.55 ? "#0B0B0C" : "#FFFFFF",
  };
}

type Row = Record<string, string | null>;
export const SETTING_FIELDS = [
  "brand", "accent", "phone", "email", "support_email", "address", "city", "whatsapp", "facebook", "instagram", "linkedin",
  "stat_parts", "stat_models", "stat_countries", "stat_years",
  "hero_title_en", "hero_title_fr", "hero_title_ar", "hero_title_it", "hero_sub_en", "hero_sub_fr", "hero_sub_ar", "hero_sub_it",
] as const;

/* Raw admin-saved values (null for anything not set). Never throws: a missing table or DB error means "use defaults". */
export const getSettingsRow = cache(async (): Promise<Row> => {
  try {
    const r = await sql`select * from site_settings where id = 1`;
    return (r[0] as Row) ?? {};
  } catch (err) {
    if ((err as { code?: string }).code !== "42P01") console.error("site_settings could not be read, using .env defaults:", (err as Error).message);
    return {};
  }
});

export type SiteConfig = typeof CONFIG & {
  logo: string | null;
  accent: string;
  hero: { title: Record<string, string>; sub: Record<string, string> };
};

/* Admin settings first, .env defaults for anything blank. Cached for the length of one request. */
export const getConfig = cache(async (): Promise<SiteConfig> => {
  const s = await getSettingsRow();
  const v = (k: string, d: string) => (s[k] && s[k]!.trim() ? s[k]!.trim() : d);
  const accent = (s.accent && normalizeHex(s.accent)) || DEFAULT_ACCENT;
  const langs = ["en", "fr", "ar", "it"];
  const pick = (p: string) => Object.fromEntries(langs.map((l) => [l, (s[`${p}_${l}`] || "").trim()]).filter(([, t]) => t));
  return {
    ...CONFIG,
    brand: v("brand", CONFIG.brand), phone: v("phone", CONFIG.phone), email: v("email", CONFIG.email), supportEmail: v("support_email", CONFIG.supportEmail),
    address: v("address", CONFIG.address), city: v("city", CONFIG.city), whatsapp: v("whatsapp", CONFIG.whatsapp),
    social: { facebook: v("facebook", CONFIG.social.facebook), instagram: v("instagram", CONFIG.social.instagram), linkedin: v("linkedin", CONFIG.social.linkedin) },
    stats: { parts: v("stat_parts", CONFIG.stats.parts), models: v("stat_models", CONFIG.stats.models), countries: v("stat_countries", CONFIG.stats.countries), years: v("stat_years", CONFIG.stats.years) },
    logo: s.logo || null,
    accent,
    hero: { title: pick("hero_title"), sub: pick("hero_sub") },
  };
});
