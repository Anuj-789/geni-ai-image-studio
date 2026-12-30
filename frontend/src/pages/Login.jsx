import { useState } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "../components/common/AuthShell";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(f.email.trim(), f.password);
      toast.success("Welcome back!");
nav(u?.role === "admin" ? "/admin" : (loc.state?.from?.pathname || "/dashboard"), { replace: true });
    } catch (err) {
      const m = errMsg(err);
      toast.error(m);
      if (/verif/i.test(m)) nav(`/verify-email?email=${encodeURIComponent(f.email)}`);
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" sub="Log in to continue creating.">
      {sp.get("expired") && <p className="mb-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">Your session expired. Please log in again.</p>}
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" required className="input" placeholder="••••••••" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <div className="text-right"><Link to="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New to Gen-i? <Link to="/register" className="text-accent hover:underline">Create account</Link></p>
    </AuthShell>
  );
}
