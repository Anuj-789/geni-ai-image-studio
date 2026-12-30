import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Palette, Images, User, LogOut, Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { to: "/create", label: "Create", Icon: Sparkles },
  { to: "/styles", label: "Explore Styles", Icon: Palette },
  { to: "/gallery", label: "Gallery", Icon: Images },
  { to: "/profile", label: "Profile", Icon: User },
];

export default function AppNavbar({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  const item = ({ isActive }) =>
    `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? "bg-gradient-to-r from-primary to-accent text-bg" : "text-muted hover:bg-white/10 hover:text-ink"
    }`;

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="glass flex w-full max-w-5xl items-center justify-between rounded-full border border-line px-4 py-2 shadow-[0_10px_40px_#00000055]">
        <Logo size={30} />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className={item}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { onLogout?.(); nav("/login"); }}
            className="hidden items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-ink md:flex"
          >
            <LogOut size={15} /> Logout
          </button>
          <button onClick={() => setOpen(!open)} className="grid h-9 w-9 place-items-center rounded-full border border-line md:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass absolute top-16 w-[calc(100%-2rem)] max-w-5xl rounded-3xl border border-line p-3 md:hidden"
          >
            {links.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)} className={item}>
                <Icon size={16} /> {label}
              </NavLink>
            ))}
            <button onClick={() => { onLogout?.(); nav("/login"); }} className="mt-1 flex w-full items-center gap-2 rounded-full px-4 py-2 text-sm text-muted hover:bg-white/10">
              <LogOut size={16} /> Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}