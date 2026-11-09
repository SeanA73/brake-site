import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import InquiryForm from "@/components/InquiryForm";
import { formLabels, countryOptions } from "@/components/blocks";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/distributors", t("dist.title"), t("dist.sub"));
}

export default async function Distributors({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  const ben: [string, string][] = [["ben.1", "map"], ["ben.2", "megaphone"], ["ben.3", "book"], ["ben.4", "layers"]];
  return (
    <>
      <PageHead video lang={lang} t={t} title={t("dist.title")} sub={t("dist.sub")} />
      <section className="section light"><div className="wrap two-col wide">
        <div className="grid">{ben.map(([k, ic]) => <div key={k} className="card ben-card"><span className="ico"><Icon name={ic} /></span><div><h3>{t(k)}</h3><p>{t(k + "d")}</p></div></div>)}</div>
        <div>
          <InquiryForm kind="distributor" title={t("form.app")} submit={t("f.sendapp")} labels={formLabels(t, "ok.app")} fields={[
            { id: "name", label: t("f.name"), req: true, ac: "name" },
            { id: "company", label: t("f.company"), req: true, ac: "organization" },
            { id: "email", label: t("f.email"), type: "email", req: true, ac: "email" },
            { id: "phone", label: t("f.phone"), type: "tel", ac: "tel" },
            { id: "country", label: t("f.country"), type: "select", req: true, options: countryOptions(t) },
            { id: "business_type", label: t("f.btype"), type: "select", options: [1, 2, 3, 4].map((i) => [t("bt." + i), t("bt." + i)] as [string, string]) },
            { id: "message", label: t("f.about"), type: "textarea", full: true },
          ]} />
        </div>
      </div></section>
    </>
  );
}
