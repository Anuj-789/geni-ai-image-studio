import { useEffect, useState, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Gauge, Timer, Lock } from "lucide-react";
import { getUsageConfig, updateUsageConfig } from "../../services/adminService";
import { errMsg } from "../../services/api";
import Loader from "../../components/common/Loader";

const Scene3D = lazy(() => import("../../components/common/Scene3D"));

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";
const fields = [
  ["dailyLimit", "Daily limit", "Images each user can create per day", 1, 100, Gauge, "from-[#3b82f6] to-[#06b6d4]"],
  ["cooldownSeconds", "Cooldown (seconds)", "Wait time between two generations", 0, 3600, Timer, "from-[#8b5cf6] to-[#ec4899]"],
  ["lockDurationMinutes", "Lock duration (minutes)", "How long a user stays locked after abuse", 1, 60, Lock, "from-[#f59e0b] to-[#f43f5e]"],
];

export default function AdminUsage() {
  const [c, setC] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { getUsageConfig().then((d) => setC(d?.config ?? d)).catch((e) => toast.error(errMsg(e))); }, []);
  if (!c) return <Loader />;

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await updateUsageConfig({ dailyLimit: +c.dailyLimit, cooldownSeconds: +c.cooldownSeconds, lockDurationMinutes: +c.lockDurationMinutes });
      toast.success("Configuration saved");
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <div className="relative max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-xs font-bold tracking-[0.35em] text-accent">ADMIN</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-6xl">Usage <span className="grad-text">config</span></h1>
          <p className="mt-2 text-white/65">Control how much each user can generate.</p>
        </motion.div>

        <form onSubmit={save} className="mt-10 space-y-5">
          {fields.map(([k, l, hint, min, max, I, tone], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
              className="rounded-3xl border border-white/15 bg-white/5 p-5 backdrop-blur"
            >
              <div className="flex items-center gap-4">
                <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${tone} text-white`}><I size={20} /></div>
                <div className="min-w-0 flex-1">
                  <label htmlFor={k} className="font-display text-lg font-semibold">{l}</label>
                  <p className="text-xs text-white/55">{hint}</p>
                </div>
                <input
                  id={k} type="number" min={min} max={max} required
                  className="input !w-28 text-center"
                  value={c[k] ?? ""} onChange={(e) => setC({ ...c, [k]: e.target.value })}
                />
              </div>
              <input
                type="range" min={min} max={max} value={c[k] ?? min}
                onChange={(e) => setC({ ...c, [k]: e.target.value })}
                className="mt-4 w-full accent-[#06b6d4]"
                aria-label={l}
              />
              <div className="flex justify-between text-[11px] text-white/40"><span>{min}</span><span>{max}</span></div>
            </motion.div>
          ))}
          <button className="btn-primary px-8" disabled={busy}>{busy ? "Saving..." : "Save configuration"}</button>
        </form>
      </div>
    </div>
  );
}