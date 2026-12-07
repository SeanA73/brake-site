import Link from "next/link";
import { Icon } from "./Icon";
import { CONFIG } from "@/lib/config";
import { pName, vehicles, extras, type Product, type Match, type News } from "@/lib/catalogue";
import type { Lang, T } from "@/lib/i18n";

export const Arr = () => <span className="flip" aria-hidden="true">&rarr;</span>;


export function HeroDisc() {
  const cx = 200, cy = 200;
  const pt = (r: number, deg: number) => { const q = (deg * Math.PI) / 180; return `${(cx + r * Math.cos(q)).toFixed(1)} ${(cy + r * Math.sin(q)).toFixed(1)}`; };
  const holes: [number, number][] = [];
  [112, 132, 152].forEach((rr, ri) => { for (let i = 0; i < 18; i++) { const a = ((i * 20 + ri * 6.5) * Math.PI) / 180; holes.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } });
  const lugs = [0, 1, 2, 3, 4].map((i) => { const a = ((i * 72 - 90) * Math.PI) / 180; return [cx + 44 * Math.cos(a), cy + 44 * Math.sin(a)]; });
  const cal = `M${pt(198, -42)} A198 198 0 0 1 ${pt(198, 42)} L${pt(128, 42)} A128 128 0 0 0 ${pt(128, -42)} Z`;
  return (
    <svg className="hero-art" viewBox="0 0 420 400" role="img" aria-label={`${CONFIG.brand} brake disc and caliper`}>
      <defs>
        <radialGradient id="dg" cx="45%" cy="40%" r="65%"><stop offset="0" stopColor="#4A5158" /><stop offset=".7" stopColor="#2E3338" /><stop offset="1" stopColor="#22262A" /></radialGradient>
        <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E5482F" /><stop offset="1" stopColor="#A82A15" /></linearGradient>
      </defs>
      <circle cx="200" cy="200" r="182" fill="url(#dg)" stroke="#1A1D21" strokeWidth="3" />
      <circle cx="200" cy="200" r="168" fill="none" stroke="#5A626A" strokeWidth="1" opacity=".5" />
      <circle cx="200" cy="200" r="96" fill="none" stroke="#1A1D21" strokeWidth="2" />
      {holes.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.2" fill="#0F1113" stroke="#3A4148" strokeWidth="1" />)}
      <circle cx="200" cy="200" r="86" fill="#3A4046" stroke="#1A1D21" strokeWidth="2" /><circle cx="200" cy="200" r="70" fill="#454C53" />
      {lugs.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="8" fill="#0F1113" stroke="#555D65" strokeWidth="2" />)}
      <circle cx="200" cy="200" r="22" fill="#0F1113" stroke="#5A626A" strokeWidth="2" />
      <path d={cal} fill="url(#cg)" stroke="#8E2311" strokeWidth="2" strokeLinejoin="round" />
      <path id="calText" d={`M${pt(163, -36)} A163 163 0 0 1 ${pt(163, 36)}`} fill="none" />
      <text fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="22" letterSpacing="3" fill="#fff">
        <textPath href="#calText" startOffset="50%" textAnchor="middle">{CONFIG.brand}</textPath>
      </text>
    </svg>
  );
}
export function PageHead({ lang, t, title, sub, crumbs, children }: { lang: Lang; t: T; title: string; sub?: string; crumbs?: [string, string?][]; children?: React.ReactNode }) {
  const list = crumbs || [[title]];
  return (
    <section className="page-head">
      <div className="wrap">
        <nav className="crumbs" aria-label={t("about.breadcrumb.label")}>
          <ol>
            <li><Link href={`/${lang}`}>{t("bc.home")}</Link></li>
            {list.map(([label, href], i) => <li key={i} aria-current={href ? undefined : "page"}>{href ? <Link href={href}>{label}</Link> : label}</li>)}
          </ol>
        </nav>
        <h1>{title}</h1>
        <span className="ybar" aria-hidden="true" />
        {sub && <p>{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export function Badge({ line, t }: { line: string; t: T }) {
  const cls = line === "Premium Ceramic" ? "b-Premium" : line === "Sport" ? "b-Sport" : "b-Standard";
  return <span className={`badge ${cls}`}>{t("line." + line)}</span>;
}

export function Photo({ p, lang, t, label, large }: { p: Product | Match; lang: Lang; t: T; label?: string; large?: boolean }) {
  const src = "photos" in p && p.photos?.[0];
  if (src) return <img className={"pimg" + (large ? " main" : "")} src={src} alt={pName(p, lang)} loading="lazy" />;
  const categoryImage = p.category === "discs" ? "/images/brake-disc-category.png" : "/images/brake-pads-category.png";
  return <div className={"ph br-photo-fallback" + (large ? " main" : "")} role="img" aria-label={`${t("card.visual")}: ${pName(p, lang)}`}>
    <img src={categoryImage} alt="" loading="lazy" />
    <span>{label || t("card.visual")}</span>
  </div>;
}

export function SampleNotice({ t }: { t: T }) {
  if (!CONFIG.sampleNotice) return null;
  return <div className="notice" role="note"><Icon name="alert" />{t("sample")}</div>;
}

export function ProductCard({ p, lang, t }: { p: Product; lang: Lang; t: T }) {
  const v = vehicles(p);
  return (
    <Link className="card lift pcard" href={`/${lang}/products/${p.slug}`}>
      <Photo p={p} lang={lang} t={t} />
      <span><Badge line={p.line} t={t} /></span>
      <h3>{pName(p, lang)}</h3>
      <div className="meta"><b>{p.part_number}</b> · {t("pos." + p.position)}</div>
      <div className="fits">{t("fits")} {v.slice(0, 2).join(", ")}{v.length > 2 ? ` +${v.length - 2}` : ""}</div>
    </Link>
  );
}

export function OptionalPills({ p, matches, lang, t }: { p: Product; matches: Match[]; lang: Lang; t: T }) {
  const x = extras(p, matches);
  if (!matches.length && !x.sensor && !x.kit) return null;
  return (
    <div className="opt">
      <span>{t("opt.label")}</span>
      {matches.map((m) => (
        <Link key={m.id} className="opill" href={`/${lang}/products/${m.slug}`}>
          <Icon name={m.category === "discs" ? "disc" : "pad"} />{t(m.category === "discs" ? "pd.match.discs" : "pd.match.pads")} · {m.part_number}
        </Link>
      ))}
      {x.sensor && <span className="opill"><Icon name="sensor" />{t("opt.sensor")} · {x.sensor}</span>}
      {x.kit && <span className="opill"><Icon name="kit" />{t("opt.kit")} · {x.kit}</span>}
    </div>
  );
}

export function ResultCard({ p, matches, lang, t }: { p: Product; matches: Match[]; lang: Lang; t: T }) {
  const href = `/${lang}/products/${p.slug}`;
  return (
    <article className="card rcard">
      <Link className="imglink" href={href} aria-label={`${pName(p, lang)} ${p.part_number}`}><Photo p={p} lang={lang} t={t} /></Link>
      <div>
        <Badge line={p.line} t={t} />
        <h3><Link href={href}>{pName(p, lang)}</Link></h3>
        <div className="meta">
          <span>{t("pd.partno")} <b>{p.part_number}</b></span><span>{t("axle." + p.position)}</span>
          {p.oe_numbers.length > 0 && <span>{t("oe")} <b>{p.oe_numbers.join(", ")}</b></span>}
        </div>
      </div>
      <div className="acts">
        <Link className="btn btn-ghost btn-sm" href={href}>{t("btn.details")}</Link>
        <Link className="btn btn-red btn-sm" href={`/${lang}/contact?part=${encodeURIComponent(p.slug)}`}>{t("btn.inquire")}</Link>
      </div>
      <OptionalPills p={p} matches={matches} lang={lang} t={t} />
    </article>
  );
}

export function fmtDate(d: string, lang: Lang) {
  try { return new Date(d + "T00:00:00").toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" }); } catch { return d; }
}

export function NewsCard({ n, lang, t }: { n: News; lang: Lang; t: T }) {
  return (
    <Link className="card lift news-card" href={`/${lang}/news/${n.slug}`}>
      {n.image ? <img className="pimg" style={{ aspectRatio: "16/9", borderRadius: 0 }} src={n.image} alt="" loading="lazy" /> : <div className="ph">{t("ph.image")}</div>}
      <div className="body">
        <span><span className="tag">{t("tag." + n.tag)}</span></span>
        <h3>{n.title[lang] || (lang === "it" ? "" : n.title.en)}</h3>
        <time dateTime={n.published_at}>{fmtDate(n.published_at, lang)}</time>
      </div>
    </Link>
  );
}

/* Pills that are plain links: filter state lives in the URL, so every filtered view is shareable and indexable. */
export function LinkPills({ items, current, href, label }: { items: [string, string][]; current: string; href: (v: string) => string; label: string }) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {items.map(([v, text]) => <Link key={v} href={href(v)} scroll={false} aria-current={current === v ? "true" : undefined} className={current === v ? "on" : ""}>{text}</Link>)}
    </div>
  );
}
