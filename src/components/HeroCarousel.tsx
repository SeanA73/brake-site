"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icon";

type Props = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  lead: string;
  tagline: string;
  findLabel: string;
  productsLabel: string;
  findHref: string;
  productsHref: string;
};

const slides = [
  { src: "/images/bravero-slide-1-v2.jpeg", width: 1774, height: 887 },
  { src: "/images/bravero-slide-2.jpeg", width: 2048, height: 1050 },
  { src: "/images/bravero-slide-3.jpeg", width: 1672, height: 941 },
];

export default function HeroCarousel({
  eyebrow, titleA, titleB, lead, tagline, findLabel, productsLabel,
  findHref, productsHref,
}: Props) {
  const [current, setCurrent] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setCurrent((index) => (index + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <section className="bs-hero br-hero">
      <div className="br-hero-scene" aria-hidden="true">
        {slides.map((slide, index) => (
          <div key={slide.src} className={"br-hero-slide" + (current === index ? " is-active" : "")}>
            <img src={slide.src} alt="" width={slide.width} height={slide.height} fetchPriority={index === 0 ? "high" : undefined} />
          </div>
        ))}
      </div>
      <div className="wrap">
        <div className="bs-hero-copy">
          <p className="eyebrow-line">{eyebrow}</p>
          <h1 className="display"><span>{titleA}</span>{titleB && <span className="y hero-accent">{titleB}</span>}</h1>
          <p className="lead">{lead}</p>
          <p className="br-hero-tagline">{tagline}</p>
          <div className="ctas">
            <Link className="btn btn-red" href={findHref}>{findLabel}<Icon name="chevron" className="flip" /></Link>
            <Link className="btn btn-outline" href={productsHref}>{productsLabel}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
