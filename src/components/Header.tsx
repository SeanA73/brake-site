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
    document.addEventListener("pointerdown", h); document.addEventListener("keydown", h);
    return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", h); };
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
    if (!menu) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [menu]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const rest = path.replace(/^\/(en|ar|fr)/, "");
  const isOn = (seg: string) => path === `/${lang}/${seg}` || path.startsWith(`/${lang}/${seg}/`);
  const exploreOn = nav.some(([seg]) => isOn(seg));
  const dropdownKeys = (event: React.KeyboardEvent<HTMLDivElement>, close: () => void) => {
    if (event.key === "Escape") {
      close();
      event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();
    }
  };

  return (
    <>
      <a className="skip" href="#main">{labels.skip}</a>
      <div className="topbar br-topbar">
        <div className="wrap">
          <div className="tb-left">
            <Link href={`/${lang}/technology`}><Icon name="shield" />{labels.standards}</Link>
            <span aria-hidden="true" className="tb-divider" />
            <Link href={`/${lang}/part-finder`}><Icon name="disc" />{labels.fitment}</Link>
          </div>
          <div className="tb-right">
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}><Icon name="phone" /><bdi dir="ltr">{phone}</bdi></a>
          </div>
        </div>
      </div>
      <header className={"header br-header" + (scrolled ? " scrolled" : "")}>
        <div className="wrap">
          <Link className="logo" href={`/${lang}`} aria-label={`${brand} home`}><Logo brand={brand} src={logo} /></Link>
          <button className="menu-btn" type="button" aria-expanded={menu} aria-controls="nav" aria-label={labels.menu} onClick={() => setMenu(!menu)}><Icon name={menu ? "x" : "menu"} /><span>{labels.menu}</span></button>
          <div className="br-nav-shell">
          <nav className={"nav" + (menu ? " open" : "")} id="nav" aria-label={labels.main}>
            <Link href={`/${lang}`} className={"nav-link br-home-link" + (path === `/${lang}` ? " active" : "")} aria-current={path === `/${lang}` ? "page" : undefined}>{labels.home}</Link>
            <div className="dd" ref={prodRef} onKeyDown={(event) => dropdownKeys(event, () => setProd(false))}>
              <button type="button" className={"nav-link" + (isOn("products") ? " active" : "")} aria-expanded={prod} aria-controls="dd-products" onClick={() => setProd(!prod)}>
                {labels.products}<Icon name="down" className="caret" />
              </button>
              <div className="dd-menu" id="dd-products" hidden={!prod}>
                {products.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              </div>
            </div>
            <Link href={`/${lang}/part-finder`} className={"nav-link" + (isOn("part-finder") ? " active" : "")} aria-current={isOn("part-finder") ? "page" : undefined}>{labels.finder}</Link>
            <Link href={`/${lang}/technology`} className={"nav-link" + (isOn("technology") ? " active" : "")} aria-current={isOn("technology") ? "page" : undefined}>{labels.quality}</Link>
            <Link href={`/${lang}/about`} className={"nav-link" + (isOn("about") ? " active" : "")} aria-current={isOn("about") ? "page" : undefined}>{labels.about}</Link>
            <Link href={`/${lang}/contact`} className={"nav-link" + (isOn("contact") ? " active" : "")} aria-current={isOn("contact") ? "page" : undefined}>{labels.contact}</Link>
            <div className="dd" ref={moreRef} onKeyDown={(event) => dropdownKeys(event, () => setMore(false))}>
              <button type="button" className={"nav-link" + (exploreOn ? " active" : "")} aria-expanded={more} aria-controls="dd-more" onClick={() => setMore(!more)}>{labels.more}<Icon name="down" className="caret" /></button>
              <div className="dd-menu" id="dd-more" hidden={!more}>
                {nav.map(([seg, label]) => <Link key={seg} href={`/${lang}/${seg}`}>{label}</Link>)}
              </div>
            </div>
          </nav>
          <form className="br-header-search" action={`/${lang}/part-finder`} method="get" role="search">
            <input type="text" name="q" placeholder={labels.search} aria-label={labels.search} enterKeyHint="search" required />
            <button type="submit" aria-label={labels.searchButton}><Icon name="search" /></button>
          </form>
          <div className="hdr-right">
            <div className="dd" ref={langRef} onKeyDown={(event) => dropdownKeys(event, () => setLng(false))}>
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
        </div>
      </header>
    </>
  );
}
