import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Sparkles, Palette, Images, User, Shield, Users, Gauge, LogOut, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";
import LogoutModal from "./LogoutModal";
import { useAuth } from "../../context/AuthContext";
import { getUsage } from "../../services/imageService";

const nav = [
  { to: "/create", label: "Create", icon: Sparkles },
  { to: "/explore", label: "Explore Styles", icon: Palette },
  { to: "/gallery", label: "Gallery", icon: Images, match: ["/gallery", "/favorites"] },
  { to: "/profile", label: "Profile", icon: User },
];
const adminNav = [
  { to: "/admin", label: "Overview", icon: Shield, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/usage", label: "Usage Config", icon: Gauge },
  { to: "/profile", label: "Profile", icon: User },
];

export const usageNums = (u) => {
  const limit = u?.dailyLimit ?? u?.limit ?? 8;
  const used = u?.usedCount ?? u?.used ?? 0;
  const remaining = u?.remaining ?? Math.max(limit - used, 0);
  return { limit, used, remaining };
};

const isOn = (n, path) =>
  n.end ? path === n.to : (n.match ?? [n.to]).some((m) => path === m || path.startsWith(m + "/"));

function Pill({ n, path, onClick }) {
  const on = isOn(n, path);
  return (
    <Link
      to={n.to}
      onClick={onClick}
      className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
        on ? "bg-gradient-to-r from-primary to-accent text-bg shadow-[0_0_20px_#67e8f955]" : "text-muted hover:bg-white/10 hover:text-ink"
      }`}
    >
      <n.icon size={16} /> {n.label}
    </Link>
  );
}

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [usage, setUsage] = useState(null);
  const [outOpen, setOutOpen] = useState(false);
  const [outBusy, setOutBusy] = useState(false);
  const loc = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    if (isAdmin) return;
    const load = () => getUsage().then(setUsage).catch(() => {});
    load();
    window.addEventListener("usage:refresh", load);
    return () => window.removeEventListener("usage:refresh", load);
  }, [isAdmin]);

  const { limit, remaining } = usageNums(usage);
  const pct = limit ? (remaining / limit) * 100 : 0;
  const links = isAdmin ? adminNav : nav;

  const askLogout = () => { setOpen(false); setOutOpen(true); };
  const doLogout = async () => {
    setOutBusy(true);
    try { await logout(); navigate("/"); }
    finally { setOutBusy(false); setOutOpen(false); }
  };

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-line bg-[rgba(10,30,56,.75)] px-3 py-2 shadow-[0_10px_40px_#00000066] backdrop-blur-xl sm:px-4">
          <Logo to={isAdmin ? "/admin" : "/dashboard"} size={30} />

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((n) => <Pill key={n.to} n={n} path={loc.pathname} />)}
          </nav>

          <div className="flex items-center gap-2">
            {!isAdmin && (
              <div className="glass flex items-center gap-2 rounded-full px-3 py-2 text-xs" title="Resets at midnight IST">
                <span className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px_#70dfc0]" />
                <b>{remaining}/{limit}</b>
                <span className="hidden text-muted xl:inline">images left</span>
              </div>
            )}
            <button onClick={() => navigate("/profile")} aria-label="Profile"
              className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent font-bold text-bg">
              {user?.profileImage ? <img src={user.profileImage} alt="" className="h-full w-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
            </button>
            <button onClick={askLogout} aria-label="Logout"
              className="hidden h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white/10 hover:text-ink lg:grid">
              <LogOut size={17} />
            </button>
            <button onClick={() => setOpen(!open)} aria-label="Menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-line lg:hidden">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mx-auto mt-2 max-w-6xl rounded-3xl border border-line bg-[rgba(10,30,56,.95)] p-3 backdrop-blur-xl lg:hidden"
            >
              <div className="space-y-1">
                {links.map((n) => <Pill key={n.to} n={n} path={loc.pathname} onClick={() => setOpen(false)} />)}
              </div>
              {!isAdmin && (
                <div className="mt-3 rounded-2xl border border-line p-3">
                  <p className="text-xs font-semibold tracking-wider text-[#8fa8c4]">DAILY USAGE</p>
                  <p className="mt-1 font-display text-xl font-semibold">{remaining}<span className="text-sm text-muted"> / {limit} left</span></p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-muted">Resets at midnight IST</p>
                </div>
              )}
              <button onClick={askLogout} className="mt-2 flex w-full items-center gap-2 rounded-full px-4 py-2 text-sm text-muted hover:bg-white/10 hover:text-ink">
                <LogOut size={16} /> Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-8 sm:pt-28">
        <Outlet />
      </main>

      <AnimatePresence>
        {outOpen && <LogoutModal busy={outBusy} onCancel={() => setOutOpen(false)} onConfirm={doLogout} />}
      </AnimatePresence>
    </div>
  );
}