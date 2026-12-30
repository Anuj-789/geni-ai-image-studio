import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Images, Heart, Gauge, ArrowRight, Palette, Wand2, Zap, Lightbulb } from "lucide-react";
import { motion, animate } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { getMyImages, getUsage, getFavorites } from "../services/imageService";
import { toList } from "../services/api";
import { usageNums } from "../components/common/AppLayout";
import ImageCard from "../components/common/ImageCard";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay: i * 0.08 },
});

const styleChips = [
  ["realistic", "Realistic"], ["anime", "Anime"], ["3d-art", "3D Art"], ["cartoon", "Cartoon"], ["cyberpunk", "Cyberpunk"],
  ["fantasy", "Fantasy"], ["watercolor", "Watercolor"], ["cinematic", "Cinematic"], ["oil-painting", "Oil Painting"], ["minimalist", "Minimalist"],
];

const actions = [
  [Wand2, "Create image", "Turn an idea into art", "/create", "from-[#2465c9] to-[#06b6d4]"],
  [Palette, "Explore styles", "10 looks to try", "/explore", "from-[#7c3aed] to-[#3b82f6]"],
  [Images, "My gallery", "Everything you made", "/gallery", "from-[#0ea5e9] to-[#14b8a6]"],
  [Heart, "Favorites", "Your best images", "/favorites", "from-[#ec4899] to-[#f97316]"],
];

const tips = [
  "Add lighting words like “golden hour” or “neon glow” for richer images.",
  "Mention the mood and the camera angle to get more cinematic results.",
  "Try the same prompt in two different styles and compare the results.",
  "Short, clear prompts often work better than very long ones.",
];

function CountUp({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(to) || 0, { duration: 1.1, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return <>{v}</>;
}

function Ring({ pct }) {
  const r = 30, c = 2 * Math.PI * r;
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
      <defs>
        <linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2465c9" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
      </defs>
      <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" />
      <motion.circle
        cx="38" cy="38" r={r} fill="none" stroke="url(#ringG)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct / 100) }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
    </svg>
  );
}

function useLoopTyping(text, type = 70, del = 35, hold = 2200, gap = 500) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0, dir = 1, timer, dead = false;
    const tick = () => {
      if (dead) return;
      i += dir;
      setN(i);
      let wait = dir === 1 ? type : del;
      if (dir === 1 && i >= text.length) { dir = -1; wait = hold; }
      else if (dir === -1 && i <= 0) { dir = 1; wait = gap; }
      timer = setTimeout(tick, wait);
    };
    timer = setTimeout(tick, 400);
    return () => { dead = true; clearTimeout(timer); };
  }, [text, type, del, hold, gap]);
  return text.slice(0, n);
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [imgs, setImgs] = useState(null);
  const [total, setTotal] = useState(0);
  const [favs, setFavs] = useState(0);
  const [usage, setUsage] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [tip] = useState(() => tips[Math.floor(Math.random() * tips.length)]);

  useEffect(() => {
    getMyImages(1, 4).then((r) => {
      setImgs(toList(r.data ?? r));
      const p = r.pagination ?? r.data?.pagination;
      setTotal(p?.total ?? p?.totalItems ?? toList(r.data ?? r).length);
    }).catch(() => setImgs([]));
    getFavorites().then((r) => { const p = r.pagination ?? r.data?.pagination; setFavs(p?.total ?? toList(r.data ?? r).length); }).catch(() => {});
    getUsage().then(setUsage).catch(() => {});
  }, []);

  const { used, remaining, limit } = usageNums(usage);
  const pct = limit ? (remaining / limit) * 100 : 0;
  const h = new Date().getHours();
  const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const first = user?.name?.split(" ")[0] ?? "there";

  const lead = `Hi ${first}, `;
  const full = `${lead}what will you create today?`;
  const typed = useLoopTyping(full);
  const partA = typed.slice(0, lead.length);
  const partB = typed.slice(lead.length);

  const go = (e) => {
    e.preventDefault();
    navigate(prompt.trim() ? `/create?prompt=${encodeURIComponent(prompt.trim())}` : "/create");
  };

  const stats = [
    [Images, "Total images", total, "from-[#2465c9] to-[#06b6d4]"],
    [Heart, "Favorites", favs, "from-[#ec4899] to-[#f97316]"],
    [Zap, "Used today", used, "from-[#7c3aed] to-[#3b82f6]"],
  ];

  return (
    <div className="relative">
      <Suspense fallback={null}><Scene3D /></Suspense>

      <section className="relative max-w-3xl pb-4 pt-4 [text-shadow:0_2px_24px_rgba(0,0,0,.65)] sm:pt-8">
        <motion.p {...fade(0)} className="text-xs font-bold tracking-[0.2em] text-accent">{hello.toUpperCase()}</motion.p>

        <h1 className="mt-2 grid font-display text-3xl font-bold leading-tight sm:text-5xl">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1">{full}</span>
          <span className="col-start-1 row-start-1">
            {partA}
            <span className="grad-text">{partB}</span>
            <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] animate-pulse bg-accent" />
          </span>
        </h1>

        <motion.form {...fade(2)} onSubmit={go} className="mt-6 flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur sm:flex-row sm:items-center sm:rounded-full">
          <div className="flex flex-1 items-center gap-3 px-3">
            <Sparkles size={18} className="shrink-0 text-accent" />
            <input
              value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your idea... a neon city in the rain"
              className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-white/40"
            />
          </div>
          <button className="btn-primary justify-center sm:rounded-full">Generate <ArrowRight size={16} /></button>
        </motion.form>

        <motion.div {...fade(3)} className="mt-4 flex flex-wrap gap-2">
          {styleChips.map(([id, name]) => (
            <Link key={id} to={`/create?style=${id}`} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 backdrop-blur transition hover:border-accent hover:bg-white/15 hover:text-white">
              {name}
            </Link>
          ))}
        </motion.div>
      </section>

      <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([I, l, v, g], i) => (
          <motion.div key={l} {...fade(i + 1)} className="card group relative overflow-hidden p-4 transition duration-500 hover:-translate-y-1 hover:border-accent/50 sm:p-5">
            <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${g} shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
              <I size={18} />
            </div>
            <p className="mt-4 font-display text-3xl font-semibold"><CountUp to={v} /></p>
            <p className="text-xs text-muted">{l}</p>
          </motion.div>
        ))}

        <motion.div {...fade(4)} className="card relative flex items-center justify-between gap-3 overflow-hidden p-4 transition duration-500 hover:-translate-y-1 hover:border-accent/50 sm:p-5">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-muted"><Gauge size={14} className="text-accent" /> Left today</div>
            <p className="mt-3 font-display text-3xl font-semibold">{remaining}<span className="text-base text-muted">/{limit}</span></p>
            <p className="text-[11px] text-muted">Resets midnight IST</p>
          </div>
          <div className="relative grid place-items-center">
            <Ring pct={pct} />
            <span className="absolute text-xs font-semibold">{Math.round(pct)}%</span>
          </div>
        </motion.div>
      </div>

      <div className="relative mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map(([I, t, d, to, g], i) => (
          <motion.div key={t} {...fade(i + 5)}>
            <Link to={to} className="card group relative flex items-center gap-4 overflow-hidden p-4 transition duration-500 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_18px_45px_#398bfa40]">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${g} shadow-lg transition duration-500 group-hover:scale-110 group-hover:-rotate-6`}>
                <I size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold">{t}</p>
                <p className="truncate text-xs text-muted">{d}</p>
              </div>
              <ArrowRight size={16} className="text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-accent" />
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="relative mb-4 mt-12 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-accent">RECENT</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Your latest creations</h2>
        </div>
        <Link to="/gallery" className="group inline-flex items-center gap-1 text-sm text-accent">
          View all <ArrowRight size={14} className="transition group-hover:translate-x-1" />
        </Link>
      </div>

      {imgs === null ? (
        <div className="relative grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-square" />)}</div>
      ) : imgs.length === 0 ? (
        <Empty />
      ) : (
        <div className="relative grid grid-cols-2 gap-4 lg:grid-cols-4">
          {imgs.map((im, i) => (
            <motion.div key={im._id} {...fade(i)}><ImageCard img={im} /></motion.div>
          ))}
        </div>
      )}

      <motion.div {...fade(2)} className="card relative mt-10 flex items-start gap-4 border-accent/20 bg-gradient-to-r from-primary/10 to-accent/5 p-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent"><Lightbulb size={20} /></div>
        <div>
          <p className="text-xs font-bold tracking-widest text-accent">PRO TIP</p>
          <p className="mt-1 text-sm text-muted">{tip}</p>
        </div>
      </motion.div>

      <DashFooter />
    </div>
  );
}

function DashFooter() {
  const names = ["Realistic", "Anime", "3D Art", "Cartoon", "Cyberpunk", "Fantasy", "Watercolor", "Cinematic", "Oil Painting", "Minimalist"];
  const row = [...names, ...names];
  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8 }}
      className="relative mt-16 overflow-hidden p-8 text-center [text-shadow:0_2px_24px_rgba(0,0,0,.65)] sm:p-14"
    >
      <h2 className="relative font-display text-3xl font-bold sm:text-5xl">
        Your next idea is <span className="grad-text">one prompt away.</span>
      </h2>
      <p className="relative mx-auto mt-3 max-w-md text-muted">Pick a style, describe it, and watch it come to life.</p>
      <Link to="/create" className="btn-primary relative mt-7">Start creating <ArrowRight size={16} /></Link>

      <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-3">
          {row.map((n, i) => (
            <span key={i} className="whitespace-nowrap rounded-full border border-line bg-white/5 px-4 py-1.5 text-xs text-muted"><span className="mr-2 text-accent">✦</span>{n}</span>
          ))}
        </div>
      </div>

      <nav className="relative mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
        {[["Create", "/create"], ["Explore Styles", "/explore"], ["Gallery", "/gallery"], ["Favorites", "/favorites"], ["Profile", "/profile"]].map(([l, to]) => (
          <Link key={to} to={to} className="transition hover:text-accent">{l}</Link>
        ))}
      </nav>
      <p className="relative mt-8 border-t border-line pt-5 text-xs text-muted">
        © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
      </p>
    </motion.footer>
  );
}

export function Empty({ text = "No images yet. Create your first one!" }) {
  return (
    <div className="card relative grid place-items-center overflow-hidden border-dashed px-6 py-14 text-center">
      <div className="absolute h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
      <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-deep to-[#06b6d4] shadow-lg">
        <Sparkles />
      </div>
      <p className="relative mt-4 text-muted">{text}</p>
      <Link to="/create" className="btn-primary relative mt-5">Create image</Link>
    </div>
  );
}