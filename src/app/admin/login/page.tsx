import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { getConfig } from "@/lib/config";
import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const { err } = await searchParams;
  const CONFIG = await getConfig();
  return (
    <div className="login">
      <form action={login} className="card" style={{ display: "grid", gap: 16 }}>
        <div className="login-logo"><Logo brand={CONFIG.brand} src={CONFIG.logo} /><span>Admin</span></div>
        {err && <div className="flash err" role="alert" style={{ margin: 0 }}>{err}</div>}
        <div className="field"><label htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="username" required /></div>
        <div className="field"><label htmlFor="password">Password</label><input className="input" id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <button className="btn btn-red" type="submit">Sign in</button>
      </form>
    </div>
  );
}
