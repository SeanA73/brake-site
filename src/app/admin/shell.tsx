import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { getConfig } from "@/lib/config";
import { requireAdmin } from "@/lib/auth";
import { logout } from "./actions";

const NAV: [string, string, string][] = [
  ["/admin", "Dashboard", "gauge"], ["/admin/settings", "Appearance", "palette"], ["/admin/submissions", "Inquiries", "mail"], ["/admin/products", "Products", "disc"],
  ["/admin/import", "CSV import / export", "upload"], ["/admin/distributors", "Distributors", "map"], ["/admin/news", "News", "book"],
  ["/admin/codes", "Authenticity codes", "qr"], ["/admin/documents", "Documents (PDF)", "file"], ["/admin/account", "Admins & password", "shield"],
];

export async function Shell({ title, sub, actions, sp, children }: {
  title: string; sub?: string; actions?: React.ReactNode; sp?: Record<string, string | string[] | undefined>; children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  const CONFIG = await getConfig();
  const msg = typeof sp?.msg === "string" ? sp.msg : "", err = typeof sp?.err === "string" ? sp.err : "";
  return (
    <div className="adm">
      <aside className="adm-side">
        <Link className="logo" href="/admin"><Logo brand={CONFIG.brand} src={CONFIG.logo} /></Link>
        {NAV.map(([href, label, ic]) => <Link key={href} className="nl" href={href}><Icon name={ic} />{label}</Link>)}
        <span className="sp" />
        <a className="nl" href="/en" target="_blank" rel="noopener"><Icon name="arrow" />View website</a>
        <p className="note" style={{ color: "#8A939B", margin: "8px 12px", fontSize: 12 }}>{admin.email}</p>
        <form action={logout}><button type="submit">Sign out</button></form>
      </aside>
      <main className="adm-main">
        <div className="adm-top"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{actions && <div className="row-acts">{actions}</div>}</div>
        {msg && <div className="flash ok" role="status">{msg}</div>}
        {err && <div className="flash err" role="alert">{err}</div>}
        {children}
      </main>
    </div>
  );
}

export type AdminSP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
export const fmt = (d: string | Date) => new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
