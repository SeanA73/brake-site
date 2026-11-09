import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getConfig, type SiteConfig } from "./config";
import { getT, isLang, LANGS, type Lang, type T } from "./i18n";

export type LangParams = { params: Promise<{ lang: string }> };
export type SP = Promise<Record<string, string | string[] | undefined>>;

export async function ctx(params: Promise<{ lang: string }>): Promise<{ lang: Lang; t: T }> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { lang, t: tFor(lang, await getConfig()) };
}
export function tFor(lang: Lang, cfg: Pick<SiteConfig, "brand" | "email">) {
  return getT(lang, { brand: cfg.brand, email: cfg.email });
}
export function sp(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v || "").trim();
}

/* Title, description, canonical URL and hreflang alternates for every page. */
export async function meta(lang: Lang, path: string, title: string, description: string, extra: Partial<Metadata> = {}): Promise<Metadata> {
  const CONFIG = await getConfig();
  const url = (l: string) => `${CONFIG.siteUrl}/${l}${path}`;
  return {
    title: title ? `${title} | ${CONFIG.brand}` : `${CONFIG.brand} | ${tFor(lang, CONFIG)("home.pill")}`,
    description,
    alternates: { canonical: url(lang), languages: { ...Object.fromEntries(LANGS.map((l) => [l, url(l)])), "x-default": url("en") } },
    openGraph: { title: title || CONFIG.brand, description, url: url(lang), siteName: CONFIG.brand, locale: lang, type: "website" },
    ...extra,
  };
}
