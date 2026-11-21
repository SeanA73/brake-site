import Link from "next/link";
import { Icon } from "@/components/Icon";
import VehicleSearch from "@/components/VehicleSearch";
import RegionalMap from "@/components/RegionalMap";
import HeroCarousel from "@/components/HeroCarousel";
import { searchLabels } from "@/components/blocks";
import { vehicleTree } from "@/lib/catalogue";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "", t("about.lead"), t("home.lead"));
}

export default async function Home({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const tree = await vehicleTree();
  const heroA = t("home.h1a");
  const heroB = t("home.h1b");
  const L = (p: string) => `/${lang}${p}`;
  const categories = [
    { name: t("nav.pads"), image: "/images/brake-pads-category.png", href: L("/products?cat=pads") },
    { name: t("nav.discs"), image: "/images/brake-disc-category.png", href: L("/products?cat=discs") },
  ];

  return <>
    <HeroCarousel
      eyebrow={t("hero.eyebrow")}
      titleA={heroA}
      titleB={heroB}
      lead={t("home.lead")}
      tagline={t("hero.tag")}
      findLabel={t("btn.find")}
      productsLabel={t("range.all")}
      findHref={L("/part-finder")}
      productsHref={L("/products")}
      slidesLabel={t("hero.slides")}
      slideLabels={[t("hero.slide.one"), t("hero.slide.two"), t("hero.slide.three")]}
      pauseLabel={t("motion.pause")}
      playLabel={t("motion.play")}
    />
    <section className="bs-finder"><div className="wrap">
      <VehicleSearch lang={lang} tree={tree} variant="quick" labels={{ ...searchLabels(t), title: t("qf.title"), hint: t("qf.hint") }} />
    </div></section>
    <section className="section br-home-range" aria-labelledby="product-lines-heading"><div className="wrap">
      <div className="sec-head"><h2 className="h2" id="product-lines-heading">{t("range.title")}</h2></div>
      <div className="br-category-grid">{categories.map((category) => <Link className="br-category-card" key={category.href} href={category.href}>
        <span className="br-category-media"><img src={category.image} alt="" /></span>
        <span className="br-category-name">{category.name}<Icon name="arrow" className="flip" /></span>
      </Link>)}</div>
    </div></section>
    <section className="bs-mena br-region" aria-label={t("region.map")}><div className="wrap">
      <RegionalMap alt={t("region.map")} pauseLabel={t("motion.pause")} playLabel={t("motion.play")} />
    </div></section>
    <section className="section br-home-about"><div className="wrap br-home-about-grid">
      <div><p className="eyebrow-line">{t("about.eyebrow")}</p><h2 className="h2">{t("about.title")}</h2>
        <p>{t("about.text")}</p><Link className="btn btn-dark" href={L("/about")}>{t("about.btn")}<Icon name="chevron" className="flip" /></Link></div>
      <div className="br-home-about-visual" aria-hidden="true"><Icon name="shield" /></div>
    </div></section>
    <section className="dist-band br-partner-band"><div className="wrap">
      <div className="br-partner-image" role="img" aria-label={t("partner.image.pending")}><Icon name="layers" /></div>
      <div><h2>{t("db.t")}</h2><p>{t("partner.copy")}</p><Link className="btn btn-red" href={L("/partner")}>{t("db.btn")}<Icon name="arrow" className="flip" /></Link></div>
    </div></section>
  </>;
}
