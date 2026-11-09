import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import InquiryForm from "@/components/InquiryForm";
import { formLabels, countryOptions } from "@/components/blocks";
import { getConfig } from "@/lib/config";
import { getProduct, pName } from "@/lib/catalogue";
import { ctx, meta, sp, type SP } from "@/lib/page";

type Props = { params: Promise<{ lang: string }>; searchParams: SP };
export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/quote", t("quote.title"), t("quote.sub"));
}

export default async function Quote({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const CONFIG = await getConfig();
  const q = await searchParams;
  const p = sp(q.part) ? await getProduct({ slug: sp(q.part) }) : null;
  const prefill = p ? `${p.part_number} ${pName(p, lang)} (${t("pos." + p.position)}) — quantity: ` : "";
  return (
    <>
      <PageHead lang={lang} t={t} title={t("quote.title")} sub={t("quote.sub")} />
      <section className="section light"><div className="wrap two-col side">
        <div>
          <InquiryForm kind="quote" title={t("form.quote")} submit={t("f.send")} labels={formLabels(t, "ok.quote")} fields={[
            { id: "name", label: t("f.name"), req: true, ac: "name" },
            { id: "company", label: t("f.company"), ac: "organization" },
            { id: "email", label: t("f.email"), type: "email", req: true, ac: "email" },
            { id: "country", label: t("f.country"), type: "select", options: countryOptions(t) },
            { id: "message", label: t("f.interest"), type: "textarea", full: true, value: prefill },
          ]} />
        </div>
        <div className="grid">
          <div className="card side-card"><h3><Icon name="mail" />{t("side.sales")}</h3><p><a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a></p><p><a href={`tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`}>{CONFIG.phone}</a></p></div>
          <div className="card side-card"><h3><Icon name="wrench" />{t("side.tech")}</h3><p><a href={`mailto:${CONFIG.supportEmail}`}>{CONFIG.supportEmail}</a></p></div>
          <div className="card side-card"><h3><Icon name="clock" />{t("side.addr")}</h3><p>{CONFIG.address}</p><p>{CONFIG.city}</p><p>{t("side.hours")}</p></div>
          <a className="btn btn-green" style={{ width: "100%", minHeight: 52 }} href={`https://wa.me/${CONFIG.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener"><Icon name="whatsapp" />{t("btn.chat")}</a>
        </div>
      </div></section>
    </>
  );
}
