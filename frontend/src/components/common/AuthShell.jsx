import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Logo from "./Logo";
import ArtTile from "../landing/ArtTile";

const found = import.meta.glob("/src/assets/auth/*.{gif,jpg,jpeg,png,webp,avif}", { eager: true, import: "default" });
const byName = Object.fromEntries(
  Object.entries(found).map(([k, v]) => [k.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase(), v])
);
const fallback = Object.values(found)[0];

export default function AuthShell({ title, sub, children, variant }) {
  const { pathname } = useLocation();
  const kind = variant ?? (pathname.startsWith("/register") ? "signup" : "sign-in");
  const authImg = byName[kind] ?? fallback;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-line lg:block">
        <ArtTile i={5} className="absolute inset-0" />
        {authImg && <img key={kind} src={authImg} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#050d1a]/30 to-[#050d1a]/60" />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <div>
            <Logo />
            <p className="ml-[3.1rem] mt-1 text-xs tracking-wider text-muted">Developed by <span className="font-semibold text-accent">360</span></p>
          </div>

          <div>
            <h2 className="font-display text-4xl font-bold leading-tight xl:text-5xl">Imagine it.<br /><span className="grad-text">Gen-i makes it.</span></h2>
            <p className="mt-4 max-w-sm text-muted">Join and create 8 free AI images every day in 10 beautiful styles.</p>
            <Link to="/" className="group mt-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm backdrop-blur transition hover:border-accent hover:bg-white/20">
              <ArrowLeft size={16} className="transition group-hover:-translate-x-1" /> Back to main page
            </Link>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass w-full max-w-md rounded-3xl p-7 sm:p-9">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div>
              <Logo />
              <p className="ml-[3.1rem] mt-0.5 text-[11px] tracking-wider text-muted">Developed by <span className="font-semibold text-accent">360</span></p>
            </div>
            <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"><ArrowLeft size={14} />Home</Link>
          </div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{sub}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}