"use client";

import { useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";

type Proof = "fit" | "checked" | "noise" | "copper";
type Feature = { category: string; first: string; second: string; short: string; lead: string; specs: [string, string][]; figure: string; unit: string; caption: string; action: string; href: string; proof: Proof };

const copy: Record<Lang, { eyebrow: string; heading: string; accent: string; lead: string; features: Feature[] }> = {
  en: {
    eyebrow: "Why Bravero", heading: "Engineered to stop.", accent: "Measured to prove it.",
    lead: "Every Bravero disc is measured before it leaves the factory, with thickness variation held within 0.015 mm. Our pads carry a multi-layer anti-noise package and a copper-free friction material rated Level N. Every claim below comes with the numbers to prove it.",
    features: [
      { category: "Precision", first: "PERFECT", second: "FIT.", short: "Machined to thousandths of a millimetre.", lead: "Every dimension held to tight tolerances, for a smooth, steady stop.", specs: [["Run-out", "max 0.05 mm"], ["Flatness", "max 0.05 mm"], ["Parallelism", "max 0.1 mm"], ["Centre bore", "H9 tolerance"]], figure: "0.015", unit: "mm", caption: "maximum disc thickness variation (DTV)", action: "Find your part", href: "/range/brake-discs", proof: "fit" },
      { category: "Quality control", first: "100%", second: "CHECKED.", short: "Every disc is measured before it ships.", lead: "An automatic station measures every disc before it leaves the factory.", specs: [["Inspection", "Automatic, end of line"], ["Checked", "All geometric features"], ["Balancing", "max 100 g·cm"]], figure: "100", unit: "%", caption: "of discs measured. Not a sample.", action: "View our quality", href: "/technology", proof: "checked" },
      { category: "Acoustics", first: "NO", second: "NOISE.", short: "A multi-layer anti-noise package.", lead: "Four features work together to damp vibration before it becomes noise.", specs: [["Edges", "Chamfered"], ["Slots", "Cut into the friction material"], ["Underlayer", "Between friction and plate"], ["Shim", "Multi-layer"]], figure: "4", unit: "features", caption: "chamfers, slots, underlayer and a multi-layer shim", action: "Explore the technology", href: "/technology", proof: "noise" },
      { category: "Environment", first: "COPPER", second: "FREE.", short: "Clean braking, built for the future.", lead: "Our friction material is copper free, rated Level N.", specs: [["Friction", "Low-metallic formulation"], ["Copper", "Under 0.5% (Level N)"], ["Backing plate", "Powder coated"]], figure: "<0.5", unit: "%", caption: "copper by weight: Level N, the strictest level", action: "See the range", href: "/range/brake-pads", proof: "copper" },
    ],
  },
  fr: {
    eyebrow: "Pourquoi Bravero", heading: "Conçu pour freiner.", accent: "Mesuré pour le prouver.",
    lead: "Chaque disque Bravero est mesuré avant de quitter l’usine, avec une variation d’épaisseur limitée à 0,015 mm. Nos plaquettes associent plusieurs dispositifs antibruit à un matériau de friction sans cuivre de niveau N.",
    features: [
      { category: "Précision", first: "AJUSTEMENT", second: "PARFAIT.", short: "Usiné au millième de millimètre.", lead: "Des tolérances serrées pour un freinage régulier.", specs: [["Voile", "max 0,05 mm"], ["Planéité", "max 0,05 mm"], ["Parallélisme", "max 0,1 mm"], ["Alésage central", "Tolérance H9"]], figure: "0,015", unit: "mm", caption: "variation maximale d’épaisseur du disque", action: "Trouver une pièce", href: "/range/brake-discs", proof: "fit" },
      { category: "Contrôle qualité", first: "100 %", second: "CONTRÔLÉS.", short: "Chaque disque est mesuré avant l’expédition.", lead: "Une station automatique contrôle chaque disque avant sa sortie d’usine.", specs: [["Inspection", "Automatique, en fin de ligne"], ["Contrôle", "Toutes les caractéristiques géométriques"], ["Équilibrage", "max 100 g·cm"]], figure: "100", unit: "%", caption: "des disques mesurés, pas seulement un échantillon", action: "Voir la qualité", href: "/technology", proof: "checked" },
      { category: "Acoustique", first: "SANS", second: "BRUIT.", short: "Un ensemble antibruit multicouche.", lead: "Quatre éléments limitent les vibrations et le bruit.", specs: [["Bords", "Chanfreinés"], ["Rainures", "Dans le matériau de friction"], ["Sous-couche", "Entre la friction et la plaque"], ["Plaque antibruit", "Multicouche"]], figure: "4", unit: "éléments", caption: "chanfreins, rainures, sous-couche et plaque multicouche", action: "Voir la technologie", href: "/technology", proof: "noise" },
      { category: "Environnement", first: "SANS", second: "CUIVRE.", short: "Un freinage pensé pour l’avenir.", lead: "Notre matériau de friction sans cuivre est classé niveau N.", specs: [["Friction", "Formule à faible teneur en métal"], ["Cuivre", "Moins de 0,5 % (niveau N)"], ["Plaque support", "Thermolaquée"]], figure: "<0,5", unit: "%", caption: "de cuivre en poids : niveau N", action: "Voir la gamme", href: "/range/brake-pads", proof: "copper" },
    ],
  },
  ar: {
    eyebrow: "لماذا برافيرو", heading: "صُممت للتوقف.", accent: "وقيست لإثبات ذلك.",
    lead: "يُقاس كل قرص من برافيرو قبل مغادرة المصنع، مع ضبط تفاوت السماكة ضمن 0.015 مم. وتجمع بطاناتنا بين نظام متعدد الطبقات لتقليل الضجيج ومادة احتكاك خالية من النحاس بتصنيف المستوى N.",
    features: [
      { category: "الدقة", first: "ملاءمة", second: "مثالية", short: "تصنيع دقيق حتى أجزاء الألف من المليمتر.", lead: "أبعاد مضبوطة بتفاوتات دقيقة لتوقف سلس وثابت.", specs: [["انحراف الدوران", "حد أقصى 0.05 مم"], ["الاستواء", "حد أقصى 0.05 مم"], ["التوازي", "حد أقصى 0.1 مم"], ["الفتحة المركزية", "تفاوت H9"]], figure: "0.015", unit: "مم", caption: "الحد الأقصى لتفاوت سماكة القرص", action: "ابحث عن قطعتك", href: "/range/brake-discs", proof: "fit" },
      { category: "مراقبة الجودة", first: "فحص", second: "100%", short: "يُقاس كل قرص قبل الشحن.", lead: "تقيس محطة آلية كل قرص قبل مغادرة المصنع.", specs: [["الفحص", "آلي عند نهاية خط الإنتاج"], ["القياس", "جميع الخصائص الهندسية"], ["التوازن", "حد أقصى 100 غ·سم"]], figure: "100", unit: "%", caption: "من الأقراص تُقاس، وليس مجرد عينة", action: "استكشف الجودة", href: "/technology", proof: "checked" },
      { category: "الصوت", first: "ضجيج", second: "أقل", short: "نظام متعدد الطبقات لتقليل الضجيج.", lead: "تعمل أربعة عناصر معًا لتخفيف الاهتزاز والضجيج.", specs: [["الحواف", "مشطوفة"], ["الشقوق", "في مادة الاحتكاك"], ["الطبقة السفلية", "بين مادة الاحتكاك واللوح"], ["الرقاقة", "متعددة الطبقات"]], figure: "4", unit: "عناصر", caption: "حواف وشقوق وطبقة سفلية ورقاقة متعددة الطبقات", action: "استكشف التقنية", href: "/technology", proof: "noise" },
      { category: "البيئة", first: "دون", second: "نحاس", short: "فرملة تراعي المستقبل.", lead: "مادة الاحتكاك لدينا خالية من النحاس وبتصنيف المستوى N.", specs: [["الاحتكاك", "تركيبة منخفضة المعادن"], ["النحاس", "أقل من 0.5% (المستوى N)"], ["اللوح الخلفي", "مطلي بالمسحوق"]], figure: "<0.5", unit: "%", caption: "نحاس بالوزن، المستوى N", action: "تصفح المجموعة", href: "/range/brake-pads", proof: "copper" },
    ],
  },
};

function ProofVisual({ kind }: { kind: Proof }) {
  if (kind === "fit") return <div className="brv-why-visual brv-why-visual-fit" aria-label="Digital caliper measures disc thickness variation at 0.015 millimetres"><svg viewBox="0 0 230 120" role="img" aria-hidden="true"><rect className="brv-cal-disc" x="44" y="58" width="16" height="56" rx="3"/><rect className="brv-cal-beam" x="10" y="26" width="214" height="14" rx="3"/><path className="brv-cal-jaw" d="M30 26 H44 V112 H36 L30 104 Z"/><g className="brv-cal-slider"><path className="brv-cal-jaw" d="M60 26 H74 V104 L68 112 H60 Z"/><rect className="brv-cal-body" x="60" y="6" width="118" height="52" rx="8"/><rect className="brv-cal-screen" x="70" y="14" width="80" height="32" rx="4"/><text className="brv-cal-digits" x="74" y="37">0.015</text><text className="brv-cal-unit" x="133" y="37">mm</text><circle className="brv-cal-ok" cx="166" cy="30" r="7"/></g></svg></div>;
  if (kind === "checked") return <div className="brv-why-visual brv-why-checks" aria-hidden="true"><span className="brv-why-scan"/>{Array.from({ length: 10 }, (_, i) => <span className="brv-why-check" style={{ transitionDelay: `${0.6 + i * 0.12}s` }} key={i}>✓</span>)}</div>;
  if (kind === "noise") return <div className="brv-why-visual brv-why-wave" aria-hidden="true"><svg viewBox="0 0 400 50" preserveAspectRatio="none"><path d="M0 25 Q20 2 40 25 T80 25 T120 25 T160 25 T200 25 T240 25 T280 25 T320 25 T360 25 T400 25" /><path d="M0 25 Q20 19 40 25 T80 25 T120 25 T160 25 T200 25 T240 25 T280 25 T320 25 T360 25 T400 25" /></svg></div>;
  return <div className="brv-why-visual brv-why-meter" aria-hidden="true"><span /><i /><b>Level N · 0.5%</b></div>;
}

export default function WhyBravero({ lang }: { lang: Lang }) {
  const data = copy[lang];
  const [open, setOpen] = useState<number | null>(null);
  return <section className="brv-why" aria-labelledby="brv-why-heading"><div className="brv-why-inner">
    <div className="brv-why-intro"><p className="brv-why-eyebrow">{data.eyebrow}</p><h2 id="brv-why-heading">{data.heading} <span>{data.accent}</span></h2><p>{data.lead}</p></div>
    <div className="brv-why-grid">{data.features.map((feature, index) => {
      const expanded = open === index;
      return <article className={`brv-why-card${expanded ? " is-open" : ""}`} key={feature.proof} onMouseEnter={() => setOpen(index)} onMouseLeave={() => setOpen((current) => current === index ? null : current)} onKeyDown={(event) => { if (event.key === "Escape") setOpen(null); }}>
        <div className="brv-why-detail" id={`brv-why-detail-${index}`} inert={!expanded} aria-hidden={!expanded}>
          <div className="brv-why-detail-inner"><button className="brv-why-close" type="button" onClick={() => setOpen(null)} aria-label={`Close ${feature.first} ${feature.second} details`}>×</button><div className="brv-why-detail-base"><p className="brv-why-category">{feature.category}</p><h3>{feature.first} <span>{feature.second}</span></h3><p>{feature.lead}</p></div>
            <div className="brv-why-more"><div className="brv-why-more-inner"><dl>{feature.specs.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
            <div className="brv-why-proof"><strong>{feature.figure}<small>{feature.unit}</small></strong><span>{feature.caption}</span></div>
            <ProofVisual kind={feature.proof} />
            <Link href={`/${lang}${feature.href}`}>{feature.action} <span aria-hidden="true">→</span></Link></div></div>
          </div>
        </div>
        <button className="brv-why-cover" type="button" aria-expanded={expanded} aria-controls={`brv-why-detail-${index}`} tabIndex={expanded ? -1 : 0} onClick={() => setOpen(expanded ? null : index)}>
          <span className="brv-why-cover-icon" aria-hidden="true"><span className="brv-why-disc-roll"><img className="brv-why-disc-spin" src="/images/bravero-range/why-disc.webp" alt="" /></span><img className="brv-why-caliper" src="/images/bravero-range/why-caliper.webp" alt="" /></span>
          <span className="brv-why-cover-copy"><strong>{feature.first} <em>{feature.second}</em></strong><span>{feature.short}</span></span>
        </button>
      </article>;
    })}</div>
  </div></section>;
}
