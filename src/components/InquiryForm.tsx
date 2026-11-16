"use client";
import { useRef, useState } from "react";
import { Icon } from "./Icon";

type F = { id: string; label: string; type?: "text" | "email" | "tel" | "select" | "textarea"; req?: boolean; full?: boolean; options?: [string, string][]; ac?: string; value?: string };

export default function InquiryForm({ kind, title, fields, submit, labels }: {
  kind: "quote" | "distributor"; title: string; fields: F[]; submit: string;
  labels: { req: string; errReq: string; errEmail: string; select: string; ok: string; fail: string; sending: string };
}) {
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const okRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    const next: Record<string, string> = {};
    for (const f of fields) {
      const v = String(fd.get(f.id) || "").trim();
      data[f.id] = v;
      if (f.req && !v) next[f.id] = labels.errReq;
      else if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) next[f.id] = labels.errEmail;
    }
    data.website = String(fd.get("website") || ""); // honeypot
    setErrs(next);
    const first = fields.find((f) => next[f.id]);
    if (first) { (formRef.current?.elements.namedItem(first.id) as HTMLElement | null)?.focus(); return; }
    setState("sending");
    try {
      const r = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, lang: document.documentElement.lang, data }) });
      if (!r.ok) throw new Error(String(r.status));
      setState("ok");
      setTimeout(() => okRef.current?.focus(), 0);
    } catch { setState("fail"); }
  }

  if (state === "ok") return <div className="alert alert-ok" role="status" tabIndex={-1} ref={okRef}><Icon name="check" /><div><strong>{labels.ok}</strong></div></div>;

  return (
    <form className="card" ref={formRef} onSubmit={onSubmit} noValidate>
      <h2 style={{ fontSize: 24 }}>{title}</h2>
      <div className="form-grid">
        {fields.map((f) => {
          const common = { className: "input", id: f.id, name: f.id, "aria-invalid": errs[f.id] ? true : undefined, "aria-describedby": `${f.id}-err`, required: f.req, "aria-required": f.req || undefined };
          return (
            <div key={f.id} className={"field" + (f.full ? " full" : "")}>
              <label htmlFor={f.id}>{f.label}{f.req && <><span className="req" aria-hidden="true">*</span><span className="sr-only"> ({labels.req})</span></>}</label>
              {f.type === "select" ? (
                <select {...common} defaultValue=""><option value="">{labels.select}</option>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              ) : f.type === "textarea" ? (
                <textarea {...common} defaultValue={f.value} autoFocus={!!f.value} />
              ) : (
                <input {...common} type={f.type || "text"} autoComplete={f.ac} defaultValue={f.value} />
              )}
              {errs[f.id] && <span className="err-msg" id={`${f.id}-err`}>{errs[f.id]}</span>}
            </div>
          );
        })}
        <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="full">
          <button className="btn btn-red" type="submit" disabled={state === "sending"}>{state === "sending" ? labels.sending : submit}</button>
          {state === "fail" && <p className="err-msg" role="alert" style={{ marginTop: 12 }}>{labels.fail}</p>}
        </div>
      </div>
    </form>
  );
}
