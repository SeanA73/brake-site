import { PageHead } from "@/components/ui";
import { Stats } from "@/components/blocks";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/about", t("about.title"), t("about.sub"));
}

export default async function About({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return (
    <>
      <PageHead lang={lang} t={t} title={t("about.title")} sub={t("about.sub")} />
      <section className="section white"><div className="wrap two-col">
        <div className="prose"><h2>{t("about.h1")}</h2><p>{t("about.p1")}</p><h2>{t("about.h2")}</h2><p>{t("about.p2")}</p></div>
        <div className="ph" style={{ aspectRatio: "4/3" }}>{t("ph.image")}</div>
      </div></section>
      <section className="section light"><div className="wrap"><div className="grid g3">
        {[1, 2, 3].map((i) => <div key={i} className="card num-card"><span className="n">0{i}</span><h3>{t("about.v" + i)}</h3><p>{t(`about.v${i}d`)}</p></div>)}
      </div></div></section>
      <section className="section dark"><div className="wrap"><div className="stats stats-4"><Stats t={t} /></div></div></section>
    </>
  );
}
