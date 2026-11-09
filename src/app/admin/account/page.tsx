import { sql } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { Shell, type AdminSP } from "../shell";
import { addAdmin, changePassword, removeAdmin } from "../actions";

export default async function Account({ searchParams }: { searchParams: AdminSP }) {
  const admins = await sql`select id, email, created_at from admins order by id`;
  return (
    <Shell title="Admins & password" sp={await searchParams}>
      <form action={changePassword} className="afs"><h2>Change your password</h2><div className="ag">
        <div className="field"><label htmlFor="current">Current password</label><input className="input" type="password" id="current" name="current" autoComplete="current-password" required /></div>
        <div className="field"><label htmlFor="next">New password (10+ characters)</label><input className="input" type="password" id="next" name="next" autoComplete="new-password" minLength={10} required /></div>
      </div><div><button className="btn btn-red btn-sm" type="submit">Change password</button></div></form>
      <div className="afs"><h2>Admin logins</h2>
        <table className="atable" style={{ minWidth: 0 }}><tbody>{admins.map((a) => (
          <tr key={a.id}><td>{a.email}</td><td style={{ width: 120 }}><form action={removeAdmin}><input type="hidden" name="id" value={a.id} /><ConfirmButton message={`Remove ${a.email}?`} className="btn btn-ghost btn-sm">Remove</ConfirmButton></form></td></tr>
        ))}</tbody></table>
        <form action={addAdmin} className="ag">
          <div className="field"><label htmlFor="email">Email</label><input className="input" type="email" id="email" name="email" required /></div>
          <div className="field"><label htmlFor="password">Temporary password</label><input className="input" type="text" id="password" name="password" minLength={10} required /></div>
          <div style={{ alignSelf: "end" }}><button className="btn btn-dark btn-sm" type="submit">Add admin</button></div>
        </form>
      </div>
    </Shell>
  );
}
