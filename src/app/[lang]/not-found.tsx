"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getT, isLang } from "@/lib/i18n";

export default function NotFound() {
  const params = useParams<{ lang: string }>();
  const lang = isLang(params.lang) ? params.lang : "en";
  const t = getT(lang, {});
  return <section className="section light"><div className="wrap"><h1>404</h1><p>{t("err.notfound")}</p><Link className="btn btn-red" href={`/${lang}`}>{t("err.home")}</Link></div></section>;
}
