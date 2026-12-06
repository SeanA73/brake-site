"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

export default function QualityBackgroundVideo({ pauseLabel, playLabel }: { pauseLabel: string; playLabel: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => {
      if (inView && !reducedMotion.matches && !userPaused.current) {
        video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        video.pause();
        setPlaying(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold: 0.2 });
    observer.observe(video);
    reducedMotion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
      video.pause();
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      video.pause();
      setPlaying(false);
    }
  };

  return <div className="br-quality-video-player">
    <video ref={videoRef} className="br-quality-video-media" src="/media/bravero-quality-yellow.mp4" poster="/media/bravero-quality-yellow-poster.jpg" width="1024" height="576" muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
    <button className="br-quality-video-toggle" type="button" onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
      <Icon name={playing ? "pause" : "play"} />
    </button>
  </div>;
}
