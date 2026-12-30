import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "../components/common/AuthShell";
import OtpInput from "../components/common/OtpInput";
import { verifyEmail, resendCode } from "../services/authService";
import { errMsg } from "../services/api";

export default function VerifyEmail() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const email = sp.get("email") || "";
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(60);

  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const submit = async (e) => {
    e.preventDefault();
    if (code.length < 8) return toast.error("Enter the 6-digit code");
    setBusy(true);
    try { await verifyEmail({ email, code }); toast.success("Email verified! Please log in."); nav("/login"); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const resend = async () => {
    try { await resendCode({ email }); toast.success("New code sent"); setWait(60); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <AuthShell title="Verify your email" sub={`We sent a 8-digit code to ${email || "your email"}.`}>
      <form onSubmit={submit} className="space-y-6">
      <OtpInput length={8} value={code} onChange={setCode} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Verifying..." : "Verify email"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {wait > 0 ? `Resend code in ${wait}s` : <button onClick={resend} className="text-accent hover:underline">Resend code</button>}
      </p>
      <p className="mt-3 text-center text-sm"><Link to="/login" className="text-muted hover:text-ink">Back to login</Link></p>
    </AuthShell>
  );
}
