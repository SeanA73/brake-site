import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { Shell, fmt, type AdminSP } from "../../shell";
import { setSubmissionStatus, deleteSubmission } from "../../actions";

const LABEL: Record<string, string> = { name: "Name", company: "Company", email: "Email", phone: "Phone / WhatsApp", country: "Country", business_type: "Business type", message: "Message", lang: "Language" };

export default async function Submission({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSP }) {
  const { id } = await params;
  const r = (await sql`select * from submissions where id = ${Number(id)}`)[0];
  if (!r) notFound();
  const data = r.data as Record<string, string>;
  return (
    <Shell title={`${r.kind === "quote" ? "Quote request" : "Distributor application"} #${r.id}`} sub={fmt(r.created_at) + (r.emailed ? " · emailed to sales" : " · not emailed (check SMTP settings)")} sp={await searchParams}
      actions={<a className="btn btn-red btn-sm" href={`mailto:${r.email}?subject=${encodeURIComponent("Re: your inquiry")}`}>Reply by email</a>}>
      <div className="afs">
        <table className="atable" style={{ minWidth: 0 }}><tbody>
          {Object.keys(LABEL).filter((k) => data[k]).map((k) => <tr key={k}><th style={{ width: 200 }}>{LABEL[k]}</th><td style={{ whiteSpace: "pre-wrap" }}>{data[k]}</td></tr>)}
        </tbody></table>
      </div>
      <div className="row-acts">
        <form action={setSubmissionStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={r.status === "new" ? "handled" : "new"} />
          <button className="btn btn-dark btn-sm" type="submit">{r.status === "new" ? "Mark as handled" : "Mark as new"}</button></form>
        <Link className="btn btn-ghost btn-sm" href="/admin/submissions">Back to list</Link>
        <form action={deleteSubmission}><input type="hidden" name="id" value={id} /><ConfirmButton message="Delete this inquiry?">Delete</ConfirmButton></form>
      </div>
    </Shell>
  );
}
