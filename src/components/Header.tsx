"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

type Props = { lang: string; brand: string; logo?: string | null; labels: Record<string, string>; nav: [string, string][]; products: [string, string][] };
const LANG_NAMES: Record<string, string> = { en: "English", ar: "العربية", fr: "Français" };

function useClickAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", h); document.addEventListener("keydown", h);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", h); };
  }, [open, close]);
  return ref;
}

export default function Header({ lang, brand, logo, labels, nav, products }: Props) {
  const path = usePathname() || `/${lang}`;
  const [menu, setMenu] = useState(false);
  const [prod, setProd] = useState(false);
  const [lng, setLng] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prodRef = useClickAway(prod, () => setProd(false));
  const langRef = useClickAway(lng, () => setLng(false));
  useEffect(() => { setMenu(false); setProd(false); setLng(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const rest = path.replace(/^\/(en|ar|fr)/, "");
  const isOn = (seg: string) => path === `/${lang}/${seg}` || path.startsWith(`/${lang}/${seg}/`);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={"header" + (scrolled ? " scrolled" : "")}>
        <div className="wrap">
          <Link className="logo" href={`/${lang}`} aria-label={`${brand} home`}><Logo brand={brand} src={logo} /></Link>
          <button className="menu-btn" type="button" aria-expanded={menu} aria-controls="nav" aria-label={labels.menu} onClick={() => setMenu(!menu)}><Icon name={menu ? "x" : "menu"} /></button>
          <nav className={"nav" + (menu ? " open" : "")} id="nav" aria-label="Main">
            <div className="dd" ref={prodRef}>
              <button type="button" className={"nav-link" + (isOn("products") ? " active" : "")} aria-expanded={prod} aria-controls="dd-products" onClick={() => setProd(!prod)}>
                {labels.products}<Icon name="down" className="caret" />
              </button>
              <div className="dd-menu" id="dd-products" hidden={!prod}>
                {products.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              </div>
            </div>
            {nav.map(([seg, label]) => (
              <Link key={seg} href={`/${lang}/${seg}`} className={"nav-link" + (isOn(seg) ? " active" : "")} aria-current={isOn(seg) ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <div className="hdr-right">
            <div className="dd" ref={langRef}>
              <button type="button" className="lang-btn" aria-expanded={lng} aria-controls="dd-lang" aria-label={labels.lang} onClick={() => setLng(!lng)}>
                {lang.toUpperCase()}<Icon name="down" className="caret" />
              </button>
              <div className="dd-menu dd-end" id="dd-lang" hidden={!lng}>
                {["en", "ar", "fr"].map((l) => (
                  <Link key={l} href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}>{LANG_NAMES[l]}</Link>
                ))}
              </div>
            </div>
            <Link className="btn btn-red btn-quote" href={`/${lang}/quote`}>{labels.quote}<Icon name="chevron" className="flip" /></Link>
          </div>
        </div>
      </header>
    </>
  );
}
