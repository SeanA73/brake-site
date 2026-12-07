import type { MetadataRoute } from "next";
import { CONFIG } from "@/lib/config";
import { LANGS } from "@/lib/i18n";
import { listNews, listProducts } from "@/lib/catalogue";
import { rangeProducts } from "@/lib/range";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, news] = await Promise.all([listProducts(), listNews()]);
  const pages = ["", "/products", "/part-finder", "/technology", "/where-to-buy", "/partner", "/authenticity", "/contact", "/about", "/news", "/privacy", "/terms"]
    .concat(products.map((p) => `/products/${p.slug}`), rangeProducts.map((p) => `/range/${p.slug}`));
  const localizedNews = news.flatMap((n) => {
    const languages = LANGS.filter((l) => l !== "it" || (n.title.it?.trim() && n.body.it?.trim()));
    return languages.map((l) => ({
      url: `${CONFIG.siteUrl}/${l}/news/${n.slug}`,
      changeFrequency: "monthly" as const, priority: 0.5,
      alternates: { languages: Object.fromEntries(languages.map((x) => [x, `${CONFIG.siteUrl}/${x}/news/${n.slug}`])) },
    }));
  });
  return [...pages.flatMap((path) => LANGS.map((l) => ({
    url: `${CONFIG.siteUrl}/${l}${path}`,
    changeFrequency: path.startsWith("/products/") ? ("weekly" as const) : ("monthly" as const),
    priority: path === "" ? 1 : path.startsWith("/products") ? 0.8 : 0.5,
    alternates: { languages: Object.fromEntries(LANGS.map((x) => [x, `${CONFIG.siteUrl}/${x}${path}`])) },
  }))), ...localizedNews];
}
