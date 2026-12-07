import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LinkPills, PageHead, ResultCard, SampleNotice } from "@/components/ui";
import VehicleSearch from "@/components/VehicleSearch";
import { searchLabels } from "@/components/blocks";
import { matchesFor, searchParts, vehicleTree } from "@/lib/catalogue";
import { ctx, meta, sp, type SP } from "@/lib/page";

type Props = { params: Promise<{ lang: string }>; searchParams: SP };

export async function generateMetadata({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const q = await searchParams;
  const searched = sp(q.q) || sp(q.make);
  return meta(lang, "/part-finder", t("finder.title"), t("finder.sub"), searched ? { robots: { index: false, follow: true } } : {});
}
export default async function PartFinder({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const s = await searchParams;
  const f = { make: sp(s.make), model: sp(s.model), year: sp(s.year), q: sp(s.q), cat: sp(s.cat) || "all", pos: sp(s.pos) || "all" };
  const searched = !!(f.q || f.make);
  const [tree, list] = await Promise.all([vehicleTree(), searched ? searchParts({ ...f, year: Number(f.year) || undefined }) : Promise.resolve([])]);
  const matches = await matchesFor(list.map((p) => p.id));
  const label = f.q ? `“${f.q}”` : [f.make, f.model, f.year].filter(Boolean).join(" ");
  const href = (o: Partial<typeof f>) => {
    const n = { ...f, ...o }, p = new URLSearchParams();
    for (const [k, v] of Object.entries(n)) if (v && v !== "all") p.set(k, v);
    return `/${lang}/part-finder?${p}#results`;
  };
  return (
    <>
      <div className="dark">
        <PageHead lang={lang} t={t} title={t("finder.title")} sub={t("finder.sub")}>
          <VehicleSearch key={JSON.stringify(f)} lang={lang} tree={tree} variant="finder" init={f} labels={{ ...searchLabels(t), number: t("finder.number") }} />
        </PageHead>
      </div>
      <section className="section light" id="results"><div className="wrap">
        <SampleNotice t={t} />
        {!searched ? (
          <p className="empty"><Icon name="search" /> {t("res.prompt")}</p>
        ) : (
          <>
            <div className="res-head">
              <LinkPills label={t("range.category")} current={f.cat} href={(v) => href({ cat: v })} items={[["all", t("res.all")], ["pads", t("res.pads")], ["discs", t("res.discs")]]} />
              <LinkPills label={t("res.both")} current={f.pos} href={(v) => href({ pos: v })} items={[["all", t("res.both")], ["Front", t("res.front")], ["Rear", t("res.rear")]]} />
            </div>
            <h2 aria-live="polite" style={{ fontSize: 20, marginBottom: 18 }}>{list.length === 1 ? t("res.found1", { q: label }) : t("res.found", { n: list.length, q: label })}</h2>
            {list.length ? (
              <div className="grid">{list.map((p) => <ResultCard key={p.id} p={p} matches={matches.get(p.id) || []} lang={lang} t={t} />)}</div>
            ) : (
              <div className="card empty">{t("res.none")} <Link href={`/${lang}/contact`}>{t("res.ask")}</Link>.</div>
            )}
          </>
        )}
      </div></section>
    </>
  );
}
