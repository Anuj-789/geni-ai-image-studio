import { motion } from "framer-motion";

export default function ConfirmModal({ title, text, confirm = "Confirm", danger, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-5 backdrop-blur-sm" onClick={onCancel}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()} className="glass w-full max-w-sm rounded-2xl p-6">
        <h3 className="font-display text-xl font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted">{text}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm}>{confirm}</button>
        </div>
      </motion.div>
    </div>
  );
}
