import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/terms", t("terms.title"), t("terms.title"));
}

export default async function Legal({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return (
    <>
      <PageHead lang={lang} t={t} title={t("terms.title")} sub={t("legal.updated")} />
      <section className="section white"><div className="wrap prose">
        <div className="notice"><Icon name="alert" />{t("legal.ph")}</div>
        {["terms.s1", "terms.s2"].map((s) => <div key={s}><h2>{t(s)}</h2><p>{t(s + "d")}</p></div>)}
      </div></section>
    </>
  );
}
