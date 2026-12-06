"use client";

import { useId, useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { rangeCopy, rangeGroups, rangeProducts, type RangeProduct, type RangeGroup } from "@/lib/range";

const shape = "M284.61 10.72L1482.56 10.72A75.78 75.78 0 0 1 1555.44 107.28L1436.87 523.20A161.06 161.06 0 0 1 1281.97 640.10L530.60 640.10A58.54 58.54 0 0 1 492.70 626.18L455.84 594.87A59.40 59.40 0 0 0 417.38 580.74L69.38 580.74A55.19 55.19 0 0 1 15.89 511.93L108.62 147.53A181.60 181.60 0 0 1 284.61 10.72Z";
const accent = "M16 512L109 148M16 512C10 546 27 581 69 581H417C461 581 475 630 531 640";

function RangeCard({ product, lang, view }: { product: RangeProduct; lang: Lang; view: string }) {
  const id = useId().replaceAll(":", "");
  const name = `${product.line1} ${product.line2}`;
  const small = name.length > 19;
  return <Link className={`brv-card${product.featured ? " brv-card-featured" : ""}`} href={`/${lang}/range/${product.slug}`} aria-label={`${name} — ${view}`}>
    <svg viewBox="0 0 1584 671" aria-hidden="true" focusable="false">
      <defs><clipPath id={`clip-${id}`}><path d={shape} /></clipPath></defs>
      <path className="brv-card-fill" d={shape} />
      <path className="brv-card-outline" d={shape} />
      <path className="brv-card-accent" d={accent} pathLength="1" />
      {product.image && <image className="brv-card-image" href={product.image} x="840" y="120" width="620" height="500" preserveAspectRatio="xMidYMid meet" clipPath={`url(#clip-${id})`} />}
      <text className="brv-card-name" x="228" y="295" fontSize={small ? 74 : 94}>
        <tspan x="228">{product.line1}</tspan><tspan className="brv-card-name-accent" x="196" dy="1.2em">{product.line2}</tspan>
      </text>
      <text className="brv-card-more" x="160" y="490">{view} ›</text>
    </svg>
  </Link>;
}

export default function BraveroRange({ lang, products = rangeProducts, compact = false }: { lang: Lang; products?: RangeProduct[]; compact?: boolean }) {
  const copy = rangeCopy(lang);
  const [filter, setFilter] = useState<RangeGroup | "all">("all");
  const groups = rangeGroups.filter((group) => products.some((product) => product.group === group));
  return <section className={`brv-range${compact ? " brv-range-compact" : ""}`} id={compact ? undefined : "range"} aria-labelledby={compact ? undefined : "brv-range-heading"}>
    <div className="brv-range-inner">
      {!compact && <div className="brv-range-top">
        <div><p className="brv-range-eyebrow">{copy.eyebrow}</p><h2 id="brv-range-heading">{copy.first} <span>{copy.second}</span></h2><p className="brv-range-lede">{copy.lede}</p></div>
        <div className="brv-range-chips" role="group" aria-label={copy.eyebrow}>
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>{copy.all}</button>
          {groups.map((group) => <button type="button" key={group} aria-pressed={filter === group} onClick={() => setFilter(group)}>{copy.groups[group]}</button>)}
        </div>
      </div>}
      {groups.filter((group) => compact || filter === "all" || filter === group).map((group) => {
        const items = products.filter((product) => product.group === group);
        const featured = items.filter((product) => product.featured);
        const regular = items.filter((product) => !product.featured);
        return <div className="brv-range-group" key={group}>
          {!compact && <h3>{copy.groups[group]} <small>{items.length}</small></h3>}
          {featured.length > 0 && <div className="brv-range-grid brv-range-grid-featured">{featured.map((product) => <RangeCard key={product.slug} product={product} lang={lang} view={copy.view} />)}</div>}
          {regular.length > 0 && <div className="brv-range-grid">{regular.map((product) => <RangeCard key={product.slug} product={product} lang={lang} view={copy.view} />)}</div>}
        </div>;
      })}
    </div>
  </section>;
}
