import Link from "next/link";
import { Icon } from "@/components/Icon";
import VehicleSearch from "@/components/VehicleSearch";
import HeroCarousel from "@/components/HeroCarousel";
import WhyBravero from "@/components/WhyBravero";
import BraveroRange from "@/components/BraveroRange";
import HomeQualityVideo from "@/components/HomeQualityVideo";
import { searchLabels } from "@/components/blocks";
import { vehicleTree } from "@/lib/catalogue";
import { ctx, meta, type LangParams } from "@/lib/page";
import { homeCopy } from "@/lib/homeCopy";
import { docUrl } from "@/lib/files";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "", t("about.lead"), t("home.lead"));
}

export default async function Home({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const home = homeCopy(lang);
  const tree = await vehicleTree();
  const heroA = t("home.h1a");
  const heroB = t("home.h1b");
  const L = (p: string) => `/${lang}${p}`;
  const catalogues = [
    { range: home.passengerRange, title: home.passengerTitle, pdf: docUrl("catalogue-passenger") ?? docUrl("catalogue"), kind: "passenger" },
    { range: home.commercialRange, title: home.commercialTitle, pdf: docUrl("catalogue-commercial"), kind: "commercial" },
  ];

  return <>
    <HeroCarousel
      eyebrow={t("hero.eyebrow")}
      titleA={heroA}
      titleB={heroB}
      lead={t("home.lead")}
      tagline={t("hero.tag")}
      findLabel={t("btn.find")}
      findHref={L("/part-finder")}
    />
    <section className="bs-finder"><div className="wrap">
      <VehicleSearch lang={lang} tree={tree} variant="quick" labels={{ ...searchLabels(t), title: t("qf.title"), hint: t("qf.hint"), subtitle: t("qf.subtitle"), vehicleNote: t("qf.vehicleNote"), vehicleMode: t("qf.vehicleMode"), numberMode: t("qf.numberMode") }} />
    </div></section>
    <WhyBravero lang={lang} />
    <BraveroRange lang={lang} />
    <HomeQualityVideo t={t} />
    <section className="br-catalogues" id="catalogues" aria-labelledby="catalogues-heading"><div className="wrap br-catalogues-layout">
      <div className="br-catalogues-intro"><p className="br-section-eyebrow">{home.catalogueEyebrow}</p><h2 id="catalogues-heading">{home.catalogueTitle}</h2><p>{home.catalogueLead}</p></div>
      <div className="br-catalogues-grid">{catalogues.map((catalogue) => <article className="br-catalogue-card" key={catalogue.kind}>
        <div className="br-catalogue-cover" aria-hidden="true"><span className="br-catalogue-logo">BRAVERO</span><span>{catalogue.kind === "passenger" ? home.passengerRange : home.commercialRange}</span><b>{catalogue.kind === "passenger" ? home.passengerTitle : home.commercialTitle}</b></div>
        <div className="br-catalogue-details"><p>{catalogue.range}</p><h3>{catalogue.title}</h3><div className="br-catalogue-actions">
          {catalogue.pdf ? <a className="btn btn-red" href={catalogue.pdf} target="_blank" rel="noopener noreferrer"><Icon name="eye" />{home.catalogueBrowse}</a> : <Link className="btn btn-red" href={L("/products")}><Icon name="eye" />{home.catalogueBrowse}</Link>}
          {catalogue.pdf ? <a className="btn btn-outline" href={catalogue.pdf} download><Icon name="download" />{home.cataloguePdf}</a> : <span className="br-catalogue-pending">{home.cataloguePending}</span>}
        </div></div>
      </article>)}</div>
    </div></section>
    <section className="br-partner-band" aria-labelledby="partner-heading"><div className="wrap"><div className="br-partner-panel">
      <div className="br-partner-image"><img src="/images/bravero-partner-reference.jpg" alt={lang === "it" ? "Partner commerciali che si stringono la mano" : "Business partners shaking hands"} loading="lazy" /></div>
      <div className="br-partner-copy"><p className="br-section-eyebrow">{home.partnerEyebrow}</p><h2 id="partner-heading">{home.partnerFirst} <span>{home.partnerSecond}</span></h2><p>{home.partnerLead}</p><Link className="btn btn-red" href={L("/partner")}>{home.partnerButton}<Icon name="arrow" className="flip" /></Link></div>
    </div></div></section>
  </>;
}
