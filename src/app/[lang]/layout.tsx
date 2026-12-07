import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "../globals.css";
import "../theme.css";
import "../performance.css";
import "../bravero-range.css";
import "../quality-video.css";
import Header from "@/components/Header";
import CookieConsent, { CookieSettingsButton } from "@/components/CookieConsent";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { CONFIG as ENV, COMPANY_CONTACT, accentVars, getConfig } from "@/lib/config";
import { LANGS } from "@/lib/i18n";
import { ctx } from "@/lib/page";
import { homeCopy } from "@/lib/homeCopy";

export const dynamic = "force-dynamic";
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }
export const viewport: Viewport = { themeColor: "#191a1c", width: "device-width", initialScale: 1 };
export async function generateMetadata(): Promise<Metadata> {
  return { metadataBase: new URL(ENV.siteUrl), verification: ENV.siteVerification ? { google: ENV.siteVerification } : undefined, icons: { icon: "/icon.svg" }, openGraph: { images: ["/images/og-image.jpg"] } };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang, t } = await ctx(params);
  const home = homeCopy(lang);
  const config = await getConfig();
  const L = (p: string) => `/${lang}${p}`;
  const org = { "@context": "https://schema.org", "@type": "Organization", name: COMPANY_CONTACT.name, url: config.siteUrl, telephone: COMPANY_CONTACT.phone, address: COMPANY_CONTACT.address };
  return <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <head>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira:wght@400;500;600;700;800;900&family=Noto+Sans+Arabic:wght@400;500;600;700;800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
    </head>
    <body className="site" style={accentVars(config.accent) as React.CSSProperties}>
      <Header lang={lang} brand={config.brand} logo={config.logo}
        labels={{ home: t("nav.home"), menu: t("nav.menu"), main: t("nav.main"), skip: t("nav.skip"), lang: t("nav.lang"), products: t("nav.products"), madeInItaly: home.made, finder: t("nav.finder"), about: t("nav.about"), contact: t("nav.contact"), more: t("nav.more"), search: t("nav.search"), searchButton: t("nav.search.button") }}
        products={[[L("/products?cat=pads"), t("nav.pads")], [L("/products?cat=discs"), t("nav.discs")]]}
        nav={[[L("/technology"), t("nav.tech")], [`/${lang}#catalogues`, home.catalogueNav]]} />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer"><div className="wrap">
        <div className="fcols br-footer-cols">
          <div><Link className="logo" href={L("")} aria-label={`${config.brand}: ${t("nav.home")}`}><Logo brand={config.brand} src={config.logo} /></Link><p className="f-tag">{COMPANY_CONTACT.name}</p></div>
          <div><h2 className="f-h">{t("ft.quick")}</h2><ul>
            <li><Link href={L("/about")}>{t("nav.about")}</Link></li><li><Link href={L("/contact")}>{t("nav.contact")}</Link></li>
            <li><Link href={L("/partner")}>{t("nav.partner")}</Link></li><li><Link href={L("/terms")}>{t("ft.terms")}</Link></li>
          </ul></div>
          <div><h2 className="f-h">{t("ft.contact")}</h2><ul className="contact">
            <li><Icon name="pin" />{COMPANY_CONTACT.address}</li>
            <li><Icon name="phone" /><a href={COMPANY_CONTACT.tel}><bdi dir="ltr">{COMPANY_CONTACT.phone}</bdi></a></li>
          </ul></div>
        </div>
        <div className="fbottom"><span>&copy; {new Date().getFullYear()} {config.brand}. {t("ft.rights")}</span>
          <CookieSettingsButton label={t("ft.cookies")} />
        </div>
      </div></footer>
      <CookieConsent gaId={config.gaId} privacyHref={L("/privacy")} labels={{ consent: t("ck.consent"), text: t("ck.text"), accept: t("ck.accept"), decline: t("ck.decline"), privacy: t("ft.privacy") }} />
    </body>
  </html>;
}
