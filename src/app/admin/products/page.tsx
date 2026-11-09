import Link from "next/link";
import { listProducts } from "@/lib/catalogue";
import { Shell, one, type AdminSP } from "../shell";

export default async function Products({ searchParams }: { searchParams: AdminSP }) {
  const sp = await searchParams, q = one(sp.q), cat = one(sp.cat);
  const list = await listProducts({ includeInactive: true, q, cat: cat || undefined });
  return (
    <Shell title="Products" sub={`${list.length} products`} sp={sp} actions={<>
      <a className="btn btn-ghost btn-sm" href="/admin/export/products">Export products CSV</a>
      <Link className="btn btn-red btn-sm" href="/admin/products/new">+ New product</Link></>}>
      <form className="row-acts" style={{ marginBottom: 16 }}>
        <input className="input" name="q" defaultValue={q} placeholder="Search part number or name" style={{ maxWidth: 320 }} aria-label="Search" />
        <select className="input" name="cat" defaultValue={cat} style={{ maxWidth: 180 }} aria-label="Category"><option value="">All categories</option><option value="pads">Brake pads</option><option value="discs">Brake discs</option></select>
        <button className="btn btn-dark btn-sm" type="submit">Filter</button>
      </form>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Part no.</th><th>Name</th><th>Category</th><th>Line</th><th>Axle</th><th>Vehicles</th><th>Photos</th><th>Status</th></tr></thead>
        <tbody>{list.map((p) => (
          <tr key={p.id}>
            <td><Link href={`/admin/products/${p.id}`}>{p.part_number}</Link></td><td>{p.name_en}</td><td>{p.category}</td><td>{p.line}{p.segment !== "car" ? ` · ${p.segment.toUpperCase()}` : ""}</td>
            <td>{p.position}</td><td>{p.fits.length}</td><td>{p.photos.length}</td><td>{p.active ? <span className="pill-s">Live</span> : <span className="pill-s off">Hidden</span>}</td>
          </tr>
        ))}</tbody>
      </table></div>
    </Shell>
  );
}
