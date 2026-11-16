import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/about", t("about.title"), t("about.lead"));
}

export default async function About({ params }: LangParams) {
  const { t } = await ctx(params);
  return <>
    <section className="section br-copy-intro"><div className="wrap">
      <p className="eyebrow-line">{t("about.title")}</p>
      <h1>{t("about.brand")}</h1>
      <h2>{t("about.lead")}</h2>
    </div></section>
    <section className="section white br-editorial"><div className="wrap br-editorial-copy">
      {[1, 2, 3, 4, 5].map((i) => <p key={i}>{t(`about.copy.${i}`)}</p>)}
      <p className="br-signoff">{t("about.signoff")}</p>
    </div></section>
  </>;
}
