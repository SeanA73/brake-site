import Link from "next/link";
import { Icon } from "@/components/Icon";
import { NewsCard, Photo } from "@/components/ui";
import VehicleSearch from "@/components/VehicleSearch";
import RegionalMap from "@/components/RegionalMap";
import { searchLabels } from "@/components/blocks";
import { CONFIG as ENV, LINES, getConfig } from "@/lib/config";
import { listNews, listProducts, pName, vehicleTree, type Product } from "@/lib/catalogue";
import { docUrl, type DocKey } from "@/lib/files";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const CONFIG = await getConfig();
  return meta(lang, "", "", CONFIG.hero.sub[lang] || t("home.lead"));
}

export default async function Home({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const CONFIG = await getConfig();
  const [tree, news, products] = await Promise.all([vehicleTree(), listNews(3), listProducts()]);
  /* Admin headline: first line is white, optional second line takes the accent colour. Blank = built-in translation. */
  const [h1a, h1b = ""] = (CONFIG.hero.title[lang] || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const heroA = h1a || t("home.h1a"), heroB = h1a ? h1b : t("home.h1b");
  const heroSub = CONFIG.hero.sub[lang] || t("home.lead");
  const L = (p: string) => `/${lang}${p}`;
  const motion = { pauseLabel: t("motion.pause"), playLabel: t("motion.play") };
  const trustItems = ["shield", "gauge", "award", "wrench"] as const;
  const serviceItems = ["disc", "pad", "file", "phone"] as const;

  const range: [string, string, string][] = [
    ["range.pads", L("/products?cat=pads"), "pad"], ["range.discs", L("/products?cat=discs"), "disc"],
    ["range.heavy", L("/products?cat=pads&seg=suv"), "heavy"], ["range.sport", L("/products?cat=pads&line=Sport"), "gauge"],
  ];
  const used = new Set<number>();
  const featured = range.map(([key, href, icon], index) => {
    const product = products.find((p) => !used.has(p.id) && (index === 0 ? p.category === "pads" && p.segment === "car" : index === 1 ? p.category === "discs" : index === 2 ? p.category === "pads" && p.segment === "suv" : p.category === "pads" && p.line === "Sport"));
    if (product) used.add(product.id);
    return { key, href, icon, product };
  });
  const cardSpecs = (p: Product) => [
    [t("card.type"), t("cat." + p.category)],
    [t("card.position"), t("pos." + p.position)],
    [t("card.part"), p.part_number],
  ];
  const certs: [string, DocKey][] = [["ECE R90", "cert-ece-r90"], ["ISO 9001", "cert-iso-9001"], ["IATF 16949", "cert-iatf-16949"]];
  const stats: [keyof typeof ENV.stats, string][] = [["parts", "stat.parts"], ["models", "stat.models"], ["countries", "stat.countries"], ["years", "stat.years"]];

  return (
    <>
      {/* Hero */}
      <section className="bs-hero br-hero">
        <div className="wrap">
          <div className="bs-hero-copy">
            <p className="eyebrow-line">{t("hero.eyebrow")}</p>
            <h1 className="display"><span>{heroA}</span>{heroB && <> <span className="y hero-accent">{heroB}</span></>}</h1>
            <p className="lead">{heroSub}</p>
            <div className="ctas">
              <Link className="btn btn-red" href={L("/part-finder")}>{t("btn.find")}<Icon name="chevron" className="flip" /></Link>
              <Link className="btn btn-outline" href={L("/products")}>{t("range.all")}<Icon name="chevron" className="flip" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Part finder */}
      <section className="bs-finder">
        <div className="wrap">
          <p className="eyebrow-line">{t("qf.eyebrow")}</p>
          <VehicleSearch lang={lang} tree={tree} variant="quick" labels={{ ...searchLabels(t), title: t("qf.title"), hint: t("qf.hint") }} />
        </div>
      </section>

      <section className="br-trust" aria-label={t("trust.label")}>
        <div className="wrap br-strip-grid">
          {trustItems.map((icon, index) => <div className="br-strip-item" key={icon}>
            <Icon name={icon} />
            <div><strong>{t(`trust.${index + 1}.title`)}</strong><span>{t(`trust.${index + 1}.text`)}</span></div>
          </div>)}
        </div>
      </section>

      {/* Product range */}
      <section className="section home-range br-home-range">
        <div className="wrap">
          <div className="sec-head">
            <div><h2 className="h2 br-section-title">{t("range.title")}</h2><span className="ybar" aria-hidden="true" /></div>
            <Link className="br-view-all" href={L("/products")}>{t("range.all")} <Icon name="arrow" className="flip" /></Link>
          </div>
          <div className="br-product-grid">
            {featured.map(({ key, href, product }, index) => (
              <Link key={key} className="range-tile catalogue-card br-product-card lift" href={product ? L(`/products/${product.slug}`) : href}>
                <div className="catalogue-card-top">
                  <span className="catalogue-card-number"><bdi dir="ltr">{String(index + 1).padStart(2, "0")}</bdi></span>
                  <span className="catalogue-card-badge">{product ? product.line === "Premium Ceramic" ? t("card.ceramic") : product.oe_numbers.length ? t("card.oe") : t("line." + product.line) : t("range.category")}</span>
                </div>
                <div className="catalogue-card-media">
                  {product?.photos?.[0] ? <Photo p={product} lang={lang} t={t} /> : <><img className="br-category-img" src={product?.category === "discs" ? "/images/brake-disc-category.png" : "/images/brake-pads-category.png"} alt="" /><span className="br-visual-note">{t("card.visual")}</span></>}
                </div>
                <div className="catalogue-card-body">
                  <p className="catalogue-card-kicker">{t(key)}</p>
                  <h3>{product ? pName(product, lang) : t(key)}</h3>
                  {product && <p className="br-card-meta"><span>{t("card.position")}: {t("pos." + product.position)}</span><bdi dir="ltr">{product.part_number}</bdi></p>}
                  <div className="catalogue-card-foot"><span>{t(product ? "card.view" : "range.explore")}</span><Icon name="arrow" className="flip" /></div>
                </div>
              </Link>
            ))}
            <aside className="br-promo">
              <span className="br-promo-kicker">{t("promo.eyebrow")}</span>
              <h3>{t("promo.title")}</h3>
              <p>{t("promo.text")}</p>
              <Link className="btn btn-red" href={L("/distributors")}>{t("promo.cta")}<Icon name="arrow" className="flip" /></Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="br-service" aria-label={t("service.label")}>
        <div className="wrap br-strip-grid">
          {serviceItems.map((icon, index) => <div className="br-strip-item" key={icon}>
            <Icon name={icon} />
            <div><strong>{t(`service.${index + 1}.title`)}</strong><span>{t(`service.${index + 1}.text`)}</span></div>
          </div>)}
        </div>
      </section>

      {/* Product lines */}
      <section className="section band home-lines">
        <div className="wrap">
          <div className="sec-head"><div><p className="eyebrow-line">{t("lines.eyebrow")}</p><h2 className="h2 two-tone">{t("lines.title.base")} <span>{t("lines.title.accent")}</span></h2><span className="ybar" aria-hidden="true" /></div></div>
          <div className="grid g3">
            {LINES.map((l, i) => {
              const product = products.find((p) => p.line === l);
              return <div key={l} className="series-card catalogue-card">
                <div className="catalogue-card-top"><span className="catalogue-card-number"><bdi dir="ltr">0{i + 1}</bdi><span>/ {t("lines.series")}</span></span><span className="catalogue-card-badge">{t("line." + l)}</span></div>
                {product && <div className="series-card-media"><Photo p={product} lang={lang} t={t} /></div>}
                <div className="series-card-body">
                  <h3>{t("line." + l)}</h3>
                  <p className="series-description">{t("line." + l + ".d")}</p>
                  {product && <dl className="catalogue-card-specs">{cardSpecs(product).map(([label, value]) => <div key={label}><dt>{label}</dt><dd dir={label === t("card.part") ? "ltr" : undefined}>{value}</dd></div>)}</dl>}
                  <Link className="catalogue-card-foot" href={product ? L(`/products/${product.slug}`) : L(`/products?cat=pads&line=${encodeURIComponent(l)}`)}>
                    <span>{t(product ? "card.view" : "lines.see")}</span>
                    <span className="sq-arrow" aria-hidden="true"><Icon name="arrow" className="flip" /></span>
                  </Link>
                  {product && <Link className="series-browse" href={L(`/products?cat=pads&line=${encodeURIComponent(l)}`)}>{t("lines.see")} <Icon name="arrow" className="flip" /></Link>}
                </div>
              </div>;
            })}
          </div>
        </div>
      </section>

      {/* Engineered for MENA roads — regional map with calm location pins */}
      <section className="bs-mena">
        <div className="wrap">
          <div className="mena-copy">
            <p className="eyebrow-line">{t("mena.eyebrow")}</p>
            <h2 className="h2">{t("mena.title")}</h2>
            <span className="ybar" aria-hidden="true" />
            <p>{t("mena.text")}</p>
            <p className="f-markets">{t("markets")}</p>
            <Link className="btn btn-dark" href={L("/technology")}>{t("mena.btn")}<Icon name="chevron" className="flip" /></Link>
          </div>
          <RegionalMap markets={t("markets")} {...motion} />
        </div>
      </section>

      {/* Tested beyond the limit */}
      <section className="section home-quality">
        <div className="wrap">
          <div className="two-col">
            <div>
              <p className="eyebrow-line">{t("q.eyebrow")}</p>
              <h2 className="h2 two-tone">{t("q.title.base")} <span>{t("q.title.accent")}</span></h2>
              <span className="ybar" aria-hidden="true" />
              <p className="muted">{t("q.lead")}</p>
              <div className="cert-row">
                {certs.map(([name, key]) => {
                  const url = docUrl(key);
                  return url
                    ? <a key={key} className="cert-chip accent-card ok" href={url} target="_blank" rel="noopener"><span className="icon-chip" aria-hidden="true"><Icon name="award" /></span><b>{name}</b><small>{t("cert.dl")}</small></a>
                    : <div key={key} className="cert-chip accent-card"><span className="icon-chip" aria-hidden="true"><Icon name="award" /></span><b>{name}</b><small>{t("q.pending")}</small></div>;
                })}
              </div>
              <p className="tiny">{t("q.disclaimer")}</p>
            </div>
            <ul className="feat-list">
              {[1, 2, 3, 4].map((i) => <li key={i}><Icon name="check" />{t("q.f" + i)}</li>)}
            </ul>
          </div>
          <div className="stat-row">
            {stats.map(([k, l]) => <div key={k} className="stat-box"><b>{CONFIG.stats[k]}</b><span>{t(l)}</span></div>)}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="bs-about">
        <div className="about-img"><div className="ph">{t("ph.photo")} · Manufacturing</div></div>
        <div className="about-copy">
          <p className="eyebrow-line">{t("about.eyebrow")}</p>
          <h2 className="h2">{t("about.title")}</h2>
          <span className="ybar" aria-hidden="true" />
          <p className="about-tag">{t("about.tag")}</p>
          <p className="muted">{t("about.text")}</p>
          <Link className="btn btn-dark" href={L("/about")}>{t("about.btn")}<Icon name="chevron" className="flip" /></Link>
        </div>
      </section>

      {/* Authenticity */}
      <section className="section-sm home-auth">
        <div className="wrap">
          <div className="auth-band">
            <span className="qr"><Icon name="qr" /></span>
            <div><h2>{t("ab.t")}</h2><p>{t("ab.d")}</p></div>
            <Link className="btn btn-dark" href={L("/authenticity")}>{t("ab.btn")}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
      </section>

      {/* News */}
      {news.length > 0 && (
        <section className="section-sm home-news">
          <div className="wrap">
            <div className="sec-head"><div><p className="eyebrow-line">{t("news.eyebrow")}</p><h2 className="h2">{t("news.title")}</h2><span className="ybar" aria-hidden="true" /></div><Link className="link-arrow" href={L("/news")}>{t("news.all")} <Icon name="arrow" className="flip" /></Link></div>
            <div className="grid g3">{news.map((n) => <NewsCard key={n.id} n={n} lang={lang} t={t} />)}</div>
          </div>
        </section>
      )}

      {/* Distributor band */}
      <section className="dist-band">
        <div className="wrap">
          <div><p>{t("db.small")}</p><h2>{t("db.t")}</h2></div>
          <Link className="btn btn-red" href={L("/distributors")}>{t("db.btn")}<Icon name="arrow" className="flip" /></Link>
        </div>
      </section>
    </>
  );
}
