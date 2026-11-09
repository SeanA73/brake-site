import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, fmtDate } from "@/components/ui";
import { getNews } from "@/lib/catalogue";
import { ctx, meta } from "@/lib/page";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await ctx(params);
  const n = await getNews({ slug: (await params).slug });
  if (!n) return {};
  const title = n.title[lang] || n.title.en, body = n.body[lang] || n.body.en || "";
  return meta(lang, `/news/${n.slug}`, title, body.replace(/\s+/g, " ").slice(0, 155), { openGraph: { type: "article", images: n.image ? [n.image] : undefined } });
}

export default async function Article({ params }: Props) {
  const { lang, t } = await ctx(params);
  const n = await getNews({ slug: (await params).slug });
  if (!n) notFound();
  const title = n.title[lang] || n.title.en, body = n.body[lang] || n.body.en || "";
  return (
    <>
      <PageHead lang={lang} t={t} title={title} crumbs={[[t("news.page"), `/${lang}/news`], [title]]} />
      <section className="section white"><div className="wrap"><article className="prose">
        <p style={{ display: "flex", gap: 12, alignItems: "center" }}><span className="tag">{t("tag." + n.tag)}</span><time className="note" dateTime={n.published_at}>{fmtDate(n.published_at, lang)}</time></p>
        {n.image ? <img className="pimg" src={n.image} alt="" style={{ aspectRatio: "16/8", marginBottom: 28 }} /> : <div className="ph" style={{ aspectRatio: "16/8", marginBottom: 28 }}>{t("ph.image")}</div>}
        {body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
        <p style={{ marginTop: 32 }}><Link className="link-arrow" href={`/${lang}/news`}><span className="flip back" aria-hidden="true">&rarr;</span> {t("news.back")}</Link></p>
      </article></div></section>
    </>
  );
}
