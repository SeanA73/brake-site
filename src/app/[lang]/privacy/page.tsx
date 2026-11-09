import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/privacy", t("privacy.title"), t("privacy.title"));
}

export default async function Legal({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return (
    <>
      <PageHead lang={lang} t={t} title={t("privacy.title")} sub={t("legal.updated")} />
      <section className="section white"><div className="wrap prose">
        <div className="notice"><Icon name="alert" />{t("legal.ph")}</div>
        {["privacy.s1", "privacy.s2", "privacy.s3"].map((s) => <div key={s}><h2>{t(s)}</h2><p>{t(s + "d")}</p></div>)}
      </div></section>
    </>
  );
}
