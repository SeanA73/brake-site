import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, DISC_SPECS, PAD_SPECS, type Product } from "@/lib/catalogue";
import { LINES } from "@/lib/config";
import { Shell, type AdminSP } from "../../shell";
import { saveProduct, deleteProduct } from "../../actions";
import ConfirmButton from "@/components/ConfirmButton";
import ActionForm from "@/components/ActionForm";

const SPEC_LABELS: Record<string, string> = {
  width_mm: "Width (mm)", height_mm: "Height (mm)", thickness_mm: "Thickness (mm)", wear_indicator: "Wear indicator", friction_material: "Friction material",
  approval: "Approval number", diameter_mm: "Diameter (mm)", disc_thickness_mm: "Thickness (mm)", min_thickness_mm: "Minimum thickness (mm)",
  disc_type: "Disc type", disc_height_mm: "Height (mm)", centre_hole_mm: "Centre hole (mm)", bolt_holes: "Bolt holes",
};

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSP }) {
  const { id } = await params;
  const p: Partial<Product> | null = id === "new" ? { category: "pads", line: "Standard", segment: "car", position: "Front", active: true, fits: [], oe_numbers: [], cross_refs: [], specs: {}, photos: [] } : await getProduct({ id: Number(id) });
  if (!p) notFound();
  const sp = await searchParams;
  const inp = (name: string, label: string, val?: string | number | null, o: { req?: boolean; wide?: boolean; ph?: string } = {}) => (
    <div className={"field" + (o.wide ? " wide" : "")}><label htmlFor={name}>{label}{o.req && <span className="req">*</span>}</label><input className="input" id={name} name={name} defaultValue={val ?? ""} required={o.req} placeholder={o.ph} /></div>
  );
  const sel = (name: string, label: string, val: string | undefined, opts: [string, string][]) => (
    <div className="field"><label htmlFor={name}>{label}</label><select className="input" id={name} name={name} defaultValue={val}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  );
  const fitText = (p.fits || []).map((f) => [f.make, f.model, f.year_from, f.year_to, f.engine || ""].join(" | ").replace(/ \| $/, "")).join("\n");
  const pdf = (k: "datasheet_pdf" | "fitting_pdf" | "cert_pdf", label: string) => (
    <div className="field"><label htmlFor={k}>{label}</label>
      {p[k] && <span className="note"><a href={p[k]!} target="_blank" rel="noopener">Current file</a> · <label><input type="checkbox" name={`remove_${k}`} /> remove</label></span>}
      <input type="hidden" name={`cur_${k}`} value={p[k] || ""} />
      <input className="input" id={k} name={k} type="file" accept="application/pdf" />
    </div>
  );
  return (
    <Shell title={id === "new" ? "New product" : `${p.part_number} — ${p.name_en}`} sp={sp}
      actions={id !== "new" && p.active ? <a className="btn btn-ghost btn-sm" href={`/en/products/${p.slug}`} target="_blank" rel="noopener">View on site</a> : null}>
      <ActionForm action={saveProduct}>
        <input type="hidden" name="id" value={id === "new" ? "" : id} />
        <div className="afs"><h2>Basics</h2><div className="ag">
          {inp("part_number", "Part number", p.part_number, { req: true })}
          {sel("category", "Category", p.category, [["pads", "Brake pads"], ["discs", "Brake discs"]])}
          {sel("line", "Product line", p.line, LINES.map((l) => [l, l]))}
          {sel("segment", "Segment", p.segment, [["car", "Passenger car"], ["suv", "SUV & 4x4 (heavy duty)"], ["lcv", "Light commercial"]])}
          {sel("position", "Axle", p.position, [["Front", "Front"], ["Rear", "Rear"]])}
          {inp("sort", "Sort order", p.sort ?? 0)}
          {inp("name_en", "Name (English)", p.name_en, { req: true })}
          {inp("name_fr", "Name (French)", p.name_fr)}
          {inp("name_ar", "Name (Arabic)", p.name_ar)}
          {inp("name_it", "Name (Italian)", p.name_it)}
          <label className="check wide"><input type="checkbox" name="active" defaultChecked={p.active} /> Show on the website</label>
        </div></div>

        <div className="afs"><h2>Compatible vehicles</h2>
          <p className="note">One vehicle per line: <span className="mono">Make | Model | Year from | Year to | Engine</span>. Matching pads/discs and the Make › Model › Year menus update automatically.</p>
          <textarea className="input mono" name="fitment" rows={8} defaultValue={fitText} placeholder="Toyota | Corolla | 2019 | 2024 | 1.8" />
        </div>

        <div className="afs"><h2>Numbers & cross-reference</h2><div className="ag">
          <div className="field wide"><label htmlFor="oe_numbers">OE numbers (one per line or comma-separated)</label><textarea className="input mono" id="oe_numbers" name="oe_numbers" rows={3} defaultValue={(p.oe_numbers || []).join("\n")} /></div>
          {inp("wva", "WVA number", p.wva)}
          <div className="field wide"><label htmlFor="cross_refs">Competitor numbers (one per line, <span className="mono">Brand: Number</span>)</label><textarea className="input mono" id="cross_refs" name="cross_refs" rows={4} defaultValue={(p.cross_refs || []).map((x) => `${x.brand}: ${x.num}`).join("\n")} /></div>
          {inp("wear_sensor", "Wear sensor part no.", p.wear_sensor)}
          {inp("fitting_kit", "Fitting kit part no.", p.fitting_kit)}
        </div></div>

        <div className="afs"><h2>Specifications</h2>
          <p className="note">Pads use the first group, discs the second. Leave unused fields empty.</p>
          <div className="ag">{[...PAD_SPECS, ...DISC_SPECS.filter((k) => k !== "approval")].map((k) => inp("spec_" + k, (DISC_SPECS.includes(k) && k !== "approval" ? "Disc · " : "Pad · ") + SPEC_LABELS[k], p.specs?.[k]))}</div>
        </div>

        <div className="afs"><h2>Photos & PDFs</h2>
          {(p.photos || []).length > 0 && <div className="thumbs-adm">{p.photos!.map((src) => <label key={src}><img src={src} alt="" /><span><input type="checkbox" name="keep_photo" value={src} defaultChecked /> keep</span></label>)}</div>}
          <div className="field"><label htmlFor="photos">Add photos (JPG, PNG or WebP; the first photo is the main one)</label><input className="input" id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></div>
          <div className="ag">{pdf("datasheet_pdf", "Product datasheet (PDF)")}{pdf("fitting_pdf", "Fitting instructions (PDF)")}{pdf("cert_pdf", "ECE R90 certificate (PDF)")}</div>
        </div>

        <div className="row-acts"><button className="btn btn-red" type="submit">Save product</button><Link className="btn btn-ghost" href="/admin/products">Cancel</Link></div>
      </ActionForm>
      {id !== "new" && (
        <form action={deleteProduct} style={{ marginTop: 28 }}>
          <input type="hidden" name="id" value={id} />
          <p className="note">To take a product off the site but keep it, untick “Show on the website”. Deleting removes it and its vehicles for good.</p>
          <ConfirmButton message="Delete this product permanently?">Delete product</ConfirmButton>
        </form>
      )}
    </Shell>
  );
}
