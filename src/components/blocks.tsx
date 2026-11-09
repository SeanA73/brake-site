import { CONFIG as ENV, COUNTRIES, getConfig } from "@/lib/config";
import type { T } from "@/lib/i18n";

export function searchLabels(t: T) {
  return { title: t("qf.title"), make: t("qf.make"), model: t("qf.model"), year: t("qf.year"), or: t("qf.or"), number: t("qf.number"), search: t("qf.search"), select: t("qf.select"), ph: t("qf.ph"), prompt: t("res.prompt") };
}
export async function Stats({ t }: { t: T }) {
  const CONFIG = await getConfig();
  const s: [keyof typeof ENV.stats, string][] = [["parts", "stat.parts"], ["models", "stat.models"], ["countries", "stat.countries"], ["years", "stat.years"]];
  return <>{s.map(([k, l]) => <div className="stat" key={k}><b>{CONFIG.stats[k]}</b><span>{t(l)}</span></div>)}</>;
}


export function formLabels(t: T, okKey: string) {
  return { req: t("f.req"), errReq: t("err.req"), errEmail: t("err.email"), select: t("f.select"), ok: t(okKey), fail: t("err.send"), sending: t("f.sending") };
}
export function countryOptions(t: T): [string, string][] {
  return [...COUNTRIES.map((c) => [c, t("c." + c)] as [string, string]), ["Other", t("c.Other")]];
}
