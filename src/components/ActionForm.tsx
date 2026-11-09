"use client";
import { useState, useTransition } from "react";

/* Submits a server action without clearing the form, so a validation error never loses what the admin typed. */
export default function ActionForm({ action, children, className }: {
  action: (fd: FormData) => Promise<{ error?: string } | void>; children: React.ReactNode; className?: string;
}) {
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <form className={className} aria-busy={pending} onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      start(async () => {
        const r = await action(fd);
        if (r && r.error) { setErr(r.error); window.scrollTo({ top: 0, behavior: "smooth" }); }
      });
    }}>
      {err && <div className="flash err" role="alert">{err}</div>}
      <fieldset disabled={pending} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>{children}</fieldset>
    </form>
  );
}
