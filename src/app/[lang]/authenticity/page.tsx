import { PageHead } from "@/components/ui";
import AuthCheck from "@/components/AuthCheck";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/authenticity", t("auth.title"), t("auth.sub"));
}
export default async function Authenticity({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return (
    <>
      <PageHead lang={lang} t={t} title={t("auth.title")} sub={t("auth.sub")} />
      <section className="section light"><div className="wrap two-col">
        <div className="steps">{[1, 2, 3].map((i) => <div key={i} className="card step"><span className="n">{i}</span><div><h3>{t("st." + i)}</h3><p>{t(`st.${i}d`)}</p></div></div>)}</div>
        <AuthCheck contactHref={`/${lang}/contact`} labels={{ code: t("auth.code"), verify: t("auth.verify"), ok: t("auth.ok"), okD: " " + t("auth.ok.d"), bad: t("auth.bad"), contact: t("ft.contact") }} />
      </div></section>
    </>
  );
}
