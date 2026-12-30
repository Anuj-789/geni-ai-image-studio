import { useEffect, useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Flower2, Box, Smile, Zap, Wand2, Droplets, Film, Brush, Circle, Sparkles, Palette, Lightbulb, Layers, Shuffle } from "lucide-react";
import { getStyles } from "../services/imageService";
import { toList } from "../services/api";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const fallback = ["realistic", "anime", "3d-art", "cartoon", "cyberpunk", "fantasy", "watercolor", "cinematic", "oil-painting", "minimalist"].map((s) => ({ id: s, name: s.replace("-", " ") }));

const key = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, "");
const files = import.meta.glob("../assets/styles/*.{webp,jpg,jpeg,png,avif}", { eager: true });
const imgMap = Object.fromEntries(
  Object.entries(files).map(([p, m]) => [key(p.split("/").pop().replace(/\.[^.]+$/, "")), m.default])
);

const grad = {
  realistic: "from-slate-300 via-stone-500 to-stone-800",
  anime: "from-pink-400 via-fuchsia-500 to-violet-600",
  "3d-art": "from-sky-400 via-blue-500 to-indigo-700",
  cartoon: "from-yellow-300 via-orange-400 to-red-500",
  cyberpunk: "from-fuchsia-500 via-purple-600 to-cyan-400",
  fantasy: "from-violet-500 via-indigo-500 to-emerald-400",
  watercolor: "from-teal-300 via-sky-300 to-rose-300",
  cinematic: "from-amber-400 via-orange-700 to-slate-900",
  "oil-painting": "from-orange-400 via-amber-700 to-stone-900",
  minimalist: "from-zinc-100 via-zinc-400 to-zinc-600",
};
const icons = {
  realistic: Camera, anime: Flower2, "3d-art": Box, cartoon: Smile, cyberpunk: Zap,
  fantasy: Wand2, watercolor: Droplets, cinematic: Film, "oil-painting": Brush, minimalist: Circle,
};
const tagline = {
  realistic: "Photo-real detail",
  anime: "Bold lines, vivid color",
  "3d-art": "Depth and polished render",
  cartoon: "Playful and bright",
  cyberpunk: "Neon-soaked future",
  fantasy: "Magic and myth",
  watercolor: "Soft washes of color",
  cinematic: "Film-grade drama",
  "oil-painting": "Rich classic brushwork",
  minimalist: "Clean and simple",
};

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";

function Art({ id }) {
  const Icon = icons[id] ?? Sparkles;
  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${grad[id] ?? "from-[#2465c9] to-[#06b6d4]"}`}>
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,.35)_1px,transparent_1px)] [background-size:14px_14px]" />
      <motion.div
        className="absolute -right-6 -top-6 text-white/25"
        animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Icon size={150} strokeWidth={1.2} />
      </motion.div>
    </div>
  );
}

function StyleCard({ s, i, onPick }) {
  const src = imgMap[key(s.id)];
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.button
      type="button"
      onClick={onPick}
      onMouseMove={move}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: "easeOut" }}
      whileTap={{ scale: 0.98 }}
      className="group relative h-56 overflow-hidden rounded-3xl border border-white/15 text-left shadow-lg transition duration-500 hover:-translate-y-2 hover:border-accent/70 hover:shadow-[0_24px_60px_#398bfa40] focus-visible:border-accent sm:h-72"
    >
      <Art id={s.id} />

      {showImg && (
        <>
          {!loaded && <div className="skeleton absolute inset-0" />}
          <img
            src={src}
            alt={s.name}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        </>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/40 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100"
        style={{ background: "radial-gradient(220px circle at var(--mx,50%) var(--my,50%), rgba(103,232,249,.22), transparent 60%)" }}
      />
      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 group-hover:translate-x-[300%]" />

      <span className="absolute left-4 top-4 font-display text-xs tracking-[0.3em] text-white/70">{String(i + 1).padStart(2, "0")}</span>

      <div className="absolute inset-x-5 bottom-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold capitalize sm:text-2xl">{s.name}</h3>
            <p className="mt-1 translate-y-1 text-xs text-white/70 transition duration-500 group-hover:translate-y-0 group-hover:text-white">{tagline[s.id] ?? "Pick this look"}</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-accent backdrop-blur transition duration-500 group-hover:translate-x-0 group-hover:border-accent group-hover:bg-accent group-hover:text-[#050d1a] sm:translate-x-2">
            <ArrowRight size={18} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}
const tips = [
  [Palette, "Match style to subject", "Anime suits characters, Realistic suits portraits and products, Cinematic suits landscapes."],
  [Lightbulb, "Add lighting words", "Words like golden hour, neon glow or soft studio light change the whole mood."],
  [Layers, "Compare two styles", "Use the same prompt in two different styles and keep the one you like more."],
];

function ExploreFooter({ styles }) {
  const nav = useNavigate();
  const surprise = () => {
    const s = styles[Math.floor(Math.random() * styles.length)];
    nav(`/create?mode=explore&style=${s.id}`);
  };
  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8 }}
      className="relative mt-24"
    >
      <p className="text-xs font-bold tracking-[0.35em] text-accent">STYLE TIPS</p>
      <h2 className="mt-2 font-display text-3xl font-bold sm:text-5xl">Get more out of <span className="grad-text">every look.</span></h2>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {tips.map(([I, t, d], i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.12 }}
            className="group rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur transition duration-500 hover:-translate-y-1 hover:border-accent/60"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent transition duration-500 group-hover:rotate-6 group-hover:scale-110"><I size={20} /></div>
            <h3 className="mt-4 font-display text-lg font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-white/65">{d}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-5 border-y border-white/15 py-8 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-display text-xl font-semibold sm:text-2xl">Can't decide?</p>
          <p className="text-sm text-white/65">Let us pick a random style and take you straight to Create.</p>
        </div>
        <button type="button" onClick={surprise} className="btn-primary shrink-0">
          <Shuffle size={16} /> Surprise me
        </button>
      </div>

      <p className="mt-6 pb-2 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
      </p>
    </motion.footer>
  );
}
export default function ExploreStyles() {
  const nav = useNavigate();
  const [styles, setStyles] = useState(fallback);

  useEffect(() => {
    getStyles().then((d) => {
      const l = toList(d, ["styles"])
        .map((s) => (typeof s === "string" ? { id: s, name: s.replace("-", " ") } : { id: s.id ?? s.slug ?? s.value ?? s.key, name: s.name ?? s.label ?? s.id }))
        .filter((s) => s.id);
      if (l.length) setStyles(l);
    }).catch(() => {});
  }, []);

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">EXPLORE</p>
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-6xl">Explore <span className="grad-text">styles</span></h1>
        <p className="mt-2 max-w-xl text-white/65">Pick a look, then add your prompt.</p>
      </motion.div>

      <div className="relative mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {styles.map((s, i) => (
          <StyleCard key={s.id} s={s} i={i} onPick={() => nav(`/create?mode=explore&style=${s.id}`)} />
        ))}
      </div>

      <ExploreFooter styles={styles} />
    </div>
  );
}