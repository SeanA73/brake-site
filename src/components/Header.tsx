"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

type Props = { lang: string; brand: string; logo?: string | null; phone: string; labels: Record<string, string>; nav: [string, string][]; products: [string, string][] };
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

export default function Header({ lang, brand, logo, phone, labels, nav, products }: Props) {
  const path = usePathname() || `/${lang}`;
  const [menu, setMenu] = useState(false);
  const [prod, setProd] = useState(false);
  const [more, setMore] = useState(false);
  const [lng, setLng] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prodRef = useClickAway(prod, () => setProd(false));
  const moreRef = useClickAway(more, () => setMore(false));
  const langRef = useClickAway(lng, () => setLng(false));
  useEffect(() => { setMenu(false); setProd(false); setMore(false); setLng(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const rest = path.replace(/^\/(en|ar|fr)/, "");
  const isOn = (seg: string) => path === `/${lang}/${seg}` || path.startsWith(`/${lang}/${seg}/`);

  return (
    <>
      <a className="skip" href="#main">{labels.skip}</a>
      <div className="topbar br-topbar">
        <div className="wrap">
          <div className="tb-left">
            <Link href={`/${lang}/technology`}><Icon name="shield" />{labels.standards}</Link>
            <span aria-hidden="true" className="tb-divider" />
            <Link href={`/${lang}/part-finder`}><Icon name="disc" />{labels.fitment}</Link>
            <span aria-hidden="true" className="tb-divider" />
            <Link href={`/${lang}/contact`}><Icon name="phone" />{labels.contact}</Link>
          </div>
          <div className="tb-right">
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}><Icon name="phone" /><bdi dir="ltr">{phone}</bdi></a>
          </div>
        </div>
      </div>
      <header className={"header br-header" + (scrolled ? " scrolled" : "")}>
        <div className="wrap">
          <Link className="logo" href={`/${lang}`} aria-label={`${brand} home`}><Logo brand={brand} src={logo} /></Link>
          <button className="menu-btn" type="button" aria-expanded={menu} aria-controls="nav" aria-label={labels.menu} onClick={() => setMenu(!menu)}><Icon name={menu ? "x" : "menu"} /></button>
          <nav className={"nav" + (menu ? " open" : "")} id="nav" aria-label={labels.main}>
            <Link href={`/${lang}`} className={"nav-link br-home-link" + (path === `/${lang}` ? " active" : "")} aria-current={path === `/${lang}` ? "page" : undefined}>{labels.home}</Link>
            <div className="dd" ref={prodRef}>
              <button type="button" className={"nav-link" + (isOn("products") ? " active" : "")} aria-expanded={prod} aria-controls="dd-products" onClick={() => setProd(!prod)}>
                {labels.products}<Icon name="down" className="caret" />
              </button>
              <div className="dd-menu" id="dd-products" hidden={!prod}>
                {products.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              </div>
            </div>
            <Link href={`/${lang}/about`} className={"nav-link" + (isOn("about") ? " active" : "")} aria-current={isOn("about") ? "page" : undefined}>{labels.about}</Link>
            <Link href={`/${lang}/contact`} className={"nav-link" + (isOn("contact") ? " active" : "")} aria-current={isOn("contact") ? "page" : undefined}>{labels.contact}</Link>
            <Link href={`/${lang}/partner`} className={"nav-link" + (isOn("partner") ? " active" : "")} aria-current={isOn("partner") ? "page" : undefined}>{labels.partner}</Link>
            <Link href={`/${lang}/terms`} className={"nav-link" + (isOn("terms") ? " active" : "")} aria-current={isOn("terms") ? "page" : undefined}>{labels.terms}</Link>
            <div className="dd" ref={moreRef}>
              <button type="button" className="nav-link" aria-expanded={more} aria-controls="dd-more" onClick={() => setMore(!more)}>{labels.more}<Icon name="down" className="caret" /></button>
              <div className="dd-menu" id="dd-more" hidden={!more}>
                {nav.map(([seg, label]) => <Link key={seg} href={`/${lang}/${seg}`}>{label}</Link>)}
              </div>
            </div>
          </nav>
          <form className="br-header-search" action={`/${lang}/part-finder`} method="get" role="search">
            <input type="search" name="q" placeholder={labels.search} aria-label={labels.search} required />
            <button type="submit" aria-label={labels.searchButton}><Icon name="search" /></button>
          </form>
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
          </div>
        </div>
      </header>
    </>
  );
}
