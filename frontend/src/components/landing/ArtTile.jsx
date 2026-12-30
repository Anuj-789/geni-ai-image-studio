const palettes = [
  ["#2465c9", "#06b6d4", "#a8eaff"], ["#7c3aed", "#22d3ee", "#f0abfc"], ["#0ea5e9", "#1e3a8a", "#fde68a"],
  ["#0f766e", "#38bdf8", "#bbf7d0"], ["#be185d", "#3b82f6", "#fecdd3"], ["#1d4ed8", "#a855f7", "#67e8f9"],
];
export default function ArtTile({ i = 0, className = "", children }) {
  const [a, b, c] = palettes[i % palettes.length];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
      <div className="absolute -left-6 top-6 h-32 w-32 rounded-full opacity-70 blur-2xl" style={{ background: c }} />
      <div className="absolute -right-6 bottom-0 h-40 w-40 rounded-full opacity-50 blur-3xl" style={{ background: b }} />
      <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 200 200" preserveAspectRatio="none">
        <path d={`M0 ${140 - i * 6} Q 50 ${80 + i * 8} 100 ${130} T 200 ${90 + i * 5} V200 H0Z`} fill="rgba(255,255,255,.18)" />
        <circle cx={140 - i * 6} cy={50 + i * 4} r="18" fill="rgba(255,255,255,.7)" />
      </svg>
      {children}
    </div>
  );
}
