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
        <svg className="br-home-tech-frame" viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true">
          <path className="br-home-tech-accent" d="M14 172 Q7 209 43 209 H127 Q154 209 170 226 L182 239 Q191 247 211 247" />
          <path className="br-home-tech-outline" d="M103 8 H563 Q593 8 586 43 L544 205 Q535 241 496 241 H207 Q190 241 178 227 L165 212 Q152 198 128 198 H44 Q10 198 17 165 L56 49 Q67 8 103 8 Z" />
        </svg>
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
