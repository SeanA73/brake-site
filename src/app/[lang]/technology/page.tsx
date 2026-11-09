import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import { docUrl, type DocKey } from "@/lib/files";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/technology", t("tech.title"), t("tech.sub"));
}

export default async function Technology({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const certs: [string, string, DocKey][] = [["ECE R90", "cert.ece", "cert-ece-r90"], ["ISO 9001", "cert.iso", "cert-iso-9001"], ["IATF 16949", "cert.iatf", "cert-iatf-16949"], [t("cert.other"), "cert.other.d", "cert-other"]];
  const mech: [string, string, DocKey][] = [["mech.1", "wrench", "guide-fitting"], ["mech.2", "gauge", "guide-torque"], ["mech.3", "thermo", "guide-bedding"], ["mech.4", "eye", "guide-wear"]];
  return (
    <>
      <PageHead lang={lang} t={t} title={t("tech.title")} sub={t("tech.sub")} />
      <section className="section light"><div className="wrap">
        <div className="sec-head"><div><h2>{t("fm.title")}</h2><p>{t("fm.lead")}</p></div></div>
        <div className="grid g3">{([["fm.cer", "l-ceramic"], ["fm.low", ""], ["fm.semi", "l-sport"]] as const).map(([k, c]) => (
          <div key={k} className={"card line-card " + c}><h3>{t(k)}</h3><p>{t(k + ".d")}</p></div>))}</div>
      </div></section>
      <section className="section white"><div className="wrap">
        <div className="sec-head"><div><h2>{t("cert.title")}</h2></div></div>
        <div className="grid g4">{certs.map(([name, desc, key]) => {
          const url = docUrl(key);
          return (
            <div key={key} className="card cert-card">
              <span className="seal"><Icon name="award" /></span><h3>{name}</h3><p>{t(desc)}</p>
              {url ? <a className="link-arrow" href={url} target="_blank" rel="noopener"><Icon name="download" />{t("cert.dl")}</a> : <span className="note">{t("dl.pending")}</span>}
            </div>
          );
        })}</div>
      </div></section>
      <section className="section dark"><div className="wrap">
        <div className="sec-head"><div><h2>{t("mech.title")}</h2><p>{t("mech.lead")}</p></div></div>
        <div className="grid g4">{mech.map(([k, ic, key]) => {
          const url = key === "guide-wear" && !docUrl(key) ? `/${lang}/news/pad-wear-signs` : docUrl(key);
          const inner = <><Icon name={ic} /><div><h3>{t(k)}</h3>{!url && <span>{t("mech.soon")}</span>}</div></>;
          return url ? <Link key={k} className="card-dark lift mech-card" href={url}>{inner}</Link> : <div key={k} className="card-dark mech-card">{inner}</div>;
        })}</div>
      </div></section>
    </>
  );
}
