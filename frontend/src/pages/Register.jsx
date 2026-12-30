import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "../components/common/AuthShell";
import { register } from "../services/authService";
import { errMsg } from "../services/api";

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pw = f.password;
  const rules = [[pw.length >= 8, "8+ characters"], [/[A-Z]/.test(pw), "Uppercase"], [/[a-z]/.test(pw), "Lowercase"], [/\d/.test(pw), "Number"]];

  const submit = async (e) => {
    e.preventDefault();
    if (rules.some(([ok]) => !ok)) return toast.error("Please use a stronger password");
    setBusy(true);
    try {
      await register({ ...f, email: f.email.trim() });
      toast.success("Account created. Check your email for the code.");
      nav(`/verify-email?email=${encodeURIComponent(f.email.trim())}`);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" sub="Get 8 free AI images every day.">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="n">Full name</label><input id="n" required minLength={2} maxLength={50} className="input" placeholder="Your name" value={f.name} onChange={set("name")} /></div>
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" placeholder="you@example.com" value={f.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" required className="input" placeholder="Create a strong password" value={f.password} onChange={set("password")} />
          <div className="mt-2 flex flex-wrap gap-2">{rules.map(([ok, t]) => <span key={t} className={`rounded-full px-2.5 py-1 text-xs ${ok ? "bg-success/15 text-success" : "bg-white/5 text-muted"}`}>{t}</span>)}</div>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link to="/login" className="text-accent hover:underline">Login</Link></p>
    </AuthShell>
  );
}
