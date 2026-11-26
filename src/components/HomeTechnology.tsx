import { Icon } from "@/components/Icon";
import type { T } from "@/lib/i18n";

export default function HomeTechnology({ t }: { t: T }) {
  const cards = [
    { icon: "pad", title: t("home.tech.friction.title"), text: t("home.tech.friction.text") },
    { icon: "shield", title: t("home.tech.ece.title"), text: t("home.tech.ece.text") },
    { icon: "disc", title: t("home.tech.discs.title"), text: t("home.tech.discs.text") },
    { icon: "quiet", title: t("home.tech.quiet.title"), text: t("home.tech.quiet.text") },
  ];

  return <section className="br-home-tech" aria-labelledby="home-tech-heading"><div className="wrap">
    <div className="br-home-tech-intro">
      <p className="br-home-tech-eyebrow">{t("home.tech.eyebrow")}</p>
      <h2 id="home-tech-heading" className="br-home-tech-heading">{t("home.tech.title")}</h2>
      <p className="br-home-tech-lead">{t("home.tech.lead")}</p>
    </div>
    <ul className="br-home-tech-grid">
      {cards.map((card) => <li className="br-home-tech-card" key={card.icon}>
        <div className="br-home-tech-card-content">
          <span className="br-home-tech-icon"><Icon name={card.icon} /></span>
          <h3>{card.title}</h3>
          <p>{card.text}</p>
        </div>
      </li>)}
    </ul>
    <ul className="br-home-tech-facts">
      <li><strong>IT</strong><span>{t("home.tech.fact.italy")}</span></li>
      <li><strong>{t("home.tech.fact.matched.value")}</strong><span>{t("home.tech.fact.matched.label")}</span></li>
      <li><strong>ECE R90</strong><span>{t("home.tech.fact.ece")}</span></li>
    </ul>
  </div></section>;
}
