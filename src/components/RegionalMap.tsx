"use client";

import { useState, type CSSProperties } from "react";
import { Icon } from "./Icon";

type Props = { markets: string; pauseLabel: string; playLabel: string };

// Positions on the static 19°E–66°E, 13°N–39°N Natural Earth basemap.
// They indicate markets, not offices or distributor addresses.
const locations = [
  { name: 0, x: 35.53, y: 19.62 }, // Lebanon
  { name: 1, x: 75.32, y: 57.31 }, // UAE
  { name: 2, x: 54.26, y: 54.62 }, // Saudi Arabia
  { name: 3, x: 53.83, y: 23.08 }, // Iraq
  { name: 4, x: 36.17, y: 29.62 }, // Jordan
  { name: 5, x: 24.68, y: 46.92 }, // Egypt
] as const;

export default function RegionalMap({ markets, pauseLabel, playLabel }: Props) {
  const [playing, setPlaying] = useState(true);
  const names = markets.split(/\s*·\s*/);

  return (
    <div className={"regional-map" + (playing ? "" : " is-paused")}>
      <div className="regional-map-stage" role="img" aria-label={markets}>
        <img src="/images/mena-regional-map.svg" alt="" loading="lazy" />
        {locations.map((location, index) => (
          <span
            key={location.name}
            className="region-pin"
            style={{ left: `${location.x}%`, top: `${location.y}%`, "--pin-delay": `${index * 0.5}s` } as CSSProperties}
            aria-hidden="true"
          >
            <span className="region-pin-core" />
            <span className="region-pin-label" dir="auto">{names[location.name]}</span>
          </span>
        ))}
      </div>
      <ul className="region-map-legend" aria-hidden="true">
        {locations.map((location) => <li key={location.name}><span />{names[location.name]}</li>)}
      </ul>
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
