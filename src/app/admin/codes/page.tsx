import { sql } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { Shell, fmt, one, type AdminSP } from "../shell";
import { addCodes, deleteCode } from "../actions";

export default async function Codes({ searchParams }: { searchParams: AdminSP }) {
  const sp = await searchParams, q = one(sp.q).toUpperCase();
  const [c] = await sql`select count(*)::int as total, count(first_verified_at)::int as checked from auth_codes`;
  const rows = await sql`select * from auth_codes ${q ? sql`where code like ${"%" + q + "%"}` : sql``} order by ${q ? sql`code` : sql`coalesce(first_verified_at, created_at) desc`} limit 100`;
  return (
    <Shell title="Authenticity codes" sub={`${c.total} codes · ${c.checked} checked by customers at least once`} sp={sp}
      actions={<><a className="btn btn-ghost btn-sm" href="/admin/export/codes">Export CSV</a><a className="btn btn-ghost btn-sm" href="/admin/import">Import CSV</a></>}>
      <form action={addCodes} className="afs">
        <h2>Add codes</h2>
        <p className="note">Paste codes separated by spaces, commas or new lines. Codes are not case-sensitive. A code checked many times can be a sign of copied boxes.</p>
        <textarea className="input mono" name="codes" rows={4} aria-label="Codes" />
        <div className="ag"><div className="field"><label htmlFor="part_number">Part number (optional)</label><input className="input" id="part_number" name="part_number" /></div><div className="field"><label htmlFor="batch">Batch (optional)</label><input className="input" id="batch" name="batch" /></div></div>
        <div><button className="btn btn-red btn-sm" type="submit">Add codes</button></div>
      </form>
      <form className="row-acts" style={{ marginBottom: 14 }}><input className="input mono" name="q" defaultValue={q} placeholder="Find a code" style={{ maxWidth: 280 }} aria-label="Find a code" /><button className="btn btn-dark btn-sm">Search</button></form>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Code</th><th>Part</th><th>Batch</th><th>Times checked</th><th>First checked</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.code}><td className="mono">{r.code}</td><td>{r.part_number}</td><td>{r.batch}</td><td>{r.verify_count > 5 ? <span className="pill-s off">{r.verify_count}</span> : r.verify_count}</td><td>{r.first_verified_at ? fmt(r.first_verified_at) : "–"}</td>
            <td><form action={deleteCode}><input type="hidden" name="code" value={r.code} /><ConfirmButton message={`Delete code ${r.code}?`} className="btn btn-ghost btn-sm">Delete</ConfirmButton></form></td></tr>
        ))}</tbody>
      </table></div>
    </Shell>
  );
}
