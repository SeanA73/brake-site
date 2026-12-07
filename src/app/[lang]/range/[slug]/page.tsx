import Link from "next/link";
import { notFound } from "next/navigation";
import BraveroRange from "@/components/BraveroRange";
import RangeFinder from "@/components/RangeFinder";
import { vehicleTree } from "@/lib/catalogue";
import { docUrl } from "@/lib/files";
import { ctx, meta } from "@/lib/page";
import { rangeCopy, rangeProduct, localizedRangeProducts } from "@/lib/range";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  const { slug } = await params;
  const product = rangeProduct(slug, lang);
  if (!product) return {};
  return meta(lang, `/range/${slug}`, `${product.line1} ${product.line2}`, product.lead);
}

export default async function RangeDetail({ params }: Props) {
  const { lang, t } = await ctx(params);
  const { slug } = await params;
  const product = rangeProduct(slug, lang);
  if (!product) notFound();
  const copy = rangeCopy(lang);
  const related = localizedRangeProducts(lang).filter((item) => item.group === product.group && item.slug !== slug);
  const tree = product.searchable ? await vehicleTree() : null;
  const catalogue = docUrl("catalogue-passenger") ?? docUrl("catalogue");
  return <>
    <section className="brv-detail-hero"><div className="brv-detail-wrap">
      <nav className="brv-detail-crumbs" aria-label={t("about.breadcrumb.label")}><Link href={`/${lang}/products`}>{copy.back}</Link><span aria-hidden="true">›</span><span>{copy.groups[product.group]}</span><span aria-hidden="true">›</span><span aria-current="page">{product.line1} {product.line2}</span></nav>
      <div className="brv-detail-hero-grid">
        <div><p className="brv-range-eyebrow">{copy.groups[product.group]}</p><h1>{product.line1} <span>{product.line2}</span></h1><p>{product.lead}</p></div>
        <div className="brv-detail-image">{product.image ? <img src={product.image} alt={`${product.line1} ${product.line2}`} /> : <span>{product.line1} {product.line2}</span>}</div>
      </div>
    </div></section>
    <section className="brv-detail-body"><div className="brv-detail-wrap">
      {tree && product.searchable ? <RangeFinder lang={lang} tree={tree} category={product.searchable} /> : <div className="brv-detail-contact"><div><h2>{copy.find}</h2><p>{copy.unavailable}</p></div><Link href={`/${lang}/contact?range=${encodeURIComponent(slug)}`}>{copy.ask} <span aria-hidden="true">→</span></Link></div>}
      <div className="brv-detail-panels">
        <div className="brv-detail-panel"><h2>{copy.facts}</h2>{product.facts ? <dl>{product.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p>{product.lead}</p>}</div>
        <div className="brv-detail-panel"><h2>{copy.catalogue}</h2><p>{copy.catalogueLead}</p>{catalogue ? <a href={catalogue} target="_blank" rel="noopener noreferrer">{copy.catalogueButton} <span aria-hidden="true">→</span></a> : <Link href={`/${lang}#catalogues`}>{copy.catalogueButton} <span aria-hidden="true">→</span></Link>}</div>
      </div>
      {related.length > 0 && <div className="brv-detail-related"><h2>{copy.related} {copy.groups[product.group]}</h2><BraveroRange lang={lang} products={related} compact /></div>}
    </div></section>
  </>;
}
