import Link from "next/link";
import { listDistributors } from "@/lib/catalogue";
import { Shell, type AdminSP } from "../shell";

export default async function Distributors({ searchParams }: { searchParams: AdminSP }) {
  const list = await listDistributors(undefined, true);
  return (
    <Shell title="Distributors" sub={`${list.length} distributors`} sp={await searchParams} actions={<>
      <Link className="btn btn-ghost btn-sm" href="/admin/import">Import CSV</Link>
      <Link className="btn btn-red btn-sm" href="/admin/distributors/new">+ New distributor</Link></>}>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Country</th><th>Name</th><th>City</th><th>Type</th><th>Phone</th><th>Map</th><th>Status</th></tr></thead>
        <tbody>{list.map((d) => (
          <tr key={d.id}><td>{d.country}</td><td><Link href={`/admin/distributors/${d.id}`}>{d.name}</Link></td><td>{d.city}</td><td>{d.type === "main" ? "Main distributor" : "Authorised retailer"}</td><td>{d.phone}</td>
            <td>{d.lat != null ? "✓" : <span className="pill-s off">no location</span>}</td><td>{d.active ? <span className="pill-s">Live</span> : <span className="pill-s off">Hidden</span>}</td></tr>
        ))}</tbody>
      </table></div>
    </Shell>
  );
}
