"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

/* Looping background video (the yellow-network globe). Stays paused for visitors who prefer reduced motion,
   loads a smaller file on phones, and always offers a pause button. */
export default function GlobeVideo({ pauseLabel, playLabel, className = "" }: { pauseLabel: string; playLabel: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.src = window.matchMedia("(max-width: 760px)").matches ? "/media/globe-960.mp4" : "/media/globe-1600.mp4";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, []);
  const toggle = () => {
    const v = ref.current; if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {}); else { v.pause(); setPlaying(false); }
  };
  return (
    <div className={"globe-bg " + className}>
      <video ref={ref} muted loop playsInline preload="metadata" poster="/media/globe-poster.jpg" aria-hidden="true" tabIndex={-1} />
      <button type="button" className="motion-btn" onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
        <Icon name={playing ? "pause" : "play"} /><span>{playing ? pauseLabel : playLabel}</span>
      </button>
    </div>
  );
}
