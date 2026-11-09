import Link from "next/link";
import { sql } from "@/lib/db";
import { Shell, fmt, type AdminSP } from "./shell";

export default async function Dashboard({ searchParams }: { searchParams: AdminSP }) {
  const [c] = await sql`select
    (select count(*) from submissions where status = 'new')::int as new_subs,
    (select count(*) from products where active)::int as products,
    (select count(*) from products where not active)::int as inactive,
    (select count(*) from fitments)::int as fitments,
    (select count(distinct (make, model)) from fitments)::int as models,
    (select count(*) from distributors where active)::int as distributors,
    (select count(*) from news where published)::int as news,
    (select count(*) from auth_codes)::int as codes`;
  const recent = await sql`select id, kind, name, company, country, status, created_at from submissions order by created_at desc limit 8`;
  const k: [string, number, string][] = [["New inquiries", c.new_subs, "/admin/submissions?status=new"], ["Active products", c.products, "/admin/products"], ["Fitment rows", c.fitments, "/admin/import"],
    ["Vehicle models", c.models, "/admin/products"], ["Distributors", c.distributors, "/admin/distributors"], ["News articles", c.news, "/admin/news"], ["Authenticity codes", c.codes, "/admin/codes"]];
  return (
    <Shell title="Dashboard" sp={await searchParams}>
      <div className="kpis">{k.map(([l, n, h]) => <Link key={l} className="kpi" href={h}><b>{n}</b><span>{l}</span></Link>)}</div>
      <h2 style={{ fontSize: 20 }}>Latest inquiries</h2>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Date</th><th>Type</th><th>Name</th><th>Company</th><th>Country</th><th>Status</th></tr></thead>
        <tbody>{recent.map((r) => (
          <tr key={r.id}><td>{fmt(r.created_at)}</td><td>{r.kind === "quote" ? "Quote" : "Distributor"}</td><td><Link href={`/admin/submissions/${r.id}`}>{r.name}</Link></td><td>{r.company}</td><td>{r.country}</td><td><span className={"pill-s " + r.status}>{r.status}</span></td></tr>
        ))}{!recent.length && <tr><td colSpan={6} className="note">No inquiries yet.</td></tr>}</tbody>
      </table></div>
    </Shell>
  );
}
