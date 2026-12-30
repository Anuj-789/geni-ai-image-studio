import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Camera, Trash2, BadgeCheck, Eye, EyeOff, LogOut, ChevronDown, Images, Heart, Gauge, ArrowRight, CalendarDays, ImagePlus } from "lucide-react";
import { motion, AnimatePresence, animate } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadPhoto, removePhoto, changePassword, getProfile } from "../services/userService";
import { getMyImages, getFavorites, getUsage } from "../services/imageService";
import { usageNums } from "../components/common/AppLayout";
import { errMsg, toList } from "../services/api";
import LogoutModal from "../components/common/LogoutModal";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const avatarFiles = import.meta.glob("../assets/auth/profile-avatar.{gif,webp,png,jpg,jpeg}", { eager: true });
const firstUrl = (o) => { const v = Object.values(o)[0]; return v ? v.default : null; };
const defaultAvatar = firstUrl(avatarFiles);

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";
const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.7, delay: i * 0.1, ease: "easeOut" },
});

const lineInput = "w-full border-0 border-b border-white/25 bg-transparent py-2.5 text-base outline-none transition placeholder:text-white/30 focus:border-accent";
const label = "text-[11px] font-bold uppercase tracking-[0.25em] text-white/55";

const score = (p) => {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const strengthLabel = ["Too weak", "Weak", "Okay", "Good", "Strong"];
const strengthColor = ["bg-white/15", "bg-red-400", "bg-orange-400", "bg-yellow-300", "bg-emerald-400"];

const refreshSoon = () => setTimeout(() => window.location.reload(), 900);

function CountUp({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(to) || 0, { duration: 1.1, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return <>{v}</>;
}

function PwField({ id, text, value, onChange, extra }) {
  const [show, setShow] = useState(false);
  const [ro, setRo] = useState(true);
  return (
    <div>
      <div className="flex items-end justify-between">
        <label htmlFor={id} className={label}>{text}</label>
        {extra}
      </div>
      <div className="relative">
        <input
          id={id} name={`${id}-${Math.random().toString(36).slice(2, 7)}`}
          type={show ? "text" : "password"} required
          autoComplete="new-password" readOnly={ro} onFocus={() => setRo(false)}
          value={value} onChange={onChange} className={`${lineInput} pr-10`}
        />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-0 top-1/2 -translate-y-1/2 text-white/50 transition hover:text-accent">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function RingLoader() {
  return (
    <>
      <motion.div
        className="absolute -inset-2 rounded-full bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#facc15,#22c55e,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f43f5e)]"
        animate={{ rotate: 360 }} transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
      />
      <motion.svg
        className="absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)]" viewBox="0 0 100 100"
        animate={{ rotate: -360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="50" cy="50" r="48" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="30 271" />
        <circle cx="50" cy="50" r="48" fill="none" stroke="#22c55e" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="30 271" strokeDashoffset="-100" />
        <circle cx="50" cy="50" r="48" fill="none" stroke="#ec4899" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="30 271" strokeDashoffset="-200" />
      </motion.svg>
    </>
  );
}


export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const nav = useNavigate();
  const fileRef = useRef();
  const [f, setF] = useState({ name: user?.name || "", bio: user?.bio || "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState("");
  const [pwOpen, setPwOpen] = useState(false);
  const [outOpen, setOutOpen] = useState(false);
  const [total, setTotal] = useState(0);
  const [favs, setFavs] = useState(0);
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    getProfile().then((d) => { const u = d?.user ?? d; setUser({ ...user, ...u }); setF({ name: u.name || "", bio: u.bio || "" }); }).catch(() => {});
    getMyImages(1, 1).then((r) => {
      const p = r.pagination ?? r.data?.pagination;
      setTotal(p?.total ?? p?.totalItems ?? toList(r.data ?? r).length);
    }).catch(() => {});
    getFavorites().then((r) => { const p = r.pagination ?? r.data?.pagination; setFavs(p?.total ?? toList(r.data ?? r).length); }).catch(() => {});
    getUsage().then(setUsage).catch(() => {});
  }, []); // eslint-disable-line

  const { remaining, limit } = usageNums(usage);
  const dirty = f.name !== (user?.name || "") || f.bio !== (user?.bio || "");
  const s = pw.newPassword ? score(pw.newPassword) : -1;
  const since = user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "";

  const togglePw = () => {
    setPw({ currentPassword: "", newPassword: "" });
    setPwOpen((o) => !o);
  };

  const save = async (e) => {
    e.preventDefault(); setBusy("save");
    try { const d = await updateProfile(f); setUser({ ...user, ...(d?.user ?? d), ...f }); toast.success("Profile updated"); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(""); }
  };
  const photo = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 10 * 1024 * 1024) { e.target.value = ""; return toast.error("Max 10 MB"); }
    setBusy("photo");
    try {
      const d = await uploadPhoto(file); const u = d?.user ?? d;
      setUser({ ...user, profileImage: u.profileImage ?? u.imageUrl ?? u.url });
      toast.success("Photo updated");
      refreshSoon();
    } catch (err) { toast.error(errMsg(err)); setBusy(""); }
    finally { e.target.value = ""; }
  };
  const rmPhoto = async () => {
    setBusy("photo");
    try { await removePhoto(); setUser({ ...user, profileImage: "" }); toast.success("Photo removed"); refreshSoon(); }
    catch (err) { toast.error(errMsg(err)); setBusy(""); }
  };
  const changePw = async (e) => {
    e.preventDefault(); setBusy("pw");
    try { await changePassword(pw); toast.success("Password changed. Please log in again."); await logout(); nav("/login"); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(""); }
  };
  const signOut = async () => {
    setBusy("out");
    try { await logout(); nav("/login"); } finally { setBusy(""); setOutOpen(false); }
  };

  const stats = [
    [Images, "Images", <CountUp key="a" to={total} />],
    [Heart, "Favorites", <CountUp key="b" to={favs} />],
    [Gauge, "Left today", <><CountUp to={remaining} /><span className="text-xl text-white/50">/{limit || 0}</span></>],
  ];

  return (
    <div className={`relative mx-auto max-w-4xl ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <section className="relative flex flex-col items-center gap-10 pb-10 pt-6 text-center sm:flex-row sm:text-left">
        <div className="flex shrink-0 flex-col items-center gap-5">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: "easeOut" }} className="relative m-4">
            <RingLoader />
            <div className="group relative grid h-36 w-36 place-items-center overflow-hidden rounded-full border-4 border-[#07172b] bg-gradient-to-br from-primary to-accent text-5xl font-bold text-bg sm:h-44 sm:w-44">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
              ) : defaultAvatar ? (
                <img src={defaultAvatar} alt="" className="h-full w-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase()
              )}
              <button
                type="button" onClick={() => fileRef.current.click()} aria-label="Upload photo"
                className="absolute inset-0 grid place-items-center bg-black/55 text-white opacity-0 transition duration-300 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <Camera size={28} />
              </button>
              {busy === "photo" && (
                <div className="absolute inset-0 grid place-items-center bg-black/60">
                  <div className="h-10 w-10 animate-spin2 rounded-full border-2 border-white/20 border-t-accent" />
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={photo} />
          </motion.div>

          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => fileRef.current.click()} disabled={busy === "photo"} className="btn-primary px-4 py-2 text-sm">
              <ImagePlus size={16} />{user?.profileImage ? "Change photo" : "Add photo"}
            </button>
            {user?.profileImage && (
              <button type="button" onClick={rmPhoto} disabled={busy === "photo"} className="btn-ghost px-4 py-2 text-sm hover:!border-danger hover:!text-danger">
                <Trash2 size={15} />Remove
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-xs font-bold tracking-[0.35em] text-accent">YOUR PROFILE</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-2 truncate font-display text-4xl font-bold leading-tight sm:text-6xl">
            <span className="grad-text">{user?.name}</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/65 sm:justify-start">
            <span className="truncate">{user?.email}</span>
            {user?.isEmailVerified && <span className="inline-flex items-center gap-1.5 text-success"><BadgeCheck size={16} />Verified</span>}
            {since && <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />Since {since}</span>}
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-4 max-w-xl font-display text-lg font-light italic text-white/75">
            {user?.bio ? `“${user.bio}”` : "Add a short bio below to tell the world what you create."}
          </motion.p>
          <p className="mt-3 text-xs text-white/40">JPG, PNG or WebP, up to 10 MB.</p>
        </div>
      </section>

      <motion.div {...reveal(0)} className="relative grid grid-cols-3 divide-x divide-white/15 border-y border-white/15">
        {stats.map(([I, l, v]) => (
          <div key={l} className="px-3 py-7 first:pl-0 sm:px-8">
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/60"><I size={14} className="text-accent" />{l}</p>
            <p className="mt-3 font-display text-4xl font-light sm:text-5xl">{v}</p>
          </div>
        ))}
      </motion.div>

      <motion.section {...reveal(0)} className="relative mt-20">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">DETAILS</p>
        <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Edit your <span className="grad-text">info</span></h2>
        <form onSubmit={save} className="mt-8 space-y-8">
          <div>
            <label className={label} htmlFor="n">Name</label>
            <input id="n" className={lineInput} minLength={2} maxLength={50} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </div>
          <div>
            <label className={`${label} flex justify-between`} htmlFor="b">Bio <span className="font-normal tracking-normal">{f.bio.length}/250</span></label>
            <textarea id="b" rows={3} maxLength={250} className={`${lineInput} resize-none`} placeholder="Tell us about yourself..." value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
          </div>
          <div className="flex items-center gap-4">
            <button className="btn-primary" disabled={busy === "save" || !dirty}>{busy === "save" ? "Saving..." : "Save changes"}</button>
            <AnimatePresence>
              {dirty && <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-xs text-accent">Unsaved changes</motion.span>}
            </AnimatePresence>
          </div>
        </form>
      </motion.section>

      <motion.section {...reveal(0)} className="relative mt-20">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">SECURITY</p>
        <button type="button" onClick={togglePw} aria-expanded={pwOpen} className="group mt-2 flex w-full items-center justify-between border-b border-white/15 pb-5 text-left">
          <span className="font-display text-3xl font-bold transition group-hover:text-accent sm:text-4xl">Change password</span>
          <ChevronDown size={26} className={`text-accent transition duration-300 ${pwOpen ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence initial={false}>
          {pwOpen && (
            <motion.form
              onSubmit={changePw} autoComplete="off"
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4 }}
              className="overflow-hidden"
            >
              <div className="space-y-8 pt-8">
                <PwField
                  id="cp" text="Current password"
                  value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
                  extra={<Link to="/forgot-password" className="text-xs text-accent transition hover:underline">Forgot password?</Link>}
                />
                <div>
                  <PwField id="np" text="New password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
                  {s >= 0 && (
                    <div className="mt-3">
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${s >= n ? strengthColor[s] : "bg-white/10"}`} />)}
                      </div>
                      <p className="mt-1 text-xs text-white/55">{strengthLabel[s]}</p>
                    </div>
                  )}
                </div>
                <p className="text-xs text-white/55">You will be logged out on all devices after changing your password.</p>
                <button className="btn-primary" disabled={busy === "pw"}>{busy === "pw" ? "Updating..." : "Update password"}</button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.section>

      <motion.section {...reveal(0)} className="relative mt-20">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">SHORTCUTS</p>
        <div className="mt-4 border-t border-white/15">
{[["Create a new image", "/create"], ["Open my gallery", "/gallery"], ["See my favorites", "/favorites"], ["How Gen-i works", "/docs"]].map(([t, to], i) => (            <Link key={to} to={to} className="group flex items-center gap-5 border-b border-white/15 py-5 transition-all duration-500 hover:border-accent/60 hover:pl-4">
              <span className="font-display text-sm text-white/40">0{i + 1}</span>
              <span className="flex-1 font-display text-xl font-light transition group-hover:text-accent sm:text-2xl">{t}</span>
              <ArrowRight size={20} className="text-white/40 transition duration-500 group-hover:translate-x-2 group-hover:text-accent" />
            </Link>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-display text-xl font-semibold">Done for today?</p>
            <p className="text-sm text-white/60">Sign out safely from this device.</p>
          </div>
          <button type="button" onClick={() => setOutOpen(true)} className="btn-ghost px-6 hover:!border-danger hover:!text-danger"><LogOut size={16} />Log out</button>
        </div>
      </motion.section>

      <p className="relative mt-16 pb-2 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
      </p>

      <AnimatePresence>
        {outOpen && <LogoutModal busy={busy === "out"} onCancel={() => setOutOpen(false)} onConfirm={signOut} />}
      </AnimatePresence>
    </div>
  );
}