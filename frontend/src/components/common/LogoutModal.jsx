import { useEffect } from "react";
import { motion } from "framer-motion";
import { LogOut } from "lucide-react";

const logoutFiles = import.meta.glob("../../assets/auth/logout-gif.{gif,webp,png,jpg,jpeg}", { eager: true });
const logoutGif = (() => { const v = Object.values(logoutFiles)[0]; return v ? v.default : null; })();

export default function LogoutModal({ busy, onCancel, onConfirm }) {
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onCancel]);

  const words = ["Leaving", "so", "soon?"];
  const glow = "[text-shadow:0_2px_14px_rgba(0,0,0,.95)]";

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onCancel}
      className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#02070f]/85 p-4 backdrop-blur-md [text-shadow:none]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm overflow-hidden rounded-3xl p-[3px] shadow-[0_30px_80px_#000a]"
      >
        <div className="absolute inset-0 grid place-items-center">
          <motion.div
            className="h-[900px] w-[900px] shrink-0 bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#facc15,#22c55e,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f43f5e)]"
            animate={{ rotate: 360 }} transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="relative flex h-[30rem] flex-col justify-between overflow-hidden rounded-[1.35rem] bg-[#07172b] text-center">
          {logoutGif ? (
            <motion.img
              src={logoutGif} alt=""
              initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#1d4a85] to-[#0d2a4d]">
              <motion.div animate={{ x: [0, 10, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} className="text-white/80">
                <LogOut size={72} />
              </motion.div>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/80 via-black/10 to-black/85" />

          <div className="relative px-6 pt-7">
            <h3 className={`flex flex-wrap justify-center gap-x-2 font-display text-3xl font-extrabold !text-white ${glow}`}>
              {words.map((w, i) => (
                <motion.span
                  key={w}
                  initial={{ opacity: 0, y: 24, rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.15, ease: "easeOut" }}
                  className="inline-block"
                >
                  {w}
                </motion.span>
              ))}
            </h3>
            <motion.p
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}
              className={`mt-3 text-base font-semibold leading-relaxed !text-white ${glow}`}
            >
              You will be signed out from this device. Your images stay safe in your gallery.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.95 }}
            className="relative grid grid-cols-2 gap-3 px-6 pb-6"
          >
            <button
              type="button" onClick={onCancel}
              className="rounded-xl border-2 border-white/60 bg-white/25 px-4 py-3 text-base font-bold !text-white backdrop-blur transition hover:bg-white/35"
            >
              Stay
            </button>
            <button
              type="button" onClick={onConfirm} disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-red-300 bg-red-600 px-4 py-3 text-base font-bold !text-white shadow-[0_8px_24px_#dc262688] transition hover:bg-red-500 disabled:opacity-60"
            >
              <LogOut size={16} />{busy ? "Signing out..." : "Log out"}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}