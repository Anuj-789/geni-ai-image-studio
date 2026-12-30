import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "../components/common/AuthShell";
import { forgotPassword } from "../services/authService";
import { errMsg } from "../services/api";

export default function ForgotPassword() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await forgotPassword({ email: email.trim() }); toast.success("If the account exists, a code was emailed."); nav(`/reset-password?email=${encodeURIComponent(email.trim())}`); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Forgot password?" sub="Enter your email and we will send an 8-character reset code.">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Sending..." : "Send reset code"}</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="text-accent hover:underline">Back to login</Link></p>
    </AuthShell>
  );
}
