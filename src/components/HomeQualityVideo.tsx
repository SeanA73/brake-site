import { Icon } from "@/components/Icon";
import QualityBackgroundVideo from "@/components/QualityBackgroundVideo";
import type { T } from "@/lib/i18n";

export default function HomeQualityVideo({ t }: { t: T }) {
  return <section className="br-quality-video" aria-labelledby="home-quality-heading">
    <div className="wrap br-quality-video-header"><div className="br-quality-video-intro">
        <p className="br-quality-video-eyebrow">{t("q.eyebrow")}</p>
        <h2 id="home-quality-heading">{t("q.title")}</h2>
        <p>{t("q.lead")}</p>
    </div></div>
    <div className="br-quality-video-stage">
      <QualityBackgroundVideo pauseLabel={t("motion.pause")} playLabel={t("motion.play")} />
      <div className="wrap br-quality-video-content"><ul className="br-quality-video-list">
        {["q.1", "q.2", "q.3", "q.4"].map((key) => <li key={key}>
          <Icon name="check" /><span>{t(key)}</span>
        </li>)}
      </ul></div>
    </div>
  </section>;
}
