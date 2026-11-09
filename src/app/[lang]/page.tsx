import Link from "next/link";
import { Icon } from "@/components/Icon";
import { NewsCard } from "@/components/ui";
import VehicleSearch from "@/components/VehicleSearch";
import Spotlight from "@/components/Spotlight";
import GlobeVideo from "@/components/GlobeVideo";
import { searchLabels } from "@/components/blocks";
import { CONFIG as ENV, LINES, getConfig } from "@/lib/config";
import { listNews, vehicleTree } from "@/lib/catalogue";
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
  const [tree, news] = await Promise.all([vehicleTree(), listNews(3)]);
  /* Admin headline: first line is white, optional second line takes the accent colour. Blank = built-in translation. */
  const [h1a, h1b = ""] = (CONFIG.hero.title[lang] || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const heroA = h1a || t("home.h1a"), heroB = h1a ? h1b : t("home.h1b");
  const heroSub = CONFIG.hero.sub[lang] || t("home.lead");
  const L = (p: string) => `/${lang}${p}`;
  const motion = { pauseLabel: t("motion.pause"), playLabel: t("motion.play") };

  const range: [string, string][] = [
    ["range.pads", L("/products?cat=pads")], ["range.discs", L("/products?cat=discs")],
    ["range.heavy", L("/products?cat=pads&seg=suv")], ["range.sport", L("/products?cat=pads&line=Sport")],
  ];
  const certs: [string, DocKey][] = [["ECE R90", "cert-ece-r90"], ["ISO 9001", "cert-iso-9001"], ["IATF 16949", "cert-iatf-16949"]];
  const stats: [keyof typeof ENV.stats, string][] = [["parts", "stat.parts"], ["models", "stat.models"], ["countries", "stat.countries"], ["years", "stat.years"]];

  return (
    <>
      {/* Hero */}
      <section className="bs-hero">
        <div className="wrap">
          <div className="bs-hero-copy">
            <p className="eyebrow-line">{t("hero.eyebrow")}</p>
            <h1 className="display"><span>{heroA}</span>{heroB && <> <span className="y">{heroB}</span></>}</h1>
            <span className="ybar" aria-hidden="true" />
            <p className="lead">{heroSub}</p>
            <div className="ctas">
              <Link className="btn btn-red" href={L("/part-finder")}>{t("btn.find")}<Icon name="chevron" className="flip" /></Link>
              <Link className="btn btn-outline" href={L("/distributors")}>{t("btn.become")}<Icon name="chevron" className="flip" /></Link>
            </div>
            <p className="micro">{t("hero.tag")}</p>
          </div>
          <Spotlight brand={CONFIG.brand} label={t("spot.label")} alt={t("spot.alt")} {...motion} />
        </div>
      </section>

      {/* Part finder */}
      <section className="bs-finder">
        <div className="wrap">
          <VehicleSearch lang={lang} tree={tree} variant="quick" labels={{ ...searchLabels(t), title: t("qf.title"), hint: t("qf.hint") }} />
        </div>
      </section>

      {/* Product range */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div><p className="eyebrow-line">{t("range.eyebrow")}</p><h2 className="h2">{t("range.title")}</h2><span className="ybar" aria-hidden="true" /></div>
            <p className="side-note">{t("range.side")}</p>
          </div>
          <div className="grid g2">
            {range.map(([k, href]) => (
              <Link key={k} className="range-tile lift" href={href}>
                <div className="ph">{t("ph.photo")}</div>
                <div className="rt-body">
                  <div><h3><span className="slash" aria-hidden="true">/</span> {t(k)}</h3><p>{t(k + ".d")}</p></div>
                  <span className="sq-arrow" aria-hidden="true"><Icon name="arrow" className="flip" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Product lines */}
      <section className="section band">
        <div className="wrap">
          <div className="sec-head"><div><h2 className="h2">{t("lines.title")}</h2><span className="ybar" aria-hidden="true" /></div></div>
          <div className="grid g3">
            {LINES.map((l, i) => (
              <div key={l} className="series-card">
                <p className="series-n">0{i + 1} / {t("lines.series")}</p>
                <span className={"sbadge s-" + l.split(" ")[0].toLowerCase()}>{t("line." + l)}</span>
                <p>{t("line." + l + ".d")}</p>
                <Link className="link-arrow" href={L(`/products?cat=pads&line=${encodeURIComponent(l)}`)}>{t("lines.see")} <Icon name="arrow" className="flip" /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engineered for MENA roads — globe network video */}
      <section className="bs-mena">
        <GlobeVideo {...motion} />
        <div className="wrap">
          <div className="mena-copy">
            <h2 className="h2">{t("mena.title")}</h2>
            <span className="ybar" aria-hidden="true" />
            <p>{t("mena.text")}</p>
            <p className="f-markets">{t("markets")}</p>
            <Link className="btn btn-red" href={L("/technology")}>{t("mena.btn")}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
      </section>

      {/* Tested beyond the limit */}
      <section className="section">
        <div className="wrap">
          <div className="two-col">
            <div>
              <h2 className="h2">{t("q.title")}</h2>
              <span className="ybar" aria-hidden="true" />
              <p className="muted">{t("q.lead")}</p>
              <div className="cert-row">
                {certs.map(([name, key]) => {
                  const url = docUrl(key);
                  return url
                    ? <a key={key} className="cert-chip ok" href={url} target="_blank" rel="noopener"><b>{name}</b><small>{t("cert.dl")}</small></a>
                    : <div key={key} className="cert-chip"><b>{name}</b><small>{t("q.pending")}</small></div>;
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
          <h2 className="h2">{t("about.title")}</h2>
          <span className="ybar" aria-hidden="true" />
          <p className="about-tag">{t("about.tag")}</p>
          <p className="muted">{t("about.text")}</p>
          <Link className="btn btn-red" href={L("/about")}>{t("about.btn")}<Icon name="chevron" className="flip" /></Link>
        </div>
      </section>

      {/* Authenticity */}
      <section className="section-sm">
        <div className="wrap">
          <div className="auth-band">
            <span className="qr"><Icon name="qr" /></span>
            <div><h2>{t("ab.t")}</h2><p>{t("ab.d")}</p></div>
            <Link className="btn btn-red" href={L("/authenticity")}>{t("ab.btn")}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
      </section>

      {/* News */}
      {news.length > 0 && (
        <section className="section-sm">
          <div className="wrap">
            <div className="sec-head"><div><h2 className="h2">{t("news.title")}</h2><span className="ybar" aria-hidden="true" /></div><Link className="link-arrow" href={L("/news")}>{t("news.all")} <Icon name="arrow" className="flip" /></Link></div>
            <div className="grid g3">{news.map((n) => <NewsCard key={n.id} n={n} lang={lang} t={t} />)}</div>
          </div>
        </section>
      )}

      {/* Distributor band */}
      <section className="dist-band">
        <div className="wrap">
          <div><p>{t("db.small")}</p><h2>{t("db.t")}</h2></div>
          <Link className="btn btn-black" href={L("/distributors")}>{t("db.btn")}<Icon name="arrow" className="flip" /></Link>
        </div>
      </section>
    </>
  );
}
