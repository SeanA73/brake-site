import Link from "next/link";
import { sql } from "@/lib/db";
import { Shell, fmt, one, type AdminSP } from "../shell";

export default async function Submissions({ searchParams }: { searchParams: AdminSP }) {
  const sp = await searchParams, kind = one(sp.kind), status = one(sp.status);
  const rows = await sql`select * from submissions where true ${kind ? sql`and kind = ${kind}` : sql``} ${status ? sql`and status = ${status}` : sql``} order by created_at desc limit 500`;
  const f = (k: string, s: string, label: string) => <Link className={"btn btn-sm " + (kind === k && status === s ? "btn-dark" : "btn-ghost")} href={`/admin/submissions?kind=${k}&status=${s}`}>{label}</Link>;
  return (
    <Shell title="Inquiries" sub="Quote requests and distributor applications from the website forms." sp={sp} actions={<a className="btn btn-ghost btn-sm" href="/admin/export/submissions">Export CSV</a>}>
      <div className="row-acts" style={{ marginBottom: 16 }}>{f("", "", "All")}{f("", "new", "New")}{f("quote", "", "Quotes")}{f("distributor", "", "Distributor applications")}</div>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Date</th><th>Type</th><th>Name</th><th>Company</th><th>Email</th><th>Country</th><th>Emailed</th><th>Status</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id}><td>{fmt(r.created_at)}</td><td>{r.kind === "quote" ? "Quote" : "Distributor"}</td><td><Link href={`/admin/submissions/${r.id}`}>{r.name}</Link></td>
            <td>{r.company}</td><td>{r.email}</td><td>{r.country}</td><td>{r.emailed ? "✓" : "–"}</td><td><span className={"pill-s " + r.status}>{r.status}</span></td></tr>
        ))}{!rows.length && <tr><td colSpan={8} className="note">Nothing here yet.</td></tr>}</tbody>
      </table></div>
    </Shell>
  );
}
