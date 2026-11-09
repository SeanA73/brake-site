"use client";
import { useActionState } from "react";
import { importCsv, type ImportState } from "../actions";

export default function ImportForm({ kind, title, help, columns, replaceOption }: { kind: string; title: string; help: string; columns: string; replaceOption?: boolean }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(importCsv, null);
  return (
    <form action={action} className="afs">
      <h2>{title}</h2>
      <p className="note">{help}</p>
      <p className="note">Columns: <span className="mono">{columns}</span></p>
      <input type="hidden" name="kind" value={kind} />
      <div className="row-acts">
        <input className="input" type="file" name="file" accept=".csv,text/csv" required style={{ maxWidth: 360 }} aria-label={`${title} file`} />
        {replaceOption && (
          <select className="input" name="mode" style={{ maxWidth: 330 }} aria-label="Import mode">
            <option value="upsert">Add new and update existing parts</option>
            <option value="replace">Full replace: hide parts not in this file</option>
          </select>
        )}
        <button className="btn btn-red btn-sm" type="submit" disabled={pending}>{pending ? "Importing…" : "Import"}</button>
        <a className="btn btn-ghost btn-sm" href={`/admin/export/${kind}`}>Download current {kind} as CSV</a>
      </div>
      {state?.error && <div className="flash err" role="alert">{state.error}</div>}
      {state?.result && (
        <div className={"flash " + (state.result.ok ? "ok" : "err")} role="status">
          {state.result.ok
            ? <>Done: {state.result.inserted} added, {state.result.updated} updated{state.result.deactivated ? `, ${state.result.deactivated} hidden` : ""}.</>
            : <>Nothing was imported. Fix these rows and try again:</>}
          {state.result.errors.length > 0 && <ul className="mono" style={{ margin: "8px 0 0", paddingInlineStart: 18 }}>{state.result.errors.slice(0, 50).map((e, i) => <li key={i}>{e}</li>)}{state.result.errors.length > 50 && <li>…and {state.result.errors.length - 50} more</li>}</ul>}
        </div>
      )}
    </form>
  );
}
