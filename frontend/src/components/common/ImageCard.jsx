import { Heart, Download, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export const download = async (url, name = "gen-i.png") => {
  try {
    const b = await (await fetch(url)).blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; a.click();
    URL.revokeObjectURL(a.href);
  } catch { window.open(url, "_blank"); }
};

export default function ImageCard({ img, onFav, onDelete }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="group card overflow-hidden transition hover:-translate-y-1 hover:border-primary/60">
      <div className="relative aspect-square overflow-hidden bg-white/5">
        <Link to={`/gallery/${img._id}`}>
          <img src={img.imageUrl} alt={img.prompt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </Link>
        <button aria-label="Favorite" onClick={() => onFav?.(img)} className={`absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full border border-white/20 backdrop-blur ${img.isFavorite ? "bg-danger/30 text-danger" : "bg-black/30 text-white"}`}>
          <Heart size={18} fill={img.isFavorite ? "currentColor" : "none"} />
        </button>
        <div className="absolute inset-x-2 bottom-2 flex gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
          <button aria-label="Download" onClick={() => download(img.imageUrl)} className="grid h-10 w-10 place-items-center rounded-lg bg-black/50 backdrop-blur"><Download size={16} /></button>
          {onDelete && <button aria-label="Delete" onClick={() => onDelete(img)} className="grid h-10 w-10 place-items-center rounded-lg bg-black/50 text-danger backdrop-blur"><Trash2 size={16} /></button>}
        </div>
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-medium">{img.prompt}</p>
        <p className="mt-1 text-xs capitalize text-muted">{img.style || "default"}{img.version > 1 ? ` · v${img.version}` : ""}</p>
      </div>
    </motion.div>
  );
}
