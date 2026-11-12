import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "../globals.css";
import "../theme.css";
import Header from "@/components/Header";
import CookieConsent, { CookieSettingsButton } from "@/components/CookieConsent";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { CONFIG as ENV, accentVars, getConfig } from "@/lib/config";
import { LANGS } from "@/lib/i18n";
import { ctx } from "@/lib/page";
import { docUrl } from "@/lib/files";

export const dynamic = "force-dynamic";
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }
export const viewport: Viewport = { themeColor: "#0B0B0C", width: "device-width", initialScale: 1 };
export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(ENV.siteUrl),
    verification: ENV.siteVerification ? { google: ENV.siteVerification } : undefined,
    icons: { icon: "/icon.svg" },
    openGraph: { images: ["/images/og-image.jpg"] },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang, t } = await ctx(params);
  const CONFIG = await getConfig();
  const L =(p: string) => `/${lang}${p}`;
  const org = { "@context": "https://schema.org", "@type": "Organization", name: CONFIG.brand, url: CONFIG.siteUrl, email: CONFIG.email, telephone: CONFIG.phone };
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800;1,900&family=Cairo:wght@400;600;700;800;900&display=swap" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body className="site" style={accentVars(CONFIG.accent) as React.CSSProperties}>
        <Header lang={lang} brand={CONFIG.brand} logo={CONFIG.logo} phone={CONFIG.phone} email={CONFIG.supportEmail}
          labels={{ menu: t("nav.menu"), main: t("nav.main"), skip: t("nav.skip"), quote: t("nav.quote"), lang: t("nav.lang"), products: t("nav.products"), standards: t("topbar.standards"), support: t("topbar.support"), fitment: t("topbar.fitment"), home: t("nav.home"), about: t("nav.about"), contact: t("nav.contact"), more: t("nav.more"), search: t("nav.search"), searchButton: t("nav.search.button") }}
          products={[[L("/products?cat=pads"), t("nav.pads")], [L("/products?cat=discs"), t("nav.discs")], [L("/products?cat=pads&seg=suv"), t("nav.heavy")], [L("/products?cat=pads&line=Sport"), t("nav.sport")]]}
          nav={[["part-finder", t("nav.finder")], ["technology", t("nav.tech")], ["where-to-buy", t("nav.where")], ["distributors", t("nav.dist")], ["authenticity", t("nav.auth")]]} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="footer">
          <div className="wrap">
            <div className="fcols br-footer-cols">
              <div>
                <Link className="logo" href={L("")} aria-label={`${CONFIG.brand} home`}><Logo brand={CONFIG.brand} src={CONFIG.logo} /></Link>
                <p className="f-tag">{t("ft.desc")}</p>
                <p className="f-markets">{t("markets")}</p>
                <div className="social">
                  <a href={CONFIG.social.facebook} aria-label="Facebook"><Icon name="facebook" /></a>
                  <a href={CONFIG.social.instagram} aria-label="Instagram"><Icon name="instagram" /></a>
                  <a href={CONFIG.social.linkedin} aria-label="LinkedIn"><Icon name="linkedin" /></a>
                </div>
              </div>
              <div><h2 className="f-h">{t("ft.quick")}</h2><ul>
                <li><Link href={L("/about")}>{t("ft.about")}</Link></li>
                <li><Link href={L("/technology")}>{t("ft.techq")}</Link></li>
                <li><Link href={L("/where-to-buy")}>{t("nav.where")}</Link></li>
                <li><Link href={L("/distributors")}>{t("ft.become")}</Link></li>
                <li><Link href={L("/news")}>{t("ft.news")}</Link></li>
                <li><Link href={L("/authenticity")}>{t("ft.check")}</Link></li>
              </ul></div>
              <div><h2 className="f-h">{t("ft.ourproducts")}</h2><ul>
                <li><Link href={L("/products?cat=pads")}>{t("nav.pads")}</Link></li>
                <li><Link href={L("/products?cat=discs")}>{t("nav.discs")}</Link></li>
                <li><Link href={L("/products?cat=pads&seg=suv")}>{t("nav.heavy")}</Link></li>
                <li><Link href={L("/products?cat=pads&line=Sport")}>{t("nav.sport")}</Link></li>
                <li><Link href={L("/part-finder")}>{t("nav.finder")}</Link></li>
                {docUrl("catalogue") && <li><a href={docUrl("catalogue")!} target="_blank" rel="noopener"><Icon name="download" />{t("ft.catalogue")}</a></li>}
              </ul></div>
              <div><h2 className="f-h">{t("ft.contact")}</h2><ul className="contact">
                <li><Icon name="pin" />{CONFIG.address}, {CONFIG.city}</li>
                <li><Icon name="phone" /><a href={`tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`}><bdi dir="ltr">{CONFIG.phone}</bdi></a></li>
                <li><Icon name="mail" /><a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a></li>
                <li><Link className="f-quote" href={L("/quote")}>{t("nav.quote")} <Icon name="arrow" className="flip" /></Link></li>
              </ul></div>
              <div className="br-footer-help"><h2 className="f-h">{t("ft.help.title")}</h2>
                <p>{t("ft.help.text")}</p>
                <Link className="br-footer-help-main" href={L("/part-finder")}>{t("ft.help.find")}<Icon name="search" /></Link>
                <Link className="br-footer-help-secondary" href={L("/quote")}>{t("ft.help.quote")}<Icon name="arrow" className="flip" /></Link>
              </div>
            </div>
            <div className="fbottom">
              <span>&copy; {new Date().getFullYear()} {CONFIG.brand}. {t("ft.rights")}</span>
              <nav aria-label="Legal"><Link href={L("/terms")}>{t("ft.terms")}</Link> <Link href={L("/privacy")}>{t("ft.privacy")}</Link> <CookieSettingsButton label={t("ft.cookies")} /></nav>
            </div>
          </div>
        </footer>
        <CookieConsent gaId={CONFIG.gaId} privacyHref={L("/privacy")} labels={{ text: t("ck.text"), accept: t("ck.accept"), decline: t("ck.decline"), privacy: t("ft.privacy") }} />
      </body>
    </html>
  );
}
