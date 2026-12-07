import Link from "next/link";
import { Icon } from "@/components/Icon";
import BraveroRange from "@/components/BraveroRange";
import { LinkPills, PageHead, ProductCard, SampleNotice } from "@/components/ui";
import { LINES } from "@/lib/config";
import { listProducts } from "@/lib/catalogue";
import { ctx, meta, sp, type SP } from "@/lib/page";

type Props = { params: Promise<{ lang: string }>; searchParams: SP };

export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/products", t("products.title"), t("products.sub"));
}
export default async function Products({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const q = await searchParams;
  const cat = sp(q.cat) === "discs" ? "discs" : "pads";
  const line = (LINES as readonly string[]).includes(sp(q.line)) ? sp(q.line) : "All";
  const seg = sp(q.seg) === "suv" ? "suv" : "";
  const list = await listProducts({ cat, line, seg });
  const href = (o: { cat?: string; line?: string; seg?: string }) => {
    const p = new URLSearchParams({ cat: o.cat ?? cat });
    const l = o.line ?? line; if (l !== "All") p.set("line", l);
    const s = o.seg ?? seg; if (s) p.set("seg", s);
    return `/${lang}/products?${p}`;
  };
  return (
    <>
      <BraveroRange lang={lang} />
      <PageHead lang={lang} t={t} title={t("products.title")} sub={t("products.sub")} />
      <section className="section light"><div className="wrap">
        <SampleNotice t={t} />
        <div className="toolbar">
          <div className="seg" role="group" aria-label={t("range.category")}>
            {(["pads", "discs"] as const).map((c) => <Link key={c} href={href({ cat: c })} scroll={false} aria-current={cat === c ? "true" : undefined} className={cat === c ? "on" : ""}>{t("cat." + c)}</Link>)}
          </div>
          <LinkPills label={t("lines.title")} current={line} href={(v) => href({ line: v })} items={[["All", t("filter.all")], ...LINES.map((l) => [l, t("line." + l)] as [string, string])]} />
          {seg && <span className="chip">{t("filter.heavy")}<Link href={href({ seg: "" })} scroll={false} aria-label={t("filter.clear")}><Icon name="x" /></Link></span>}
          <span className="count">{t("products.count", { n: list.length })}</span>
        </div>
        {list.length ? (
          <div className="grid g4">{list.map((p) => <ProductCard key={p.id} p={p} lang={lang} t={t} />)}</div>
        ) : (
          <p className="empty">{t("res.none")} <Link href={`/${lang}/contact`}>{t("res.ask")}</Link>.</p>
        )}
      </div></section>
    </>
  );
}
