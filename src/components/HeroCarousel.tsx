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
  slideLabels: [string, string, string];
  pauseLabel: string;
  playLabel: string;
};

const slides = [
  { src: "/images/bravero-hero-mountain-car.webp", mobile: "/images/bravero-hero-mountain-car-mobile.webp", rtl: "/images/bravero-hero-mountain-car-rtl.webp", mobileRtl: "/images/bravero-hero-mountain-car-mobile-rtl.webp", width: 1914, height: 822 },
  { src: "/images/bravero-hero-rain-car.webp", mobile: "/images/bravero-hero-rain-car-mobile.webp", rtl: "/images/bravero-hero-rain-car-rtl.webp", mobileRtl: "/images/bravero-hero-rain-car-mobile-rtl.webp", width: 1914, height: 822 },
  { src: "/images/bravero-hero-desert-car.webp", mobile: "/images/bravero-hero-desert-car-mobile.webp", rtl: "/images/bravero-hero-desert-car-rtl.webp", mobileRtl: "/images/bravero-hero-desert-car-mobile-rtl.webp", width: 1816, height: 866 },
];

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
      if (!document.hidden) setCurrent((index) => (index + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [current, paused, reduceMotion]);

  return (
    <section className="bs-hero br-hero">
      <div className="br-hero-scene" aria-hidden="true">
        {slides.map((slide, index) => (
          <picture key={slide.src} className={"br-hero-slide" + (current === index ? " is-active" : "")}>
            <source media="(max-width: 900px)" srcSet={lang === "ar" ? slide.mobileRtl : slide.mobile} />
            <img src={lang === "ar" ? slide.rtl : slide.src} alt="" width={lang === "ar" ? 1914 : slide.width} height={lang === "ar" ? 822 : slide.height} fetchPriority={index === 0 ? "high" : undefined} />
          </picture>
        ))}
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
