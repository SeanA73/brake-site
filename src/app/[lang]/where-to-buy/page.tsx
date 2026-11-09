import { PageHead, LinkPills } from "@/components/ui";
import WhereMap from "@/components/WhereMap";
import { CONFIG, COUNTRIES } from "@/lib/config";
import { listDistributors } from "@/lib/catalogue";
import { ctx, meta, sp, type SP } from "@/lib/page";

type Props = { params: Promise<{ lang: string }>; searchParams: SP };
export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/where-to-buy", t("where.title"), t("where.sub"));
}

export default async function Where({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const q = await searchParams;
  const all = await listDistributors();
  const countries = Array.from(new Set([...COUNTRIES, ...all.map((d) => d.country)]));
  const country = countries.includes(sp(q.country)) ? sp(q.country) : countries[0];
  const list = all.filter((d) => d.country === country);
  const cl = (c: string) => (t("c." + c) === "c." + c ? c : t("c." + c));
  return (
    <>
      <PageHead video lang={lang} t={t} title={t("where.title")} sub={t("where.sub")} />
      <section className="section light"><div className="wrap">
        <div style={{ marginBottom: 24 }}>
          <LinkPills label="Country" current={country} href={(c) => `/${lang}/where-to-buy?country=${encodeURIComponent(c)}`} items={countries.map((c) => [c, cl(c)])} />
        </div>
        <WhereMap key={country} list={list} countryLabel={cl(country)} mapsKey={CONFIG.mapsKey}
          labels={{ note: t("map.note"), "type.main": t("type.main"), "type.retail": t("type.retail"), call: t("btn.call"), wa: t("btn.wa"), dir: t("btn.dir"), none: t("where.none"), become: t("where.become"), becomeHref: `/${lang}/distributors` }} />
      </div></section>
    </>
  );
}
