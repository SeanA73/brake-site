"use client";
import { useEffect, useState } from "react";
import Script from "next/script";

const KEY = "cookie-consent";
function read() { try { return localStorage.getItem(KEY); } catch { return null; } }

export default function CookieConsent({ gaId, labels, privacyHref }: { gaId: string; labels: Record<string, string>; privacyHref: string }) {
  const [state, setState] = useState<string | null | "unset">("unset");
  useEffect(() => {
    setState(read());
    const open = () => setState(null);
    window.addEventListener("open-cookie-settings", open);
    return () => window.removeEventListener("open-cookie-settings", open);
  }, []);
  const choose = (v: string) => { try { localStorage.setItem(KEY, v); } catch {} setState(v); };
  return (
    <>
      {gaId && state === "yes" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}</Script>
        </>
      )}
      {state === null && (
        <div className="cookie" role="dialog" aria-label={labels.consent}>
          <p>{labels.text} <a href={privacyHref}>{labels.privacy}</a></p>
          <div className="acts">
            <button className="btn btn-red btn-sm" type="button" onClick={() => choose("yes")}>{labels.accept}</button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => choose("no")}>{labels.decline}</button>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}>{label}</button>;
}
