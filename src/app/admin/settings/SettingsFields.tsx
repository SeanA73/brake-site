"use client";
import { useState } from "react";

/* Interactive bits of the Appearance form: accent colour picker with live swatch, logo preview, and en/fr/ar/it hero tabs. */
export function AccentField({ initial }: { initial: string }) {
  const [hex, setHex] = useState(initial);
  const valid = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim());
  const full = valid ? "#" + (hex.trim().length === 4 ? hex.trim().slice(1).split("").map((c) => c + c).join("") : hex.trim().slice(1)) : "#000000";
  return (
    <div className="field"><label htmlFor="accent">Accent colour</label>
      <div className="row-acts">
        <input type="color" aria-label="Pick colour" value={full} onChange={(e) => setHex(e.target.value.toUpperCase())} style={{ width: 52, height: 44, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "#fff" }} />
        <input className="input" id="accent" name="accent" value={hex} onChange={(e) => setHex(e.target.value)} maxLength={7} spellCheck={false} aria-invalid={!valid} style={{ maxWidth: 140 }} />
        <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 110, height: 44, borderRadius: 8, background: valid ? full : "#eee", color: valid ? "#0B0B0C" : "#B00020", fontWeight: 700, fontSize: 13, border: "1px solid rgba(0,0,0,.15)" }}>{valid ? "Preview" : "Invalid"}</span>
      </div>
      <span className="note">Buttons, highlights and links on the public site. Example: #F7C600</span>
    </div>
  );
}

export function LogoField({ current }: { current: string | null }) {
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview || current;
  return (
    <div className="field wide"><label htmlFor="logo">Logo (PNG, JPG or WebP, up to 5 MB)</label>
      {shown && <div style={{ background: "#0B0B0C", padding: 14, borderRadius: 8, width: "fit-content" }}><img src={shown} alt="Logo preview" style={{ height: 46, width: "auto", display: "block" }} /></div>}
      {current && <label className="check"><input type="checkbox" name="remove_logo" /> Remove current logo (use the built-in one)</label>}
      <input type="hidden" name="cur_logo" value={current || ""} />
      <input className="input" id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
    </div>
  );
}

const LANGS: [string, string, "ltr" | "rtl"][] = [["en", "English", "ltr"], ["fr", "French", "ltr"], ["ar", "Arabic", "rtl"], ["it", "Italian", "ltr"]];
export function HeroFields({ title, sub }: { title: Record<string, string>; sub: Record<string, string> }) {
  const [tab, setTab] = useState("en");
  return (
    <div className="field wide">
      <div role="tablist" aria-label="Language" className="row-acts">
        {LANGS.map(([l, label]) => (
          <button key={l} type="button" role="tab" id={"tab-" + l} aria-selected={tab === l} aria-controls={"panel-" + l}
            className={"btn btn-sm " + (tab === l ? "btn-dark" : "btn-ghost")} onClick={() => setTab(l)}>{label}</button>
        ))}
      </div>
      {LANGS.map(([l, label, dir]) => (
        <div key={l} role="tabpanel" id={"panel-" + l} aria-labelledby={"tab-" + l} hidden={tab !== l} style={{ display: tab === l ? "grid" : "none", gap: 14, marginTop: 14 }}>
          <div className="field"><label htmlFor={"hero_title_" + l}>Headline ({label})</label>
            <textarea className="input" dir={dir} id={"hero_title_" + l} name={"hero_title_" + l} rows={2} defaultValue={title[l] || ""} />
            <span className="note">Line 1 is white. An optional line 2 takes the accent colour. Leave blank to use the built-in {label} text.</span></div>
          <div className="field"><label htmlFor={"hero_sub_" + l}>Subtext ({label})</label>
            <textarea className="input" dir={dir} id={"hero_sub_" + l} name={"hero_sub_" + l} rows={3} defaultValue={sub[l] || ""} /></div>
        </div>
      ))}
    </div>
  );
}
