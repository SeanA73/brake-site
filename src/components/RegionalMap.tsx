"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

type Props = { alt: string; pauseLabel: string; playLabel: string };

export default function RegionalMap({ alt, pauseLabel, playLabel }: Props) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return (
    <div className={"regional-map" + (playing ? "" : " is-paused")}>
      <div className="regional-map-stage">
        <img src="/images/bravero-worldmap.jpeg" alt={alt} loading="lazy" />
      </div>
      <button
        type="button"
        className="regional-map-toggle"
        onClick={() => setPlaying((value) => !value)}
        aria-label={playing ? pauseLabel : playLabel}
        aria-pressed={!playing}
      >
        <Icon name={playing ? "pause" : "play"} />
        <span>{playing ? pauseLabel : playLabel}</span>
      </button>
    </div>
  );
}
