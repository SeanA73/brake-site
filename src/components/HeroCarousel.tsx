"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icon";

type Props = {
  lang: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  lead: string;
  findLabel: string;
  productsLabel: string;
  findHref: string;
  productsHref: string;
  slidesLabel: string;
  slideLabels: [string, string];
  pauseLabel: string;
  playLabel: string;
};

export default function HeroCarousel({
  lang, eyebrow, titleA, titleB, lead, findLabel, productsLabel,
  findHref, productsHref, slidesLabel, slideLabels, pauseLabel, playLabel,
}: Props) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setCurrent((index) => (index + 1) % 2);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [current, paused, reduceMotion]);

  return (
    <section className="bs-hero br-hero">
      <div className="br-hero-scene" aria-hidden="true">
        <picture className={"br-hero-slide" + (current === 0 ? " is-active" : "")}>
          <source media="(max-width: 900px)" srcSet="/images/bravero-road-brake-mobile.webp" />
          <img
            src={lang === "ar" ? "/images/bravero-road-brake-rtl.webp" : "/images/bravero-road-brake-desktop.webp"}
            alt="" width={2060} height={763} fetchPriority="high"
          />
        </picture>
        <picture className={"br-hero-slide br-hero-slide-road" + (current === 1 ? " is-active" : "")}>
          <img src="/images/bravero-road-hero.png" alt="" width={2060} height={763} />
        </picture>
      </div>
      <div className="wrap">
        <div className="bs-hero-copy">
          <p className="eyebrow-line">{eyebrow}</p>
          <h1 className="display"><span>{titleA}</span>{titleB && <span className="y hero-accent">{titleB}</span>}</h1>
          <p className="lead">{lead}</p>
          <div className="ctas">
            <Link className="btn btn-red" href={findHref}>{findLabel}<Icon name="chevron" className="flip" /></Link>
            <Link className="btn btn-outline" href={productsHref}>{productsLabel}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
        <div className="br-hero-controls" role="group" aria-label={slidesLabel}>
          {slideLabels.map((label, index) => (
            <button
              key={label}
              className={"br-hero-dot" + (current === index ? " is-active" : "")}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={label}
              aria-pressed={current === index}
            ><span /></button>
          ))}
          <button
            className="br-hero-pause"
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? playLabel : pauseLabel}
            aria-pressed={paused}
          ><Icon name={paused ? "play" : "pause"} /></button>
        </div>
      </div>
    </section>
  );
}
