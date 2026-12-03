"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./Icon";

type Tree = Record<string, Record<string, [number, number]>>;
type Props = {
  lang: string; tree: Tree; variant: "quick" | "finder";
  init?: { make?: string; model?: string; year?: string; q?: string };
  labels: Record<string, string>;
};

export default function VehicleSearch({ lang, tree, variant, init = {}, labels }: Props) {
  const router = useRouter();
  const [make, setMake] = useState(init.make || "");
  const [model, setModel] = useState(init.model || "");
  const [year, setYear] = useState(init.year || "");
  const [q, setQ] = useState(init.q || "");
  const [err, setErr] = useState("");
  const models = make && tree[make] ? Object.keys(tree[make]).sort() : [];
  const range = make && model && tree[make]?.[model];
  const years: number[] = [];
  if (range) for (let y = range[1]; y >= range[0]; y--) years.push(y);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const numberMode = Boolean(q.trim());
    if (numberMode ? !q.trim() : !make) { setErr(labels.prompt); return; }
    const p = new URLSearchParams();
    if (numberMode) p.set("q", q.trim());
    else { p.set("make", make); if (model) p.set("model", model); if (year) p.set("year", year); }
    router.push(`/${lang}/part-finder?${p}#results`);
  }
  const id = (s: string) => `${variant}-${s}`;
  const sel = (label: string, key: string, value: string, set: (v: string) => void, opts: (string | number)[], disabled = false) => (
    <div className="field">
      <label htmlFor={id(key)}>{label}</label>
      <select className="input" id={id(key)} value={value} disabled={disabled} onChange={(e) => set(e.target.value)}>
        <option value="">{labels.select}</option>
        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
  const fields = (
    <>
      {sel(labels.make, "make", make, (v) => { setMake(v); setModel(""); setYear(""); setErr(""); }, Object.keys(tree).sort())}
      {sel(labels.model, "model", model, (v) => { setModel(v); setYear(""); }, models, !make)}
      {sel(labels.year, "year", year, setYear, years, !range)}
      {variant === "quick" && <span className="qf-or" aria-hidden="true">{labels.or}</span>}
      <div className="field num">
        <label htmlFor={id("q")}>{labels.number}</label>
        <input className="input" id={id("q")} name="q" value={q} onChange={(e) => { setQ(e.target.value); setErr(""); }} placeholder={labels.ph} autoComplete="off" />
      </div>
      <button className="btn btn-red" type="submit"><Icon name="search" />{labels.search}</button>
    </>
  );
  return (
    <form onSubmit={submit} noValidate className={variant === "quick" ? "card qf-card qf-mode-vehicle" : "finder-form"} role="search">
      {variant === "quick" ? <>
        <div className="qf-head"><h2>{labels.title}</h2>{labels.hint && <span>{labels.hint}</span>}</div>
        <div className="qf-row">{fields}</div>
      </> : fields}
      {err && <p className="err-msg" role="alert" style={{ marginTop: 10 }}>{err}</p>}
    </form>
  );
}
