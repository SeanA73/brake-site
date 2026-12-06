import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/ui";
import InquiryForm from "@/components/InquiryForm";
import { formLabels, countryOptions } from "@/components/blocks";
import { COMPANY_CONTACT } from "@/lib/config";
import { getProduct, pName } from "@/lib/catalogue";
import { rangeProduct } from "@/lib/range";
import { ctx, meta, sp, type SP } from "@/lib/page";

type Props = { params: Promise<{ lang: string }>; searchParams: SP };
export async function generateMetadata({ params }: Props) {
  const { lang, t } = await ctx(params);
  return meta(lang, "/contact", t("contact.title"), t("contact.sub"));
}

export default async function Contact({ params, searchParams }: Props) {
  const { lang, t } = await ctx(params);
  const query = await searchParams;
  const product = sp(query.part) ? await getProduct({ slug: sp(query.part) }) : null;
  const range = rangeProduct(sp(query.range));
  const prefill = product ? `${product.part_number} — ${pName(product, lang)}` : range ? `${range.line1} ${range.line2}` : "";
  return <>
    <PageHead lang={lang} t={t} title={t("contact.title")} sub={t("contact.sub")} />
    <section className="section light br-contact-section"><div className="wrap br-contact-grid">
      <InquiryForm kind="quote" title={t("form.quote")} submit={t("f.send")} labels={formLabels(t, "ok.quote")} fields={[
        { id: "name", label: t("f.name"), req: true, ac: "name" },
        { id: "company", label: t("f.company"), ac: "organization" },
        { id: "email", label: t("f.email"), type: "email", req: true, ac: "email" },
        { id: "country", label: t("f.country"), type: "select", options: countryOptions(t) },
        { id: "message", label: t("f.interest"), type: "textarea", value: prefill, full: true },
      ]} />
      <aside className="card side-card br-contact-details"><h2>{COMPANY_CONTACT.name}</h2>
        <p><Icon name="pin" />{COMPANY_CONTACT.address}</p>
        <p><Icon name="phone" /><a href={COMPANY_CONTACT.tel}><bdi dir="ltr">{COMPANY_CONTACT.phone}</bdi></a></p>
      </aside>
    </div></section>
  </>;
}
