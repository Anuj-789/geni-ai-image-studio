import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Sparkles, Download, Heart, RefreshCw, ExternalLink, Lock, ChevronDown, Check, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { getStyles, getUsage, textToImage, exploreStyles, setFavorite } from "../services/imageService";
import { errMsg, toList } from "../services/api";
import { usageNums } from "../components/common/AppLayout";
import { download } from "../components/common/ImageCard";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const MAX = 1000;
const ideas = ["A futuristic city at sunset", "A cute robot in a garden", "A dragon above snowy mountains"];
const fallbackStyles = ["realistic", "anime", "3d-art", "cartoon", "cyberpunk", "fantasy", "watercolor", "cinematic", "oil-painting", "minimalist"].map((s) => ({ id: s, name: s.replace("-", " ") }));
const norm = (s) => (typeof s === "string" ? { id: s, name: s.replace("-", " ") } : { id: s.id ?? s.slug ?? s.value ?? s.key, name: s.name ?? s.label ?? s.id });

const swatch = {
  realistic: "from-slate-300 to-stone-600",
  anime: "from-pink-400 to-violet-500",
  "3d-art": "from-sky-400 to-indigo-600",
  cartoon: "from-yellow-300 to-orange-500",
  cyberpunk: "from-fuchsia-500 to-cyan-400",
  fantasy: "from-violet-500 to-emerald-400",
  watercolor: "from-teal-300 to-rose-300",
  cinematic: "from-amber-400 to-slate-700",
  "oil-painting": "from-orange-400 to-amber-800",
  minimalist: "from-zinc-200 to-zinc-500",
};
const dot = (id) => swatch[id] ?? "from-[#2465c9] to-[#06b6d4]";

const ratios = [
  { id: "1:1", label: "Square", w: 18, h: 18, ok: true },
  { id: "16:9", label: "Landscape", w: 24, h: 14, ok: false },
  { id: "9:16", label: "Portrait", w: 14, h: 24, ok: false },
  { id: "4:3", label: "Classic", w: 22, h: 17, ok: false },
];

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";

const stars = Array.from({ length: 26 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 97.13 + n * 31.7) * 10000; return x - Math.floor(x); };
  return { l: r(1) * 100, t: r(2) * 100, s: 2 + r(3) * 3.5, d: r(4) * 3, u: 1.8 + r(5) * 2.5, plus: i % 6 === 0 };
});

function StarField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) =>
        s.plus ? (
          <motion.span
            key={i}
            className="absolute text-accent"
            style={{ left: `${s.l}%`, top: `${s.t}%`, fontSize: 10 + s.s * 2 }}
            animate={{ opacity: [0.1, 1, 0.1], scale: [0.6, 1.3, 0.6], rotate: [0, 90, 180] }}
            transition={{ duration: s.u + 1, delay: s.d, repeat: Infinity, ease: "easeInOut" }}
          >
            ✦
          </motion.span>
        ) : (
          <motion.span
            key={i}
            className="absolute rounded-full bg-white"
            style={{ left: `${s.l}%`, top: `${s.t}%`, width: s.s, height: s.s, boxShadow: "0 0 8px 2px rgba(103,232,249,.7)" }}
            animate={{ opacity: [0.1, 1, 0.1], scale: [0.5, 1.3, 0.5] }}
            transition={{ duration: s.u, delay: s.d, repeat: Infinity, ease: "easeInOut" }}
          />
        )
      )}
    </div>
  );
}

function Placeholder() {
  return (
    <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center">
      <StarField />
      <div className="relative px-6 text-center">
        <div className="relative mx-auto mb-5 grid h-20 w-20 place-items-center">
          {[0, 1].map((i) => (
            <motion.span
              key={i}
              className="absolute inset-0 rounded-full border border-accent/60"
              animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
              transition={{ duration: 2.6, delay: i * 1.3, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
          <motion.div
            className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-deep to-[#06b6d4] shadow-[0_0_40px_#06b6d466]"
            animate={{ y: [0, -6, 0], rotate: [0, 4, -4, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles />
          </motion.div>
        </div>
        <h3 className="font-display text-lg font-semibold">Your image appears here</h3>
        <p className="mt-1 text-sm text-muted">Write a prompt and press Generate.</p>
      </div>
    </motion.div>
  );
}

function Picker({ label, current, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const timer = useRef();
  const canHover = () => typeof window !== "undefined" && window.matchMedia?.("(hover: hover)").matches;

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      clearTimeout(timer.current);
    };
  }, []);

  const enter = () => { if (canHover()) { clearTimeout(timer.current); setOpen(true); } };
  const leave = () => { if (canHover()) timer.current = setTimeout(() => setOpen(false), 180); };

  return (
    <div ref={ref} className={`relative ${open ? "z-40" : "z-10"}`} onMouseEnter={enter} onMouseLeave={leave}>
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-white/60">{label}</p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => (canHover() ? true : !o))}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-white/5 px-4 py-3 text-left text-sm backdrop-blur transition ${open ? "border-accent" : "border-white/15 hover:border-accent/60"}`}
      >
        <span className="flex min-w-0 items-center gap-3 capitalize">{current}</span>
        <ChevronDown size={16} className={`shrink-0 text-accent transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl border border-white/15 bg-[#07172b]/95 p-2 shadow-2xl backdrop-blur-xl"
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GenFooter() {
  const names = ["Realistic", "Anime", "3D Art", "Cartoon", "Cyberpunk", "Fantasy", "Watercolor", "Cinematic", "Oil Painting", "Minimalist"];
  const row = [...names, ...names];
  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8 }}
      className="relative mt-24 p-4 text-center sm:p-10"
    >
      <h2 className="relative font-display text-3xl font-bold sm:text-5xl">
        Your next idea is <span className="grad-text">one prompt away.</span>
      </h2>
      <p className="relative mx-auto mt-3 max-w-md text-muted">Pick a style, describe it, and watch it come to life.</p>
      <Link to="/dashboard" className="btn-primary relative mt-7">Back to dashboard <ArrowRight size={16} /></Link>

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

export default function Generate() {
  const [sp] = useSearchParams();
  const [styles, setStyles] = useState(fallbackStyles);
  const [style, setStyle] = useState(sp.get("style") || "realistic");
  const [ratio, setRatio] = useState("1:1");
  const [prompt, setPrompt] = useState(sp.get("prompt") || "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [cool, setCool] = useState(0);
  const [usage, setUsage] = useState(null);

  const refresh = () => { getUsage().then(setUsage).catch(() => {}); window.dispatchEvent(new Event("usage:refresh")); };
  useEffect(() => {
    getStyles().then((d) => { const l = toList(d, ["styles"]).map(norm).filter((s) => s.id); if (l.length) setStyles(l); }).catch(() => {});
    refresh();
  }, []); // eslint-disable-line
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); }, [cool]);

  const { remaining } = usageNums(usage);
  const out = usage && remaining <= 0;
  const disabled = busy || !prompt.trim() || cool > 0 || out;
  const curStyle = styles.find((s) => s.id === style) ?? { id: style, name: style.replace("-", " ") };
  const curRatio = ratios.find((r) => r.id === ratio) ?? ratios[0];

  const generate = async () => {
    setBusy(true); setError(""); setResult(null);
    try {
      const body = { prompt: prompt.trim(), style, aspectRatio: ratio };
      const d = await (sp.get("mode") === "explore" ? exploreStyles(body) : textToImage(body));
      const img = d?.image ?? d?.data?.image ?? d?.data ?? d;
      const id = img?._id ?? img?.id ?? img?.imageId ?? d?._id ?? d?.id ?? d?.imageId;
      if (!id) console.warn("No image id in generate response", d);
      setResult({ ...img, _id: id });
      setCool(30); refresh(); toast.success("Image ready!");
    } catch (e) {
      const s = e?.response?.status;
      setError(s === 400 ? "This prompt is not allowed or invalid. Please change it. No quota was used." : s === 503 ? "Safety service is busy right now. Please try again shortly." : errMsg(e));
    } finally { setBusy(false); }
  };

  const fav = async () => {
    if (!result?._id) return toast.error("Image id missing. Open this image from your Gallery.");
    const v = !result.isFavorite;
    try { await setFavorite(result._id, v); setResult({ ...result, isFavorite: v }); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">CREATE</p>
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-6xl">Create <span className="grad-text">image</span></h1>
        <p className="mt-2 max-w-xl text-white/65">Describe your idea, pick a style and generate.</p>
      </motion.div>

      <div className="relative mt-10 grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }} className="space-y-7">
          <div>
            <label className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-white/60" htmlFor="pr">
              Prompt
              <span className={`text-xs font-normal tracking-normal ${prompt.length > MAX ? "text-danger" : "text-white/50"}`}>{prompt.length}/{MAX}</span>
            </label>
            <textarea
              id="pr" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="A majestic lion made of galaxies..."
              className="w-full resize-y rounded-2xl border border-white/15 bg-white/5 p-4 text-sm outline-none backdrop-blur transition placeholder:text-white/40 focus:border-accent"
            />
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/60">
              <span className="text-xs uppercase tracking-[0.25em] text-white/40">Ideas</span>
              {ideas.map((i) => <button key={i} type="button" onClick={() => setPrompt(i)} className="text-left transition hover:text-accent">{i}</button>)}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Picker
              label="Style"
              current={<><span className={`h-5 w-5 shrink-0 rounded-md bg-gradient-to-br ${dot(curStyle.id)}`} />{curStyle.name}</>}
            >
              {(close) => (
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {styles.map((s) => (
                    <button
                      key={s.id} type="button" onClick={() => { setStyle(s.id); close(); }}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm capitalize transition ${style === s.id ? "bg-primary/25 text-[#a8eaff]" : "text-white/75 hover:bg-white/10"}`}
                    >
                      <span className={`h-6 w-6 shrink-0 rounded-md bg-gradient-to-br ${dot(s.id)}`} />
                      <span className="flex-1">{s.name}</span>
                      {style === s.id && <Check size={14} className="text-accent" />}
                    </button>
                  ))}
                </div>
              )}
            </Picker>

            <Picker
              label="Aspect ratio"
              current={<><span className="grid h-6 w-6 shrink-0 place-items-center"><span className="rounded-[3px] border-2 border-accent" style={{ width: curRatio.w * 0.8, height: curRatio.h * 0.8 }} /></span>{curRatio.id} {curRatio.label}</>}
            >
              {(close) => (
                <div className="space-y-1">
                  {ratios.map((r) => (
                    <button
                      key={r.id} type="button" disabled={!r.ok} onClick={() => { setRatio(r.id); close(); }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${ratio === r.id ? "bg-primary/25 text-[#a8eaff]" : r.ok ? "text-white/75 hover:bg-white/10" : "cursor-not-allowed text-[#6f8aa8]"}`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center"><span className="rounded-[3px] border-2 border-current" style={{ width: r.w * 0.8, height: r.h * 0.8 }} /></span>
                      <span className="flex-1">{r.id} {r.label}</span>
                      {!r.ok ? <span className="flex items-center gap-1 text-xs"><Lock size={12} />soon</span> : ratio === r.id && <Check size={14} className="text-accent" />}
                    </button>
                  ))}
                </div>
              )}
            </Picker>
          </div>

          <div>
            <button onClick={generate} disabled={disabled || prompt.length > MAX} className="btn-primary w-full py-4 text-base">
              <Sparkles size={18} />{busy ? "Generating..." : cool > 0 ? `Wait ${cool}s` : out ? "Daily limit reached" : "Generate"}
              {usage && !busy && !out && <span className="ml-auto text-xs opacity-80">{remaining} left</span>}
            </button>
            {out && <p className="mt-2 text-center text-xs text-white/60">Your quota resets at midnight IST.</p>}
            <p className="mt-2 text-center text-xs text-white/50">Unsafe or failed generations don't use your quota.</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative z-0">
          <div className="relative grid aspect-square place-items-center overflow-hidden rounded-3xl border border-white/15 bg-[rgba(7,23,43,.55)] backdrop-blur">
            <AnimatePresence mode="wait">
              {busy ? (
                <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center">
                  <div className="skeleton absolute inset-0 opacity-60" />
                  <div className="relative text-center"><div className="mx-auto mb-4 h-14 w-14 animate-spin2 rounded-full border-2 border-white/10 border-t-primary border-r-accent" /><p className="font-display text-lg">Creating your image...</p><p className="text-xs text-muted">This can take a few seconds</p></div>
                </motion.div>
              ) : result ? (
                <motion.img key="r" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} src={result.imageUrl} alt={result.prompt} className="h-full w-full object-cover" />
              ) : (
                <Placeholder key="p" />
              )}
            </AnimatePresence>
          </div>
          {error && <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{error}</p>}
          {result && !busy && (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button className="btn-ghost px-3" onClick={() => download(result.imageUrl)}><Download size={16} />Save</button>
              <button className="btn-ghost px-3" onClick={fav}><Heart size={16} fill={result.isFavorite ? "currentColor" : "none"} />Favorite</button>
              <button className="btn-ghost px-3" onClick={generate} disabled={disabled}><RefreshCw size={16} />Again</button>
              {result._id ? (
                <Link className="btn-ghost px-3" to={`/gallery/${result._id}`}><ExternalLink size={16} />Details</Link>
              ) : (
                <button className="btn-ghost px-3" disabled><ExternalLink size={16} />Details</button>
              )}
            </div>
          )}
        </motion.div>
      </div>

      <GenFooter />
    </div>
  );
}