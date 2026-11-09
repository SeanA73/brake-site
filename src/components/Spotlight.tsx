"use client";
import { useEffect, useState } from "react";

/* Hero "product spotlight": the yellow caliper on white, gently floating. Pausable. */
export default function Spotlight({ brand, label, pauseLabel, playLabel, alt }: { brand: string; label: string; pauseLabel: string; playLabel: string; alt: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(false); }, []);
  return (
    <figure className="spotlight">
      <div className="spot-top"><span>{brand}</span><i aria-hidden="true" /></div>
      <div className="spot-img">
        <picture>
          <source srcSet="/images/hero-caliper.webp" type="image/webp" />
          <img src="/images/hero-caliper.jpg" alt={alt} width={1200} height={1093} className={on ? "floating" : ""} fetchPriority="high" />
        </picture>
      </div>
      <figcaption className="spot-bottom"><span>{label}</span><button type="button" onClick={() => setOn(!on)}>{on ? pauseLabel : playLabel}</button></figcaption>
    </figure>
  );
}
