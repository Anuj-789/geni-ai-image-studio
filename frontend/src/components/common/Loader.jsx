import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function Loader({ text = "Loading", full = false }) {
  return (
    <div className={`${full ? "fixed inset-0 z-[90] bg-[#050d1a]" : "min-h-[60vh]"} grid place-items-center [text-shadow:none]`}>
      <div className="flex flex-col items-center">
        <div className="relative h-20 w-20">
          <motion.div
            className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#facc15,#22c55e,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f43f5e)]"
            animate={{ rotate: 360 }} transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-[4px] grid place-items-center rounded-full bg-[#07172b]">
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} className="text-accent">
              <Sparkles size={26} />
            </motion.div>
          </div>
        </div>

        <p className="mt-5 flex items-center text-base font-semibold text-white/90">
          {text}
          {[0, 1, 2].map((d) => (
            <motion.span
              key={d}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.2, delay: d * 0.2, repeat: Infinity }}
              className="ml-0.5 text-accent"
            >
              .
            </motion.span>
          ))}
        </p>
      </div>
    </div>
  );
}