"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { rangeCopy, rangeGroups, localizedRangeProducts, type RangeProduct, type RangeGroup } from "@/lib/range";
import { rangeCardAccent, rangeCardShape, rangeCardSpine } from "@/lib/rangeCardPaths";

function RangeCard({ product, lang, view }: { product: RangeProduct; lang: Lang; view: string }) {
  const id = useId().replaceAll(":", "");
  const name = `${product.line1} ${product.line2}`;
  const titleRef = useRef<SVGTextElement>(null);
  useEffect(() => {
    let active = true;
    const size = product.featured ? 78 : 94;
    document.fonts.ready.then(() => {
      const title = titleRef.current;
      if (!active || !title) return;
      const width = Math.max(...Array.from(title.querySelectorAll("tspan"), (line) => line.getComputedTextLength()));
      if (width > 560) title.setAttribute("font-size", (size * 560 / width).toFixed(1));
    });
    return () => { active = false; };
  }, [product.featured, product.line1, product.line2]);
  return <Link className={`brv-card${product.featured ? " brv-card-featured" : ""}`} href={`/${lang}/range/${product.slug}`} aria-label={`${name} — ${view}`}>
    <svg viewBox="0 0 1584 671" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`clip-${id}`}><path d={rangeCardShape} /></clipPath>
        <mask id={`reveal-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1584" height="671"><path className="brv-card-reveal" d={rangeCardSpine} pathLength="1" /></mask>
      </defs>
      <path className="brv-card-fill" d={rangeCardShape} />
      <path className="brv-card-outline" d={rangeCardShape} />
      {product.image && <image className="brv-card-image" href={product.image} x="840" y="160" width="600" height="440" preserveAspectRatio="xMidYMid meet" clipPath={`url(#clip-${id})`} />}
      <text ref={titleRef} className="brv-card-name" x="235" y="300" fontSize={product.featured ? 78 : 94}>
        <tspan x="235">{product.line1}</tspan><tspan className="brv-card-name-accent" x="197" dy="1.2em">{product.line2}</tspan>
      </text>
      <text className="brv-card-more" x="160" y="490">{view} ›</text>
      <path className="brv-card-accent" d={rangeCardAccent} mask={`url(#reveal-${id})`} />
    </svg>
  </Link>;
}

export default function BraveroRange({ lang, products = localizedRangeProducts(lang), compact = false }: { lang: Lang; products?: RangeProduct[]; compact?: boolean }) {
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
