import type { MetadataRoute } from "next";
import { CONFIG } from "@/lib/config";
import { LANGS } from "@/lib/i18n";
import { listNews, listProducts } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, news] = await Promise.all([listProducts(), listNews()]);
  const pages = ["", "/products", "/part-finder", "/technology", "/where-to-buy", "/distributors", "/authenticity", "/quote", "/about", "/news", "/privacy", "/terms"]
    .concat(products.map((p) => `/products/${p.slug}`), news.map((n) => `/news/${n.slug}`));
  return pages.flatMap((path) => LANGS.map((l) => ({
    url: `${CONFIG.siteUrl}/${l}${path}`,
    changeFrequency: path.startsWith("/products/") ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/products") ? 0.8 : 0.5,
    alternates: { languages: Object.fromEntries(LANGS.map((x) => [x, `${CONFIG.siteUrl}/${x}${path}`])) },
  })));
}
