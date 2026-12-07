"use client";
import { useRef, useState } from "react";

export function Tabs({ tabs }: { tabs: { id: string; label: string; content: React.ReactNode }[] }) {
  const [cur, setCur] = useState(tabs[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  function key(e: React.KeyboardEvent, i: number) {
    let d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    if (document.documentElement.dir === "rtl") d = -d;
    const n = tabs[(i + d + tabs.length) % tabs.length].id;
    setCur(n); refs.current[n]?.focus(); e.preventDefault();
  }
  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((tb, i) => (
          <button key={tb.id} ref={(el) => { refs.current[tb.id] = el; }} type="button" role="tab" id={`tab-${tb.id}`} aria-controls={`panel-${tb.id}`}
            aria-selected={cur === tb.id} tabIndex={cur === tb.id ? 0 : -1} onClick={() => setCur(tb.id)} onKeyDown={(e) => key(e, i)}>{tb.label}</button>
        ))}
      </div>
      {tabs.map((tb) => <div key={tb.id} role="tabpanel" id={`panel-${tb.id}`} aria-labelledby={`tab-${tb.id}`} hidden={cur !== tb.id}>{tb.content}</div>)}
    </>
  );
}

export function Gallery({ photos, alt, labels }: { photos: string[]; alt: string; labels: { photo: string; image: string; view360: string } }) {
  const slots = [0, 1, 2, 3];
  const [cur, setCur] = useState(0);
  const src = (i: number) => photos[i];
  return (
    <div className="gallery">
      {src(cur) ? <img className="pimg main" src={src(cur)} alt={alt} /> :
        <div className="ph main" role="img" aria-label={alt}>{cur === 3 ? labels.view360 : labels.photo + (cur ? ` ${cur + 1}` : "")}</div>}
      <div className="thumbs">
        {slots.map((i) => (
          <button key={i} type="button" aria-pressed={cur === i} aria-label={`${alt} ${i + 1}`} onClick={() => setCur(i)}>
            {src(i) ? <img className="pimg" style={{ aspectRatio: "1/1" }} src={src(i)} alt="" /> : <div className="ph">{i === 3 ? labels.view360 : labels.image}</div>}
          </button>
        ))}
      </div>
    </div>
  );
}
