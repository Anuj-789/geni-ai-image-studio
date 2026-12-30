import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { PenLine, Palette, Download, ShieldCheck, Images, Heart, History, Gauge, Plus, ArrowRight } from "lucide-react";
import ArtTile from "./ArtTile";

const view = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };

export function Heading({ eyebrow, title, sub }) {
  return (
    <motion.div {...view} className="mx-auto mb-12 max-w-2xl text-center">
      <p className="text-xs font-bold tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-muted">{sub}</p>}
    </motion.div>
  );
}

/* ---------- Marquee ---------- */
const samples = ["Neon city at night", "Cute robot in garden", "Dragon over mountains", "Cozy cabin in snow", "Cyberpunk samurai", "Floating islands", "Underwater palace", "Retro space diner"];
export function Marquee() {
  const row = [...samples, ...samples];
  const pill = (s, i) => (
    <span key={i} className="glass whitespace-nowrap rounded-full px-5 py-2 text-sm text-muted transition hover:border-accent/60 hover:text-ink">
      <span className="mr-2 text-accent">✦</span>{s}
    </span>
  );
  return (
    <div className="space-y-2 overflow-hidden border-b border-line py-3 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">{row.map(pill)}</div>
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]" style={{ animationDirection: "reverse", animationDuration: "45s" }}>{[...row].reverse().map(pill)}</div>
    </div>
  );
}

/* ---------- How it works ---------- */
const steps = [
  [PenLine, "Describe it", "Write what you imagine. A few words is enough.", 0.12],
  [Palette, "Pick a style", "Choose from 10 styles like Anime, Cinematic or Watercolor.", 0.5],
  [Download, "Create & keep", "Generate, save to your gallery, favorite and download.", 0.88],
];

function StepCard({ Icon, title, desc, n, at, progress }) {
  const lit = useTransform(progress, [at - 0.12, at], [0, 1]);
  const scale = useTransform(progress, [at - 0.12, at], [0.85, 1]);
  return (
    <motion.div {...view} transition={{ duration: 0.7, delay: n * 0.15 }} className="relative text-center">
      <motion.div style={{ scale }} className="relative z-10 mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-[#0d2240] font-display font-bold text-muted">
        <motion.span style={{ opacity: lit }} className="absolute inset-0 rounded-full bg-gradient-to-br from-deep to-[#06b6d4] shadow-[0_0_30px_#67e8f9aa]" />
        <span className="relative text-white">{n + 1}</span>
      </motion.div>

      <div className="card group relative mt-6 p-7 text-left transition duration-500 hover:-translate-y-2 hover:border-accent/60 hover:shadow-[0_20px_50px_#398bfa44]">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/0 to-accent/0 opacity-0 transition duration-500 group-hover:from-primary/10 group-hover:to-accent/10 group-hover:opacity-100" />
        <div className="relative mb-5 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-deep to-[#06b6d4] shadow-lg transition duration-500 group-hover:rotate-[10deg] group-hover:scale-110">
          <Icon size={22} />
        </div>
        <h3 className="relative font-display text-xl font-semibold">{title}</h3>
        <p className="relative mt-2 text-sm text-muted">{desc}</p>
      </div>
    </motion.div>
  );
}

export function HowItWorks() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 65%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 50, damping: 24, mass: 1 });
  const fill = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <section id="how" ref={ref} className="mx-auto max-w-6xl px-5 py-24">
      <Heading eyebrow="HOW IT WORKS" title="From idea to image in 3 steps" />
      <div className="relative">
        <div className="absolute left-[16.6%] right-[16.6%] top-6 hidden h-0.5 overflow-hidden rounded-full bg-white/10 md:block">
          <motion.div style={{ width: fill }} className="h-full bg-gradient-to-r from-primary to-accent shadow-[0_0_14px_#67e8f9]" />
        </div>
        <div className="grid gap-8 md:grid-cols-3 md:gap-5">
          {steps.map(([Icon, t, d, at], i) => (
            <StepCard key={t} Icon={Icon} title={t} desc={d} n={i} at={at} progress={progress} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Styles ---------- */
const styleImgs = import.meta.glob("/src/assets/styles/*.{gif,jpg,jpeg,png,webp,avif}", { eager: true, import: "default" });
const styleKeys = Object.keys(styleImgs).sort();
const byName = Object.fromEntries(styleKeys.map((k) => [k.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase(), styleImgs[k]]));

const styles = [
  ["realistic", "Realistic", "Lifelike detail and natural light."],
  ["anime", "Anime", "Bold lines and vivid, expressive colors."],
  ["3d-art", "3D Art", "Smooth, polished 3D renders."],
  ["cartoon", "Cartoon", "Fun, playful and full of character."],
  ["cyberpunk", "Cyberpunk", "Neon streets and a futuristic mood."],
  ["fantasy", "Fantasy", "Magical worlds and epic scenes."],
  ["watercolor", "Watercolor", "Soft washes and dreamy textures."],
  ["cinematic", "Cinematic", "Dramatic movie-style lighting."],
  ["oil-painting", "Oil Painting", "Rich brush strokes, classic canvas feel."],
  ["minimalist", "Minimalist", "Clean shapes with calm simplicity."],
].map(([id, name, desc], i) => ({ id, name, desc, i, src: byName[id] ?? styleImgs[styleKeys[i]] }));

function StyleCard({ s }) {
  return (
    <Link to={`/create?style=${s.id}`}
      className="group relative block aspect-[7/8] w-[42vw] max-w-[260px] shrink-0 overflow-hidden rounded-2xl border border-line transition duration-500 hover:-translate-y-2 hover:border-accent/70 hover:shadow-[0_25px_60px_#398bfa55] sm:w-[30vw] md:w-[22vw] lg:w-[16vw] xl:w-[15vw]">
      <ArtTile i={s.i} className="absolute inset-0 h-full w-full" />
      {s.src && <img src={s.src} alt={s.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/20 to-transparent transition group-hover:from-[#050d1a]/95" />
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold sm:text-lg">{s.name}</h3>
          <span className="grid h-7 w-7 -translate-x-2 place-items-center rounded-full bg-accent/90 text-bg opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"><ArrowRight size={14} /></span>
        </div>
        <p className="max-h-0 translate-y-3 overflow-hidden text-xs text-muted opacity-0 transition-all duration-500 group-hover:mt-2 group-hover:max-h-16 group-hover:translate-y-0 group-hover:opacity-100 sm:text-sm">{s.desc}</p>
      </div>
    </Link>
  );
}

export function StylesShowcase() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 30, damping: 28, mass: 1.4 });
  const x1 = useTransform(p, [0, 1], ["2%", "-10%"]);
  const x2 = useTransform(p, [0, 1], ["-10%", "2%"]);
  const row1 = styles.slice(0, 5);
  const row2 = styles.slice(5);

  return (
    <section id="styles" ref={ref} className="overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-5"><Heading eyebrow="10 STYLES" title="One prompt, endless looks" sub="Switch style and watch the same idea transform." /></div>
      <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:space-y-5">
        <motion.div style={{ x: x1 }} className="flex w-max gap-3 sm:gap-4">{[...row1, ...row1].map((s, k) => <StyleCard key={k} s={s} />)}</motion.div>
        <motion.div style={{ x: x2 }} className="flex w-max gap-3 sm:gap-4">{[...row2, ...row2].map((s, k) => <StyleCard key={k} s={s} />)}</motion.div>
      </div>
    </section>
  );
}

/* ---------- Features ---------- */
const feats = [
  [ShieldCheck, "Safe by design", "Prompts pass keyword and AI moderation before any image is made."],
  [Images, "Personal gallery", "Every creation is saved privately to your own gallery."],
  [Heart, "Favorites", "Heart your best images and find them in one tap."],
  [History, "Version history", "Regenerate an image and keep every version linked together."],
  [Gauge, "Fair daily limit", "8 free images a day with a fair cooldown. Resets at midnight IST."],
  [Download, "One-click download", "Download your images anytime in full quality."],
];

function FeatureCard({ Icon, title, desc, i }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <motion.div {...view} transition={{ duration: 0.6, delay: (i % 3) * 0.12 }} onMouseMove={move}
      className="card group relative overflow-hidden p-6 transition duration-500 hover:-translate-y-1.5 hover:border-accent/50">
      <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(260px circle at var(--x) var(--y), rgba(103,232,249,.16), transparent 65%)" }} />
      <div className="relative grid h-12 w-12 place-items-center rounded-xl border border-line bg-white/5 text-accent transition duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-deep group-hover:to-[#06b6d4] group-hover:text-white">
        <Icon size={24} />
      </div>
      <h3 className="relative mt-5 font-display text-lg font-semibold">{title}</h3>
      <p className="relative mt-1.5 text-sm text-muted">{desc}</p>
    </motion.div>
  );
}

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-24">
      <Heading eyebrow="FEATURES" title="Everything you need to create" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {feats.map(([Icon, t, d], i) => <FeatureCard key={t} Icon={Icon} title={t} desc={d} i={i} />)}
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
const faqs = [
  ["Is Gen-i free?", "Yes. Every verified account gets 8 free image generations per day, resetting at midnight IST."],
  ["Who can see my images?", "Your gallery is private and tied to your account. Only you can browse and manage your images."],
  ["Why was my prompt rejected?", "Prompts with unsafe content (explicit, graphic violence, hate, self-harm) are blocked. Rejected prompts do not use your daily quota."],
  ["Can I regenerate an image?", "Yes. Regenerating creates a new version linked to the original and uses one daily generation."],
  ["Which sizes are supported?", "Square 1:1 images today. More aspect ratios are coming soon."],
];

export function FAQ() {
  const [o, setO] = useState(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-24">
      <Heading eyebrow="FAQ" title="Questions, answered" />
      <div className="space-y-3">
        {faqs.map(([q, a], i) => {
          const open = o === i;
          return (
            <motion.div key={q} {...view} transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`card overflow-hidden transition duration-500 ${open ? "border-accent/50 shadow-[0_0_35px_#398bfa33]" : "hover:border-primary/50"}`}>
              <button onClick={() => setO(open ? -1 : i)} className="flex w-full items-center gap-4 p-5 text-left font-medium">
                <span className={`font-display text-sm transition ${open ? "text-accent" : "text-muted"}`}>0{i + 1}</span>
                <span className="flex-1">{q}</span>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition duration-300 ${open ? "rotate-45 border-accent bg-accent/15 text-accent" : "border-line text-muted"}`}><Plus size={16} /></span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }} className="overflow-hidden">
                    <p className="px-5 pb-5 pl-[3.6rem] text-sm text-muted">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Final CTA ---------- */
export function FinalCTA() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 50, damping: 24 });
  const scale = useTransform(p, [0, 1], [0.9, 1]);
  const opacity = useTransform(p, [0, 0.6], [0.3, 1]);

  return (
    <section ref={ref} className="px-5 pb-24">
      <motion.div style={{ scale, opacity }} className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#1b4f8b] to-[#0d2a4d] p-10 text-center sm:p-16">
        <motion.div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent/30 blur-3xl" animate={{ x: [0, -40, 0], y: [0, 30, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-primary/40 blur-3xl" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
        {["left-[10%] top-[18%] text-2xl", "right-[12%] top-[25%] text-lg", "left-[22%] bottom-[16%] text-sm", "right-[24%] bottom-[20%] text-xl"].map((s, i) => (
          <motion.span key={i} className={`pointer-events-none absolute text-accent/50 ${s}`} animate={{ opacity: [0.2, 0.9, 0.2], y: [0, -10, 0] }} transition={{ duration: 3 + i, repeat: Infinity }}>✦</motion.span>
        ))}
        <h2 className="relative font-display text-3xl font-bold sm:text-5xl">Your imagination, <span className="grad-text">rendered.</span></h2>
        <p className="relative mx-auto mt-4 max-w-lg text-muted">Create your free Gen-i account and make your first image in under a minute.</p>
        <div className="relative mt-8 inline-block">
          <span className="absolute inset-0 animate-ping rounded-xl bg-primary/40 [animation-duration:2.5s]" />
          <Link to="/register" className="btn-primary relative px-8 py-4 text-base">Get started free <ArrowRight size={18} /></Link>
        </div>
      </motion.div>
    </section>
  );
}