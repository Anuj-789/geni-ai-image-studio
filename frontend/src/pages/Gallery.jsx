import { useEffect, useState, useCallback, useMemo, lazy, Suspense } from "react";
import { NavLink, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { motion, AnimatePresence, animate } from "framer-motion";
import { Heart, Trash2, Download as DownloadIcon, Maximize2, X, ChevronLeft, ChevronRight, ExternalLink, ArrowLeft, ArrowRight, Wand2, Palette } from "lucide-react";
import { download } from "../components/common/ImageCard";
import ConfirmModal from "../components/common/ConfirmModal";
import { Empty } from "./Dashboard";
import { getMyImages, getFavorites, setFavorite, deleteImage } from "../services/imageService";
import { errMsg, toList } from "../services/api";

const Scene3D = lazy(() => import("../components/common/Scene3D"));

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";
const withId = (i) => ({ ...i, _id: i._id ?? i.id ?? i.imageId });
const styleOf = (im) => (typeof im.style === "string" ? im.style : im.style?.id ?? im.style?.name ?? "");
const tabs = [["/gallery", "All"], ["/favorites", "Favorites"]];
const stop = (e) => e.stopPropagation();

function CountUp({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(to) || 0, { duration: 1.1, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return <>{v}</>;
}

function Tile({ im, i, onOpen, onFav, onDelete }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.6, delay: (i % 4) * 0.08, ease: "easeOut" }}
      onClick={() => onOpen(i)}
      className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border border-white/15 bg-[rgba(7,23,43,.55)] transition duration-500 hover:-translate-y-1 hover:border-accent/70 hover:shadow-[0_20px_50px_#398bfa40]"
    >
      {!loaded && <div className="skeleton absolute inset-0" />}
      <img
        src={im.imageUrl} alt={im.prompt ?? "Generated image"} loading="lazy" decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition duration-700 group-hover:scale-110 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050d1a]/90 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />

      <div className="absolute right-3 top-3 flex gap-2">
        <button
          type="button" aria-label="Favorite"
          onClick={(e) => { e.stopPropagation(); onFav(im); }}
          className={`grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 backdrop-blur transition hover:scale-110 hover:border-accent ${im.isFavorite ? "text-pink-400 opacity-100" : "text-white opacity-0 group-hover:opacity-100"}`}
        >
          <Heart size={16} fill={im.isFavorite ? "currentColor" : "none"} />
        </button>
        <button
          type="button" aria-label="Delete"
          onClick={(e) => { e.stopPropagation(); onDelete(im); }}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur transition hover:scale-110 hover:border-danger hover:text-danger group-hover:opacity-100"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="absolute inset-x-3 bottom-3 flex translate-y-2 items-end justify-between gap-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="min-w-0 flex-1 truncate text-xs text-white/90">{im.prompt}</p>
        <Maximize2 size={16} className="shrink-0 text-accent" />
      </div>
    </motion.div>
  );
}

function Lightbox({ items, index, onClose, onNav, onFav, onDelete }) {
  const im = items[index];

  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onNav(-1);
      if (e.key === "ArrowRight") onNav(1);
    };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose, onNav]);

  if (!im) return null;
  const date = im.createdAt ? new Date(im.createdAt).toLocaleDateString() : "";
  const st = styleOf(im);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-[#02070f]/90 p-4 backdrop-blur-md"
    >
      <button type="button" onClick={(e) => { stop(e); onClose(); }} className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm transition hover:border-accent hover:text-accent">
        <ArrowLeft size={16} /> Back
      </button>
      <button type="button" aria-label="Close" onClick={(e) => { stop(e); onClose(); }} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 transition hover:border-accent hover:text-accent">
        <X size={18} />
      </button>
      {items.length > 1 && (
        <>
          <button type="button" aria-label="Previous" onClick={(e) => { stop(e); onNav(-1); }} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 transition hover:border-accent hover:text-accent sm:left-6">
            <ChevronLeft size={22} />
          </button>
          <button type="button" aria-label="Next" onClick={(e) => { stop(e); onNav(1); }} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 transition hover:border-accent hover:text-accent sm:right-6">
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <motion.div
        key={im._id}
        initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.3 }}
        className="flex max-h-full w-full max-w-3xl flex-col items-center"
      >
        <img onClick={stop} src={im.imageUrl} alt={im.prompt ?? "Generated image"} className="max-h-[68vh] max-w-full cursor-default rounded-2xl border border-white/15 object-contain shadow-[0_30px_80px_#000a]" />
        <p className="mt-4 max-w-2xl text-center text-sm text-white/85">{im.prompt}</p>
        <p className="mt-1 text-xs capitalize text-white/50">
          {[st && st.replace("-", " "), date, `${index + 1} / ${items.length}`].filter(Boolean).join(" · ")}
        </p>
        <div onClick={stop} className="mt-5 flex cursor-default flex-wrap justify-center gap-2">
          <button type="button" className="btn-ghost px-4" onClick={() => download(im.imageUrl)}><DownloadIcon size={16} />Save</button>
          <button type="button" className="btn-ghost px-4" onClick={() => onFav(im)}><Heart size={16} fill={im.isFavorite ? "currentColor" : "none"} />{im.isFavorite ? "Favorited" : "Favorite"}</button>
          {im._id && <Link className="btn-ghost px-4" to={`/gallery/${im._id}`}><ExternalLink size={16} />Details</Link>}
          <button type="button" className="btn-ghost px-4 hover:!border-danger hover:!text-danger" onClick={() => onDelete(im)}><Trash2 size={16} />Delete</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function GalleryFooter({ items, favoritesOnly }) {
  const data = useMemo(() => {
    const counts = {};
    items.forEach((i) => { const s = styleOf(i); if (s) counts[s] = (counts[s] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return {
      total: items.length,
      favs: items.filter((i) => i.isFavorite).length,
      styles: Object.keys(counts).length,
      top,
      max: top[0]?.[1] || 1,
    };
  }, [items]);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8 }}
      className="relative mt-24"
    >
      {items.length > 0 && (
        <>
          <p className="text-xs font-bold tracking-[0.35em] text-accent">YOUR STUDIO</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-5xl">Your creative <span className="grad-text">footprint.</span></h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div className="grid grid-cols-3 divide-x divide-white/15 border-y border-white/15">
              {[["Images", data.total], [favoritesOnly ? "Loved" : "Favorites", data.favs], ["Styles used", data.styles]].map(([l, v]) => (
                <div key={l} className="px-3 py-7 first:pl-0 sm:px-6">
                  <p className="font-display text-4xl font-light sm:text-5xl"><CountUp to={v} /></p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-white/60">{l}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-4 text-[11px] uppercase tracking-[0.25em] text-white/60">Most used styles</p>
              {data.top.length === 0 ? (
                <p className="text-sm text-white/50">Style details will show up here as you create more.</p>
              ) : (
                <div className="space-y-4">
                  {data.top.map(([name, n], i) => (
                    <div key={name}>
                      <div className="mb-1 flex justify-between text-sm capitalize"><span>{name.replace("-", " ")}</span><span className="text-white/60">{n}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                          initial={{ width: 0 }} whileInView={{ width: `${(n / data.max) * 100}%` }} viewport={{ once: true }}
                          transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-xs text-white/40">Based on the images loaded on this page.</p>
        </>
      )}

      <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/15 pt-10 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-display text-2xl font-semibold sm:text-3xl">Ready for the next one?</p>
          <p className="mt-1 text-sm text-white/65">Every great gallery starts with one more prompt.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/create" className="btn-primary"><Wand2 size={16} />Create image <ArrowRight size={16} /></Link>
          <Link to="/explore" className="btn-ghost"><Palette size={16} />Explore styles</Link>
        </div>
      </div>

      <p className="mt-10 pb-2 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Gen-i · Developed by <span className="font-semibold text-accent">360</span>
      </p>
    </motion.footer>
  );
}

export default function Gallery({ favoritesOnly = false }) {
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [del, setDel] = useState(null);
  const [open, setOpen] = useState(null);

  const load = useCallback(async (p) => {
    try {
      const r = await (favoritesOnly ? getFavorites() : getMyImages(p, 12));
      const list = toList(r.data ?? r).map(withId);
      const pg = r.pagination ?? r.data?.pagination;
      setPages(pg?.totalPages ?? pg?.pages ?? 1);
      setItems((prev) => {
        if (p === 1 || !prev) return list;
        const seen = new Set(prev.map((i) => i._id));
        return [...prev, ...list.filter((i) => !seen.has(i._id))];
      });
    } catch (e) { toast.error(errMsg(e)); setItems((x) => x ?? []); }
  }, [favoritesOnly]);

  useEffect(() => { setItems(null); setPage(1); setOpen(null); load(1); }, [load]);

  const fav = async (img) => {
    const v = !img.isFavorite;
    setItems((l) => (favoritesOnly && !v ? l.filter((i) => i._id !== img._id) : l.map((i) => (i._id === img._id ? { ...i, isFavorite: v } : i))));
    if (favoritesOnly && !v) setOpen(null);
    try { await setFavorite(img._id, v); } catch (e) { toast.error(errMsg(e)); load(1); }
  };

  const remove = async () => {
    try { await deleteImage(del._id); setItems((l) => l.filter((i) => i._id !== del._id)); toast.success("Image deleted"); } catch (e) { toast.error(errMsg(e)); }
    setDel(null);
  };

  const close = useCallback(() => setOpen(null), []);
  const nav = useCallback((d) => setOpen((o) => (o === null || !items?.length ? o : (o + d + items.length) % items.length)), [items]);
  const askDelete = (img) => { setOpen(null); setDel(img); };

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">{favoritesOnly ? "FAVORITES" : "GALLERY"}</p>
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-6xl">
          {favoritesOnly ? <>My <span className="grad-text">favorites</span></> : <>My <span className="grad-text">gallery</span></>}
        </h1>
        <p className="mt-2 text-white/65">{items ? `${items.length} image${items.length === 1 ? "" : "s"}${!favoritesOnly && page < pages ? "+" : ""}` : "Loading..."}</p>

        <div className="mt-6 inline-flex rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur">
          {tabs.map(([to, l]) => (
            <NavLink key={to} to={to} end className="relative rounded-full px-6 py-2 text-sm">
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="gtab" className="absolute inset-0 rounded-full bg-primary/30 ring-1 ring-accent/50" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className={`relative transition ${isActive ? "text-[#a8eaff]" : "text-white/60 hover:text-white"}`}>{l}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </motion.div>

      <div className="relative mt-10">
        {items === null ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-2xl" />)}</div>
        ) : items.length === 0 ? (
          <Empty text={favoritesOnly ? "No favorites yet. Tap the heart on an image." : undefined} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {items.map((im, i) => <Tile key={im._id ?? i} im={im} i={i} onOpen={setOpen} onFav={fav} onDelete={setDel} />)}
            </div>
            {!favoritesOnly && page < pages && (
              <div className="mt-10 text-center">
                <button className="btn-ghost px-8" onClick={() => { setPage(page + 1); load(page + 1); }}>Load more</button>
              </div>
            )}
          </>
        )}
      </div>

      {items !== null && <GalleryFooter items={items} favoritesOnly={favoritesOnly} />}

      <AnimatePresence>
        {open !== null && items?.[open] && (
          <Lightbox items={items} index={open} onClose={close} onNav={nav} onFav={fav} onDelete={askDelete} />
        )}
      </AnimatePresence>

      {del && <ConfirmModal danger title="Delete image?" text="This permanently removes the image and all its storage." confirm="Delete" onConfirm={remove} onCancel={() => setDel(null)} />}
    </div>
  );
}