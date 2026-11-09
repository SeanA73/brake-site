import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { COUNTRIES } from "@/lib/config";
import type { Distributor } from "@/lib/catalogue";
import ConfirmButton from "@/components/ConfirmButton";
import ActionForm from "@/components/ActionForm";
import { Shell, type AdminSP } from "../../shell";
import { saveDistributor, deleteDistributor } from "../../actions";

export default async function EditDistributor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSP }) {
  const { id } = await params;
  const d: Partial<Distributor> | undefined = id === "new" ? { type: "retail", active: true, country: COUNTRIES[0] } : ((await sql`select * from distributors where id = ${Number(id)}`)[0] as Distributor | undefined);
  if (!d) notFound();
  const inp = (n: keyof Distributor, l: string, req = false, ph = "") => <div className="field"><label htmlFor={n}>{l}{req && <span className="req">*</span>}</label><input className="input" id={n} name={n} defaultValue={String(d[n] ?? "")} required={req} placeholder={ph} /></div>;
  return (
    <Shell title={id === "new" ? "New distributor" : d.name!} sp={await searchParams}>
      <ActionForm action={saveDistributor} className="afs">
        <input type="hidden" name="id" value={id === "new" ? "" : id} />
        <div className="ag">
          <div className="field"><label htmlFor="country">Country<span className="req">*</span></label><input className="input" id="country" name="country" list="countries" defaultValue={d.country} required /><datalist id="countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist></div>
          {inp("name", "Name", true)}{inp("city", "City", true)}
          <div className="field"><label htmlFor="type">Type</label><select className="input" id="type" name="type" defaultValue={d.type}><option value="main">Main distributor</option><option value="retail">Authorised retailer</option></select></div>
          {inp("phone", "Phone", false, "+961 1 234 567")}{inp("whatsapp", "WhatsApp number (digits)", false, "9611234567")}
          {inp("lat", "Latitude", false, "33.8938")}{inp("lng", "Longitude", false, "35.5018")}{inp("sort", "Sort order")}
          <label className="check"><input type="checkbox" name="active" defaultChecked={d.active} /> Show on the website</label>
        </div>
        <p className="note">Tip: in Google Maps, right-click the shop and click the numbers at the top to copy latitude and longitude.</p>
        <div className="row-acts"><button className="btn btn-red" type="submit">Save</button><Link className="btn btn-ghost" href="/admin/distributors">Cancel</Link></div>
      </ActionForm>
      {id !== "new" && <form action={deleteDistributor}><input type="hidden" name="id" value={id} /><ConfirmButton message="Delete this distributor?">Delete distributor</ConfirmButton></form>}
    </Shell>
  );
}
