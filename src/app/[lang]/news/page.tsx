import { NewsCard, PageHead } from "@/components/ui";
import { listNews } from "@/lib/catalogue";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/news", t("news.page"), t("news.sub"));
}

export default async function NewsList({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const news = await listNews();
  return (
    <>
      <PageHead lang={lang} t={t} title={t("news.page")} sub={t("news.sub")} />
      <section className="section light"><div className="wrap"><div className="grid g3">{news.map((n) => <NewsCard key={n.id} n={n} lang={lang} t={t} />)}</div></div></section>
    </>
  );
}
