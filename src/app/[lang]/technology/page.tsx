import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/technology", t("tech.title"), t("tech.lead"));
}

export default async function Technology({ params }: LangParams) {
  const { t } = await ctx(params);
  return <>
    <section className="section br-copy-intro"><div className="wrap">
      <p className="eyebrow-line">{t("tech.title")}</p>
      <h1>{t("tech.lead")}</h1>
    </div></section>
    <section className="section white br-editorial"><div className="wrap br-editorial-copy">
      <p>{t("tech.copy")}</p>
    </div></section>
  </>;
}
