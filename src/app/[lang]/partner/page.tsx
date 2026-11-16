import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import InquiryForm from "@/components/InquiryForm";
import { formLabels, countryOptions } from "@/components/blocks";
import { ctx, meta, type LangParams } from "@/lib/page";

export async function generateMetadata({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/partner", t("dist.title"), t("partner.copy"));
}

export default async function Partner({ params }: LangParams) {
  const { lang, t } = await ctx(params);
  return <>
    <PageHead lang={lang} t={t} title={t("dist.title")} sub={t("partner.copy")} />
    <section className="section light"><div className="wrap br-partner-page">
      <div className="br-partner-image" role="img" aria-label={t("partner.image.pending")}><Icon name="layers" /></div>
      <InquiryForm kind="distributor" title={t("form.app")} submit={t("f.sendapp")} labels={formLabels(t, "ok.app")} fields={[
        { id: "name", label: t("f.name"), req: true, ac: "name" },
        { id: "company", label: t("f.company"), req: true, ac: "organization" },
        { id: "email", label: t("f.email"), type: "email", req: true, ac: "email" },
        { id: "phone", label: t("f.phone"), type: "tel", ac: "tel" },
        { id: "country", label: t("f.country"), type: "select", req: true, options: countryOptions(t) },
        { id: "business_type", label: t("f.btype"), type: "select", options: [1, 2, 3, 4].map((i) => [t("bt." + i), t("bt." + i)] as [string, string]) },
        { id: "message", label: t("f.about"), type: "textarea", full: true },
      ]} />
    </div></section>
  </>;
}
