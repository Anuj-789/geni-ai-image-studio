import { useEffect, useState, lazy, Suspense } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Download, Heart, RefreshCw, Trash2, Copy, Wand2, Maximize2, X, ImageOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Loader from "../components/common/Loader";
import ConfirmModal from "../components/common/ConfirmModal";
import { download } from "../components/common/ImageCard";
import { getImage, getHistory, setFavorite, deleteImage, regenerate } from "../services/imageService";
import { errMsg, toList } from "../services/api";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";
const withId = (i) => (i ? { ...i, _id: i._id ?? i.id ?? i.imageId } : i);
const validId = (v) => !!v && v !== "undefined" && v !== "null";
const styleOf = (im) => (typeof im.style === "string" ? im.style : im.style?.id ?? im.style?.name ?? "");

const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: i * 0.1, ease: "easeOut" },
});

export default function ImageDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [img, setImg] = useState(null);
  const [hist, setHist] = useState([]);
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(false);
  const [missing, setMissing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    let dead = false;
    setImg(null); setHist([]); setMissing(false); setLoaded(false); setZoom(false);
    if (!validId(id)) { setMissing(true); return; }
    getImage(id)
      .then((d) => { if (!dead) setImg(withId(d?.image ?? d)); })
      .catch((e) => { if (!dead) { setMissing(true); toast.error(errMsg(e), { id: "img-err" }); } });
    getHistory(id)
      .then((d) => { if (!dead) setHist(toList(d, ["history", "versions", "images"]).map(withId)); })
      .catch(() => {});
    return () => { dead = true; };
  }, [id]);

  useEffect(() => {
    if (!zoom) return;
    const k = (e) => { if (e.key === "Escape") setZoom(false); };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [zoom]);

  if (missing) {
    return (
      <div className={`relative grid min-h-[60vh] place-items-center text-center ${shadow}`}>
        <Suspense fallback={null}><Scene3D /></Suspense>
        <div className="relative">
          <ImageOff size={44} className="mx-auto text-accent" />
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Image not found</h1>
          <p className="mt-2 text-white/65">This image may have been deleted or the link is not valid.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/gallery" className="btn-primary"><ArrowLeft size={16} />Back to gallery</Link>
            <Link to="/create" className="btn-ghost"><Wand2 size={16} />Create image</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!img) return <Loader />;

  const imgId = img._id ?? id;
  const st = styleOf(img);
  const sorted = [...hist].sort((a, b) => (a.version ?? 0) - (b.version ?? 0));

  const fav = async () => {
    const v = !img.isFavorite;
    try { await setFavorite(imgId, v); setImg({ ...img, isFavorite: v }); } catch (e) { toast.error(errMsg(e)); }
  };
  const regen = async () => {
    setBusy(true);
    try {
      const d = await regenerate(imgId);
      const n = withId(d?.image ?? d);
      toast.success("New version created");
      window.dispatchEvent(new Event("usage:refresh"));
      nav(n?._id ? `/gallery/${n._id}` : "/gallery");
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const remove = async () => {
    try { await deleteImage(imgId); toast.success("Deleted"); nav("/gallery"); } catch (e) { toast.error(errMsg(e)); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(img.prompt ?? ""); toast.success("Prompt copied"); } catch { toast.error("Could not copy"); }
  };

  const meta = [
    ["Style", st ? st.replace("-", " ") : "—"],
    ["Ratio", img.aspectRatio ?? "1:1"],
    ["Version", `v${img.version || 1}`],
    ["Created", img.createdAt ? new Date(img.createdAt).toLocaleDateString() : "—"],
  ];

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <motion.button {...reveal(0)} onClick={() => nav(-1)} className="relative mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm backdrop-blur transition hover:border-accent hover:text-accent">
        <ArrowLeft size={16} />Back
      </motion.button>

      <div className="relative grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <motion.div {...reveal(1)}>
          <div
            onClick={() => setZoom(true)}
            className="group relative cursor-zoom-in overflow-hidden rounded-3xl border border-white/15 bg-[rgba(7,23,43,.55)] shadow-[0_30px_80px_#06b6d422] transition duration-500 hover:border-accent/60"
          >
            {!loaded && <div className="skeleton aspect-square w-full" />}
            <img
              src={img.imageUrl} alt={img.prompt ?? "Generated image"} onLoad={() => setLoaded(true)}
              className={`w-full object-cover transition duration-700 group-hover:scale-[1.03] ${loaded ? "opacity-100" : "absolute inset-0 opacity-0"}`}
            />
            <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 opacity-0 backdrop-blur transition group-hover:opacity-100"><Maximize2 size={16} className="text-accent" /></span>
          </div>
        </motion.div>

        <div className="space-y-8">
          <motion.div {...reveal(2)}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-[0.35em] text-accent">PROMPT</p>
              <button onClick={copy} className="inline-flex items-center gap-1.5 text-xs text-white/60 transition hover:text-accent"><Copy size={14} />Copy</button>
            </div>
            <p className="mt-3 font-display text-xl font-light italic leading-relaxed sm:text-2xl">“{img.prompt}”</p>
          </motion.div>

          <motion.div {...reveal(3)} className="grid grid-cols-2 border-y border-white/15">
            {meta.map(([l, v], i) => (
              <div key={l} className={`py-5 ${i % 2 === 0 ? "border-r border-white/15 pr-4" : "pl-5"} ${i < 2 ? "border-b border-white/15" : ""}`}>
                <p className="text-[11px] uppercase tracking-[0.25em] text-white/50">{l}</p>
                <p className="mt-1 font-display text-lg capitalize">{v}</p>
              </div>
            ))}
          </motion.div>

          {sorted.length > 1 && (
            <motion.div {...reveal(4)}>
              <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-white/50">Versions</p>
              <div className="flex flex-wrap gap-2">
                {sorted.map((h, i) => {
                  const active = h._id === imgId;
                  const label = `v${h.version ?? i + 1}`;
                  return h._id ? (
                    <Link key={h._id} to={`/gallery/${h._id}`} className={`rounded-full border px-4 py-1.5 text-xs transition ${active ? "border-accent bg-primary/25 text-[#a8eaff]" : "border-white/15 text-white/60 hover:border-accent/60 hover:text-white"}`}>{label}</Link>
                  ) : null;
                })}
              </div>
            </motion.div>
          )}

          <motion.div {...reveal(5)}>
            <div className="grid grid-cols-2 gap-3">
              <button className="btn-primary" onClick={() => download(img.imageUrl)}><Download size={16} />Download</button>
              <button className="btn-ghost" onClick={fav}><Heart size={16} fill={img.isFavorite ? "currentColor" : "none"} />{img.isFavorite ? "Favorited" : "Favorite"}</button>
              <button className="btn-ghost" onClick={regen} disabled={busy}><RefreshCw size={16} className={busy ? "animate-spin2" : ""} />{busy ? "Working..." : "Regenerate"}</button>
              <button className="btn-danger" onClick={() => setDel(true)}><Trash2 size={16} />Delete</button>
            </div>
            <Link
              to={`/create?prompt=${encodeURIComponent(img.prompt ?? "")}${st ? `&style=${st}` : ""}`}
              className="mt-3 inline-flex items-center gap-2 text-sm text-accent transition hover:underline"
            >
              <Wand2 size={15} />Use this prompt again
            </Link>
            <p className="mt-3 text-xs text-white/50">Regenerating uses 1 of your daily generations.</p>
          </motion.div>
        </div>
      </div>

      <p className="relative mt-16 pb-2 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
      </p>

      <AnimatePresence>
        {zoom && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setZoom(false)}
            className="fixed inset-0 z-[100] grid cursor-zoom-out place-items-center bg-[#02070f]/90 p-4 backdrop-blur-md"
          >
            <button type="button" onClick={() => setZoom(false)} className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm transition hover:border-accent hover:text-accent"><ArrowLeft size={16} />Back</button>
            <button type="button" aria-label="Close" onClick={() => setZoom(false)} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 transition hover:border-accent hover:text-accent"><X size={18} /></button>
            <motion.img
              initial={{ scale: 0.94 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              src={img.imageUrl} alt={img.prompt ?? "Generated image"}
              className="max-h-[88vh] max-w-full cursor-default rounded-2xl border border-white/15 object-contain shadow-[0_30px_80px_#000a]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {del && <ConfirmModal danger title="Delete image?" text="This cannot be undone." confirm="Delete" onConfirm={remove} onCancel={() => setDel(false)} />}
    </div>
  );
}