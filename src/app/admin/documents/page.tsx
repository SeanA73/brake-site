import { DOCS, docUrl } from "@/lib/files";
import ConfirmButton from "@/components/ConfirmButton";
import { Shell, type AdminSP } from "../shell";
import { uploadDoc, deleteDoc } from "../actions";

export default async function Documents({ searchParams }: { searchParams: AdminSP }) {
  return (
    <Shell title="Documents (PDF)" sub="The catalogue, certificates and mechanic guides linked from the website. Links only appear once a file is uploaded." sp={await searchParams}>
      <div className="tbl-wrap"><table className="atable">
        <thead><tr><th>Document</th><th>Current file</th><th>Upload new PDF</th><th></th></tr></thead>
        <tbody>{DOCS.map((d) => { const url = docUrl(d.key); return (
          <tr key={d.key}><td><b>{d.label}</b></td><td>{url ? <a href={url} target="_blank" rel="noopener">View</a> : <span className="pill-s off">missing</span>}</td>
            <td><form action={uploadDoc} encType="multipart/form-data" className="row-acts"><input type="hidden" name="key" value={d.key} /><input className="input" type="file" name="file" accept="application/pdf" required style={{ maxWidth: 260 }} aria-label={`${d.label} PDF`} /><button className="btn btn-dark btn-sm" type="submit">Upload</button></form></td>
            <td>{url && <form action={deleteDoc}><input type="hidden" name="key" value={d.key} /><ConfirmButton message="Remove this document?" className="btn btn-ghost btn-sm">Remove</ConfirmButton></form>}</td></tr>
        ); })}</tbody>
      </table></div>
    </Shell>
  );
}
