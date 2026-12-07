import Image from "next/image";
import Link from "next/link";
import { ctx, meta, type LangParams } from "@/lib/page";
import styles from "./about.module.css";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/about", t("about.title"), t("about.hero.sub"));
}

export default async function About({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return <>
    <section className={styles.hero} aria-labelledby="about-heading"><div className={`wrap ${styles.heroGrid}`}>
      <div className={styles.heroCopy}>
        <nav className={styles.breadcrumb} aria-label={t("about.breadcrumb.label")}><Link href={`/${lang}`}>{t("nav.home")}</Link><span aria-hidden="true">/</span><span aria-current="page">{t("about.title")}</span></nav>
        <h1 id="about-heading">{t("about.hero.first")}<br /><span>{t("about.hero.second")}</span></h1>
        <p>{t("about.hero.sub")}</p>
        <span className={styles.heroRule} aria-hidden="true" />
      </div>
      <div className={styles.heroVisual}><Image src="/images/bravero-shoes-cutout.png" width={1536} height={1024} priority sizes="(max-width: 760px) 100vw, 52vw" alt={t("about.hero.alt")} /></div>
    </div></section>
    <section className={styles.story} aria-labelledby="story-heading"><div className="wrap">
      <div className={styles.storyTop}>
        <div className={styles.storyHeading}><p className={styles.eyebrow}>{t("about.story.eyebrow")}</p><h2 id="story-heading">{t("about.story.heading")}</h2></div>
        <p className={styles.storyLead}>{t("about.story.p1")} <strong>{t("about.story.p1.strong")}</strong></p>
      </div>
      <div className={styles.storyBody}>
        <p>{t("about.story.p2")} <strong>{t("about.story.p2.strong")}</strong></p>
        <p>{t("about.story.p3")}</p>
      </div>
    </div></section>
    <section className={styles.manifesto}><div className={`wrap ${styles.manifestoInner}`}>
      <p className={styles.manifestoText}>{t("about.closing.first")}<br /><span>{t("about.closing.second")}</span></p>
      <p className={styles.signoff}><strong>Bravero</strong><span>{t("about.signoff.new")}</span></p>
    </div></section>
    <section className={styles.cta} aria-labelledby="about-cta-heading"><div className={`wrap ${styles.ctaInner}`}>
      <div><h2 id="about-cta-heading">{t("about.cta.heading")}</h2><p>{t("about.cta.text")}</p></div>
      <Link href={`/${lang}/products`} className={styles.ctaLink}>{t("about.cta.link")} <span aria-hidden="true">→</span></Link>
    </div></section>
  </>;
}
