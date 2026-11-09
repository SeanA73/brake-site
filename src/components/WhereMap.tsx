"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

type D = { id: number; name: string; city: string; country: string; type: string; phone: string | null; whatsapp: string | null; lat: number | null; lng: number | null };
type L = Record<string, string>;

declare global { interface Window { google?: any; __gmapsLoading?: Promise<void> } } // eslint-disable-line @typescript-eslint/no-explicit-any

function loadGoogle(key: string) {
  if (window.google?.maps) return Promise.resolve();
  if (!window.__gmapsLoading) {
    window.__gmapsLoading = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&language=${document.documentElement.lang}`;
      s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error("maps"));
      document.head.appendChild(s);
    });
  }
  return window.__gmapsLoading;
}

function SvgMap({ list, title, onPick }: { list: D[]; title: string; onPick: (id: number) => void }) {
  const pts = list.filter((d) => d.lat != null && d.lng != null);
  const W = 600, H = 450, pad = 80;
  if (!pts.length) return <svg viewBox={`0 0 ${W} ${H}`} />;
  const lat0 = pts.reduce((s, d) => s + d.lat!, 0) / pts.length, k = Math.cos((lat0 * Math.PI) / 180);
  const xs = pts.map((d) => d.lng! * k), ys = pts.map((d) => -d.lat!);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const sc = Math.min((W - 2 * pad) / (maxX - minX || 1), (H - 2 * pad) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxY - minY) * sc) / 2;
  const grid = [];
  for (let g = 0; g <= W; g += 50) grid.push(<path key={"x" + g} d={`M${g} 0V${H}`} stroke="#23272C" />);
  for (let g = 0; g <= H; g += 50) grid.push(<path key={"y" + g} d={`M0 ${g}H${W}`} stroke="#23272C" />);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
      {grid}
      <text x="24" y="40" fill="#3A4148" fontSize="30" fontWeight="700" fontFamily="Space Grotesk, sans-serif">{title}</text>
      {pts.map((d, i) => {
        const x = ox + (xs[i] - minX) * sc, y = oy + (ys[i] - minY) * sc, main = d.type === "main";
        return (
          <g key={d.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} style={{ cursor: "pointer" }} tabIndex={0} role="button" aria-label={d.city}
            onClick={() => onPick(d.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(d.id); } }}>
            <circle r={main ? 22 : 16} fill="var(--accent)" opacity=".15" />
            <path d="M0 0c-6-8-10-12-10-18a10 10 0 0120 0c0 6-4 10-10 18z" fill={main ? "var(--accent)" : "#fff"} stroke={main ? "#fff" : "var(--accent)"} strokeWidth="2" />
            <circle cy="-18" r="3.5" fill={main ? "#fff" : "var(--accent)"} />
            <text className="lbl" y="22" textAnchor="middle">{d.city}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function WhereMap({ list, countryLabel, mapsKey, labels }: { list: D[]; countryLabel: string; mapsKey: string; labels: L }) {
  const [hl, setHl] = useState<number | null>(null);
  const [gFailed, setGFailed] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  const pick = (id: number) => { setHl(id); document.getElementById(`dc-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }); };

  useEffect(() => {
    if (!mapsKey || !el.current) return;
    let cancelled = false;
    loadGoogle(mapsKey).then(() => {
      if (cancelled || !el.current) return;
      const g = window.google.maps;
      const map = new g.Map(el.current, { mapTypeControl: false, streetViewControl: false, fullscreenControl: false });
      const b = new g.LatLngBounds();
      list.filter((d) => d.lat != null).forEach((d) => {
        const pos = { lat: d.lat!, lng: d.lng! };
        const m = new g.Marker({ position: pos, map, title: `${d.name} — ${d.city}` });
        m.addListener("click", () => pick(d.id));
        b.extend(pos);
      });
      if (!b.isEmpty()) { map.fitBounds(b, 60); if (list.length === 1) map.setZoom(12); }
    }).catch(() => setGFailed(true));
    return () => { cancelled = true; };
  }, [mapsKey, list]);

  const useGoogle = !!mapsKey && !gFailed;
  return (
    <div className="wtb">
      <div>
        <div className="map" ref={useGoogle ? el : undefined}>{!useGoogle && <SvgMap list={list} title={countryLabel} onPick={pick} />}</div>
        {!useGoogle && <p className="map-note"><Icon name="alert" />{labels.note}</p>}
      </div>
      <div>
        <div className="dcards">
          {list.map((d) => {
            const wa = (d.whatsapp || "").replace(/\D/g, ""), ph = (d.phone || "").replace(/[^\d+]/g, "");
            return (
              <div key={d.id} id={`dc-${d.id}`} className={"card dcard" + (hl === d.id ? " hl" : "")} onMouseEnter={() => setHl(d.id)}>
                <div className="row"><span className={"badge " + (d.type === "main" ? "type-main" : "type-retail")}>{labels["type." + d.type]}</span></div>
                <h3>{d.name}</h3>
                <div className="row"><Icon name="pin" />{d.city} · {countryLabel}{d.phone && <> · <bdi dir="ltr">{d.phone}</bdi></>}</div>
                <div className="acts">
                  {ph && <a className="btn btn-ghost btn-sm" href={`tel:${ph}`}><Icon name="phone" />{labels.call}</a>}
                  {wa && <a className="btn btn-green btn-sm" href={`https://wa.me/${wa}`} target="_blank" rel="noopener"><Icon name="whatsapp" />{labels.wa}</a>}
                  {d.lat != null && <a className="btn btn-dark btn-sm" href={`https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`} target="_blank" rel="noopener"><Icon name="map" />{labels.dir}</a>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="card become-box"><strong>{labels.none}</strong><a className="link-arrow" href={labels.becomeHref}>{labels.become} <span className="flip" aria-hidden="true">&rarr;</span></a></div>
      </div>
    </div>
  );
}
