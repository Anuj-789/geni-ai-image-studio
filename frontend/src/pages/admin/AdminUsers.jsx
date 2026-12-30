import { useEffect, useState, lazy, Suspense } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Search, BadgeCheck, ShieldAlert } from "lucide-react";
import { getUsers, blockUser, unblockUser } from "../../services/adminService";
import { errMsg, toList } from "../../services/api";
import ConfirmModal from "../../components/common/ConfirmModal";

const Scene3D = lazy(() => import("../../components/common/Scene3D"));

const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,.65)]";
const tabs = [["", "All"], ["verified", "Verified"], ["unverified", "Unverified"]];

export default function AdminUsers() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [target, setTarget] = useState(null);

  const load = () => getUsers({ page, limit: 10, search: q || undefined, status: status || undefined }).then((r) => {
    setRows(toList(r.data ?? r)); const p = r.pagination ?? r.data?.pagination; setPages(p?.totalPages ?? p?.pages ?? 1);
  }).catch((e) => { toast.error(errMsg(e)); setRows([]); });
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [q, status, page]); // eslint-disable-line

  const toggle = async () => {
    try { await (target.isBlocked ? unblockUser(target._id) : blockUser(target._id)); toast.success(target.isBlocked ? "User unblocked" : "User blocked"); load(); } catch (e) { toast.error(errMsg(e)); }
    setTarget(null);
  };

  return (
    <div className={`relative ${shadow}`}>
      <Suspense fallback={null}><Scene3D /></Suspense>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
        <p className="text-xs font-bold tracking-[0.35em] text-accent">ADMIN</p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-6xl"><span className="grad-text">Users</span></h1>
        <p className="mt-2 text-white/65">Search, filter and manage accounts.</p>
      </motion.div>

      <div className="relative mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45" />
          <input className="input !pl-11" placeholder="Search name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <div className="flex gap-1 rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur">
          {tabs.map(([v, l]) => (
            <button
              key={l} type="button" onClick={() => { setStatus(v); setPage(1); }}
              className={`rounded-full px-5 py-2 text-sm transition ${status === v ? "bg-gradient-to-r from-primary to-accent font-semibold text-bg" : "text-white/65 hover:text-white"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
        className="relative mt-6 overflow-x-auto rounded-3xl border border-white/15 bg-white/5 backdrop-blur">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-[0.18em] text-white/50">
            <tr><th className="p-4">User</th><th>Role</th><th>Verified</th><th>Images</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {rows === null ? (
              <tr><td className="p-8 text-white/60" colSpan={6}>Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="p-8 text-white/60" colSpan={6}>No users found.</td></tr>
            ) : rows.map((u, i) => (
              <motion.tr
                key={u._id}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className="border-b border-white/10 transition last:border-0 hover:bg-white/[0.04]"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent font-bold text-bg">
                      {u.profileImage ? <img src={u.profileImage} alt="" className="h-full w-full object-cover" /> : u.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{u.name}</p>
                      <p className="truncate text-xs text-white/55">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${u.role === "admin" ? "bg-violet-500/20 text-violet-300" : "bg-white/10 text-white/70"}`}>{u.role}</span>
                </td>
                <td>
                  {u.isEmailVerified
                    ? <span className="inline-flex items-center gap-1 text-success"><BadgeCheck size={15} />Yes</span>
                    : <span className="text-white/45">No</span>}
                </td>
                <td>{u.imageCount ?? u.imagesCount ?? "-"}</td>
                <td>
                  {u.isBlocked
                    ? <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300"><ShieldAlert size={13} />Blocked</span>
                    : <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">Active</span>}
                </td>
                <td className="pr-4 text-right">
                  {u.role !== "admin" && (
                    <button className={u.isBlocked ? "btn-ghost px-3 py-2" : "btn-danger px-3 py-2"} onClick={() => setTarget(u)}>
                      {u.isBlocked ? "Unblock" : "Block"}
                    </button>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {pages > 1 && (
        <div className="relative mt-5 flex items-center justify-center gap-3">
          <button className="btn-ghost px-4 py-2" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span className="text-sm text-white/60">{page} / {pages}</span>
          <button className="btn-ghost px-4 py-2" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      {target && (
        <ConfirmModal
          danger={!target.isBlocked}
          title={`${target.isBlocked ? "Unblock" : "Block"} ${target.name}?`}
          text={target.isBlocked ? "They will need to log in again." : "They will be logged out and unable to log in."}
          confirm={target.isBlocked ? "Unblock" : "Block"}
          onConfirm={toggle} onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}