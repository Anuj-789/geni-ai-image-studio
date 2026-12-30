import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "../components/common/AuthShell";
import { resetPassword } from "../services/authService";
import { errMsg } from "../services/api";

export default function ResetPassword() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState({ email: sp.get("email") || "", code: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await resetPassword({ ...f, email: f.email.trim() }); toast.success("Password updated. Please log in."); nav("/login"); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Reset password" sub="Enter the code from your email and choose a new password.">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={f.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="c">Reset code (8 characters)</label><input id="c" required maxLength={8} className="input tracking-[0.3em]" value={f.code} onChange={set("code")} /></div>
        <div><label className="label" htmlFor="p">New password</label><input id="p" type="password" required className="input" value={f.newPassword} onChange={set("newPassword")} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Updating..." : "Reset password"}</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="text-accent hover:underline">Back to login</Link></p>
    </AuthShell>
  );
}
