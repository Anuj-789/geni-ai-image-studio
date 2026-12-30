import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const L1 = "Create Powerful AI Art &";
const L2 = "Images in Seconds";

function useTyping(a, b, speed = 55) {
  const [n, setN] = useState(0);
  const total = a.length + b.length;
  useEffect(() => {
    if (n >= total) return;
    const t = setTimeout(() => setN(n + 1), n === 0 ? 400 : speed);
    return () => clearTimeout(t);
  }, [n, total, speed]);
  return { t1: a.slice(0, n), t2: b.slice(0, Math.max(0, n - a.length)), done: n >= total, onFirst: n <= a.length };
}

const stars = [
  "left-[8%] top-[18%] text-2xl", "left-[22%] top-[55%] text-sm", "right-[10%] top-[14%] text-3xl",
  "right-[26%] top-[60%] text-base", "left-[45%] top-[6%] text-xs",
];

export default function Hero() {
  const { token } = useAuth();
  const { t1, t2, done, onFirst } = useTyping(L1, L2);
  const caret = <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] animate-pulse bg-accent" />;

  return (
    <section className="relative overflow-hidden px-5 pb-2 pt-10 text-center sm:pt-16">
      <div className="pointer-events-none absolute inset-0 grid-bg" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-primary/30 blur-[120px]" />
      {stars.map((s, i) => (
        <motion.span key={i} className={`pointer-events-none absolute text-accent/40 ${s}`}
          animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.3, 1] }} transition={{ duration: 3 + i, repeat: Infinity }}>✦</motion.span>
      ))}

      <div className="relative mx-auto max-w-4xl">
        <h1 aria-label={`${L1} ${L2}`} className="relative font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
          <span aria-hidden className="invisible block">{L1}<br />{L2}</span>
          <span aria-hidden className="absolute inset-0 block">
            {t1}{onFirst && !done && caret}
            <br />
            <span className="grad-text">{t2}</span>{(!onFirst || done) && caret}
          </span>
        </h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.2 }}
          className="mx-auto mt-6 max-w-xl text-sm text-muted sm:text-base">
          Unleash your creativity with AI-powered image generation. Instantly create stunning, high-quality art and visuals in just seconds, with 8 free images every day.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.5 }} className="mt-8">
          <Link to={token ? "/create" : "/register"}
            className="inline-flex items-center gap-2 rounded-full border border-accent/60 bg-primary/10 px-9 py-3 text-sm font-semibold shadow-[0_0_30px_#398bfa55] transition hover:-translate-y-0.5 hover:bg-primary/25 hover:shadow-[0_0_40px_#67e8f988]">
            Generate <Sparkles size={16} className="text-accent" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}