import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "../common/Logo";
import { useAuth } from "../../context/AuthContext";

const links = [["Home", "#top"], ["Features", "#features"], ["Styles", "#styles"], ["FAQ", "#faq"], ["Documentation", "/docs"]];

const NavItem = ({ l, h, className, onClick }) =>
  h.startsWith("/") ? (
    <Link to={h} onClick={onClick} className={className}>{l}</Link>
  ) : (
    <a href={h} onClick={onClick} className={className}>{l}</a>
  );

export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Home");
  const { token } = useAuth();

  return (
    <header id="top" className="sticky top-0 z-50 px-4 pt-3">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center">
        <div className="justify-self-start"><Logo size={30} /></div>

        <nav className="glass hidden items-center gap-1 rounded-full p-1.5 md:flex">
          {links.map(([l, h]) => (
            <NavItem key={l} l={l} h={h} onClick={() => setActive(l)}
              className={`rounded-full px-5 py-2 text-sm transition ${active === l ? "bg-white/15 text-ink shadow-inner" : "text-muted hover:text-ink"}`} />
          ))}
        </nav>

        <div className="hidden items-center gap-4 justify-self-end md:flex">
          {token ? (
            <Link to="/dashboard" className="rounded-full border border-accent/60 px-5 py-2 text-sm hover:bg-accent/10">Open app</Link>
          ) : (<>
            <Link to="/register" className="text-sm text-muted hover:text-ink">Signup</Link>
            <Link to="/login" className="rounded-full border border-accent/60 px-5 py-2 text-sm transition hover:bg-accent/10">Login</Link>
          </>)}
        </div>

        <button aria-label="Menu" className="glass col-start-3 grid h-10 w-10 place-items-center justify-self-end rounded-full md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="glass mx-auto mt-2 max-w-6xl space-y-1 rounded-2xl p-3 md:hidden">
          {links.map(([l, h]) => (
            <NavItem key={l} l={l} h={h} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-muted hover:bg-white/5" />
          ))}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {token ? <Link to="/dashboard" className="btn-primary col-span-2">Open app</Link> : (<>
              <Link to="/register" className="btn-ghost">Signup</Link>
              <Link to="/login" className="btn-primary">Login</Link>
            </>)}
          </div>
        </div>
      )}
    </header>
  );
}