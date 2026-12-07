import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Arr, Badge, Photo, SampleNotice } from "@/components/ui";
import { Gallery, Tabs } from "@/components/ProductTabs";
import { getConfig } from "@/lib/config";
import { extras, getProduct, matchesFor, pName, productSpecValue, vehicles, DISC_SPECS, PAD_SPECS } from "@/lib/catalogue";
import { ctx, meta } from "@/lib/page";

type Props = { params: Promise<{ lang: string; slug: string }> };

const SPEC_LABEL: Record<string, [string, string]> = {
  width_mm: ["spec.width", "mm"], height_mm: ["spec.height", "mm"], thickness_mm: ["spec.thickness", "mm"], wear_indicator: ["spec.wear", ""],
  friction_material: ["spec.friction", ""], approval: ["spec.approval", ""], diameter_mm: ["spec.diameter", "mm"], disc_type: ["spec.type", ""],
  disc_height_mm: ["spec.dheight", "mm"], centre_hole_mm: ["spec.centre", "mm"], bolt_holes: ["spec.bolts", ""],
};

export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  const { slug } = await params;
  const p = await getProduct({ slug });
  if (!p || !p.active) return {};
  const title = `${pName(p, lang)} ${p.part_number}`;
  return meta(lang, `/products/${p.slug}`, title, `${title}, ${t("axle." + p.position)}. ${t("fits")} ${vehicles(p).join(", ")}. ${t("line." + p.line)}.`,
    p.photos[0] ? { openGraph: { images: [p.photos[0]] } } : {});
}
export default async function ProductPage({ params }: Props) {
  const { lang, t } = await ctx(params);
  const CONFIG = await getConfig();
  const { slug } = await params;
  const p = await getProduct({ slug });
  if (!p || !p.active) notFound();
  const matches = (await matchesFor([p.id])).get(p.id) || [];
  const x = extras(p, matches);
  const isPad = p.category === "pads";
  const name = pName(p, lang);

  const specRows = (isPad ? PAD_SPECS : DISC_SPECS).filter((k) => k !== "min_thickness_mm").map((k) => {
    if (k === "disc_thickness_mm") {
      const v = p.specs.disc_thickness_mm; if (!v) return null;
      return <tr key={k}><th scope="row">{t("spec.dthick")}</th><td>{v}{p.specs.min_thickness_mm ? ` / ${p.specs.min_thickness_mm}` : ""} mm</td></tr>;
    }
    const v = p.specs[k]; if (!v || (lang === "it" && k === "approval" && v.startsWith("["))) return null;
    const [label, unit] = SPEC_LABEL[k];
    return <tr key={k}><th scope="row">{t(label)}</th><td>{productSpecValue(v, lang)}{unit ? ` ${unit}` : ""}</td></tr>;
  });

  const downloads: [string | null, string][] = [[p.datasheet_pdf, "dl.datasheet"], [p.fitting_pdf, "dl.fitting"], [p.cert_pdf, "dl.cert"]];
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: `${name} ${p.part_number}`, sku: p.part_number, mpn: p.part_number,
    brand: { "@type": "Brand", name: CONFIG.brand }, category: t("cat." + p.category), image: p.photos.length ? p.photos : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="page-head" style={{ padding: "28px 0" }}><div className="wrap">
        <nav className="crumbs" aria-label={t("about.breadcrumb.label")} style={{ margin: 0 }}><ol>
          <li><Link href={`/${lang}/products?cat=${p.category}`}>{t("products.title")}</Link></li>
          <li aria-current="page">{name} {p.part_number}</li>
        </ol></nav>
      </div></section>

      <section className="section white" style={{ paddingTop: 44 }}><div className="wrap">
        <SampleNotice t={t} />
        <div className="pd">
          <Gallery photos={p.photos} alt={name} labels={{ photo: t("ph.photo"), image: t("ph.image"), view360: t("pd.360") }} />
          <div className="pd-info">
            <Badge line={p.line} t={t} />
            <h1>{name}</h1>
            <p className="pn">{t("pd.partno")} <b>{p.part_number}</b> · {t("axle." + p.position)}</p>
            <ul className="checks">{[1, 2, 3, 4].map((i) => <li key={i}><span className="ck"><Icon name="check" /></span><span>{t(`feat.${p.category}.${i}`)}</span></li>)}</ul>
            <div className="acts">
              <Link className="btn btn-red" href={`/${lang}/contact?part=${encodeURIComponent(p.slug)}`}>{t("pd.inquire")}</Link>
              <Link className="btn btn-ghost" href={`/${lang}/where-to-buy`}><Icon name="pin" />{t("pd.where")}</Link>
            </div>
          </div>
        </div>
      </div></section>

      {(matches.length > 0 || x.sensor || x.kit) && (
        <section className="section-sm light"><div className="wrap">
          <h2 style={{ fontSize: 26, marginBottom: 22 }}>{t(isPad ? "pd.opt.pads" : "pd.opt.discs")}</h2>
          <div className="grid g4">
            {matches.map((m) => (
              <div key={m.id} className="card opt-card">
                <span className="k">{t(m.category === "discs" ? "pd.match.discs" : "pd.match.pads")}</span>
                <Photo p={m} lang={lang} t={t} />
                <h3>{pName(m, lang)}</h3>
                <span className="sub">{m.part_number} · {t("pos." + m.position)}</span>
                <Link className="link-arrow" href={`/${lang}/products/${m.slug}`}>{t("pd.view")} <Arr /></Link>
              </div>
            ))}
            {x.sensor && <div className="card opt-card"><span className="k">{t("opt.sensor")}</span><div className="ph"><Icon name="sensor" /></div><h3>{x.sensor}</h3><span className="sub">{t("pd.sold")}</span></div>}
            {x.kit && <div className="card opt-card"><span className="k">{t("opt.kit")}</span><div className="ph"><Icon name="kit" /></div><h3>{x.kit}</h3><span className="sub">{t("pd.sold")}</span></div>}
          </div>
        </div></section>
      )}

      <section className="section-sm white"><div className="wrap">
        <Tabs tabs={[
          { id: "specs", label: t("tab.specs"), content: <div className="tbl-wrap"><table className="kv"><tbody>{specRows}</tbody></table></div> },
          { id: "vehicles", label: t("tab.vehicles"), content: (
            <div className="tbl-wrap"><table>
              <thead><tr><th>{t("veh.make")}</th><th>{t("veh.model")}</th><th>{t("veh.years")}</th><th>{t("veh.engine")}</th></tr></thead>
              <tbody>{p.fits.map((f, i) => <tr key={i}><td>{f.make}</td><td>{f.model}</td><td>{f.year_from}–{f.year_to}</td><td>{f.engine}</td></tr>)}</tbody>
            </table></div>) },
          { id: "xref", label: t("tab.xref"), content: (
            <div className="tbl-wrap"><table>
              <thead><tr><th>{t("xref.source")}</th><th>{t("xref.number")}</th></tr></thead>
              <tbody>
                {p.oe_numbers.map((o) => <tr key={o}><td>{t("xref.oe")}</td><td>{o}</td></tr>)}
                {p.wva && <tr><td>{t("xref.wva")}</td><td>{p.wva}</td></tr>}
                {p.cross_refs.map((r, i) => <tr key={i}><td>{r.brand}</td><td>{r.num}</td></tr>)}
              </tbody>
            </table></div>) },
          { id: "downloads", label: t("tab.downloads"), content: (
            <div className="dl-list">{downloads.map(([url, key]) => (
              <div key={key} className="card dl-item">
                <span className="l"><Icon name="file" />{t(key)}</span>
                {url ? <a className="btn btn-ghost btn-sm" href={url} target="_blank" rel="noopener"><Icon name="download" />PDF</a> : <span className="note">{t("dl.pending")}</span>}
              </div>
            ))}</div>) },
        ]} />
      </div></section>
    </>
  );
}
