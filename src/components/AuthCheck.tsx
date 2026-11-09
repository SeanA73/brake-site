"use client";
import { useState } from "react";
import { Icon } from "./Icon";

export default function AuthCheck({ labels, contactHref }: { labels: Record<string, string>; contactHref: string }) {
  const [code, setCode] = useState("");
  const [res, setRes] = useState<null | { ok: boolean; part?: string | null }>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      const r = await fetch("/api/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      setRes(await r.json());
    } catch { setRes({ ok: false }); }
    setBusy(false);
  }
  return (
    <form className="card" onSubmit={submit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <span className="shield-ico"><Icon name="qr" /></span>
      <div className="field">
        <label htmlFor="auth-code">{labels.code}</label>
        <input className="input code-input" id="auth-code" value={code} onChange={(e) => { setCode(e.target.value); setRes(null); }} autoComplete="off" spellCheck={false} placeholder="XXXX-XXXX" />
      </div>
      <button className="btn btn-red" type="submit" disabled={busy}><Icon name="shield" />{labels.verify}</button>
      <div aria-live="polite">
        {res && (res.ok ? (
          <div className="alert alert-ok"><Icon name="check" /><div><strong>{labels.ok}</strong>{labels.okD}{res.part ? ` (${res.part})` : ""}</div></div>
        ) : (
          <div className="alert alert-err"><Icon name="alert" /><div>{labels.bad} <a href={contactHref}>{labels.contact}</a></div></div>
        ))}
      </div>
    </form>
  );
}
