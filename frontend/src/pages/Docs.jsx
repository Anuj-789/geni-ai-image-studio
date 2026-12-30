import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Wand2, Rocket, Compass, LayoutDashboard, Sparkles, Palette, Images, User, Gauge, LogOut, LifeBuoy } from "lucide-react";
import Logo from "../components/common/Logo";
import { useAuth } from "../context/AuthContext";

const Row = ({ a, b }) => (
  <div className="grid grid-cols-[9rem_1fr] gap-4 border-b border-white/10 py-3 text-sm sm:grid-cols-[12rem_1fr]">
    <span className="font-semibold text-white">{a}</span>
    <span className="text-white/65">{b}</span>
  </div>
);
const Steps = ({ items }) => (
  <ol className="mt-4 space-y-3">
    {items.map((t, i) => (
      <li key={i} className="flex gap-3 text-white/75">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/20 text-xs font-bold text-accent">{i + 1}</span>
        <span>{t}</span>
      </li>
    ))}
  </ol>
);
const P = ({ children }) => <p className="mt-3 leading-relaxed text-white/70">{children}</p>;

const sections = [
  {
    id: "start", title: "Getting started", icon: Rocket,
    body: (
      <>
        <P>Gen-i is an AI image generator. Describe what you want, pick a style and Gen-i creates it. Every image is saved in your own gallery.</P>
        <Steps items={["Create an account with your name, email and password.", "Verify your email.", "Log in. You land on the Dashboard.", "Use the top navigation bar to move between pages."]} />
      </>
    ),
  },
  {
    id: "nav", title: "Navigation bar", icon: Compass,
    body: (
      <div className="mt-4 border-t border-white/10">
        <Row a="Logo" b="Takes you back to the Dashboard." />
        <Row a="Create" b="Opens the image generator." />
        <Row a="Explore Styles" b="Browse the available art styles." />
        <Row a="Gallery" b="Your saved images. Favorites is part of this section." />
        <Row a="Profile" b="Your account and settings." />
        <Row a="Usage pill (e.g. 8/8)" b="Images you can still create today." />
        <Row a="Logout icon" b="Asks for confirmation, then signs you out." />
        <Row a="Menu button" b="On phones, opens all links, daily usage and Logout." />
      </div>
    ),
  },
  {
    id: "dashboard", title: "Dashboard", icon: LayoutDashboard,
    body: <P>Your home after login. It greets you, shows your recent images and gives quick ways to start creating.</P>,
  },
  {
    id: "create", title: "Create", icon: Sparkles,
    body: (
      <>
        <P>Write a prompt that describes the image, choose your options and generate. Each generated image counts toward your daily limit.</P>
        <Steps items={["Open Create from the navbar.", "Describe the image you want in the prompt box.", "Choose a style and other options.", "Press generate and wait for the result.", "Save, favorite or download it from your gallery."]} />
      </>
    ),
  },
  {
    id: "styles", title: "Explore Styles", icon: Palette,
    body: <P>Browse every style Gen-i supports and use one as the starting point for a new image.</P>,
  },
  {
    id: "gallery", title: "Gallery & Favorites", icon: Images,
    body: <P>The Gallery holds every image you created. Open an image to see its details and tap the heart to mark it as a favorite. Favorites shows only those hearted images.</P>,
  },
  {
    id: "profile", title: "Profile", icon: User,
    body: (
      <div className="mt-4 border-t border-white/10">
        <Row a="Photo" b="Add, change or remove. JPG, PNG or WebP, up to 10 MB." />
        <Row a="Stats" b="Total images, favorites and images left today." />
        <Row a="Edit info" b="Name (2 to 50 characters) and bio (up to 250). Press Save changes." />
        <Row a="Change password" b="Enter current and new password. You are logged out on all devices afterwards." />
        <Row a="Forgot password" b="Use the link inside the password section." />
      </div>
    ),
  },
  {
    id: "limit", title: "Daily limit", icon: Gauge,
    body: <P>Every account has a daily image limit (default 8). The remaining count is always visible in the top bar and resets at midnight IST.</P>,
  },
  {
    id: "logout", title: "Logging out", icon: LogOut,
    body: <P>Use the logout icon in the navbar or the Log out button in Profile. A popup asks you to confirm. Choose Stay or press Escape to cancel. Your images stay safe in your gallery.</P>,
  },
  {
    id: "help", title: "Troubleshooting", icon: LifeBuoy,
    body: (
      <div className="mt-4 border-t border-white/10">
        <Row a="Cannot create more" b="You reached today's limit. Wait for the midnight IST reset." />
        <Row a="Forgot password" b="Use the Forgot password link on the login page." />
        <Row a="Photo upload fails" b="Use JPG, PNG or WebP under 10 MB." />
        <Row a="Page not loading" b="Check your connection and refresh." />
      </div>
    ),
  },
];

const words = ["Create", "Explore Styles", "Gallery", "Favorites", "8 images daily", "Your ideas, in pixels", "Gen-i"];

function Marquee() {
  const row = [...words, ...words];
  return (
    <div className="relative mt-24 overflow-hidden border-y border-white/10 bg-white/[0.03] py-5 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <motion.div
        className="flex w-max whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 pr-10 font-display text-2xl font-light text-white/70 sm:text-3xl">
            <span>{w}</span>
            <span className="text-accent">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function Bg() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-[#3b82f6]/20 blur-[120px]"
        animate={{ x: [0, 70, 0], y: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full bg-[#8b5cf6]/20 blur-[120px]"
        animate={{ x: [0, -60, 0], y: [0, 50, 0] }} transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-[#06b6d4]/15 blur-[120px]"
        animate={{ x: [0, 50, 0], y: [0, -40, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

const outlineBtn = "hidden items-center gap-2 rounded-full border border-accent/60 px-5 py-2 text-sm transition hover:bg-accent/10 sm:inline-flex";

export default function Docs() {
  const [active, setActive] = useState(sections[0].id);
  const { token } = useAuth();
  const nav = useNavigate();
  const goBack = () => (window.history.length > 1 ? nav(-1) : nav(token ? "/dashboard" : "/"));

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="relative min-h-screen text-white">
      <Bg />

      <header className="sticky top-0 z-30 px-4 pt-3">
        <div className="glass mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center rounded-full px-4 py-2">
          <div className="justify-self-start"><Logo to={token ? "/dashboard" : "/"} size={30} /></div>
          <span className="hidden rounded-full bg-white/15 px-5 py-1.5 text-sm shadow-inner sm:block">Documentation</span>

          <div className="col-start-3 flex items-center gap-2 justify-self-end">
            {token ? (
              <button type="button" onClick={goBack} className={outlineBtn}>
                <ArrowLeft size={15} />Back
              </button>
            ) : (
              <Link to="/" className={outlineBtn}>
                <ArrowLeft size={15} />Home
              </Link>
            )}
            <Link
              to={token ? "/create" : "/register"}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-5 py-2 text-sm font-semibold text-bg shadow-[0_0_20px_#67e8f955] transition hover:scale-105"
            >
              <Wand2 size={15} />Start generating
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-xs font-bold tracking-[0.35em] text-accent">DOCUMENTATION</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-6xl">Learn how to use <span className="grad-text">Gen-i</span></h1>
          <p className="mt-4 max-w-2xl text-white/65">Everything you need, from your first image to managing your profile.</p>
        </motion.div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[14rem_1fr]">
          <nav className="hidden lg:block">
            <ul className="sticky top-24 space-y-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <button
                    type="button" onClick={() => go(s.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${active === s.id ? "bg-accent/15 font-semibold text-accent" : "text-white/60 hover:text-white"}`}
                  >
                    <s.icon size={15} />{s.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-16">
            {sections.map((s) => (
              <motion.section
                key={s.id} id={s.id}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6 }}
                className="scroll-mt-24"
              >
                <h2 className="flex items-center gap-3 font-display text-2xl font-bold sm:text-3xl">
                  <s.icon size={24} className="text-accent" />{s.title}
                </h2>
                {s.body}
              </motion.section>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Marquee />
        <p className="py-8 text-center text-xs text-white/50">
          © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
        </p>
      </div>
    </div>
  );
}