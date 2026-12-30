import { useRef } from "react";

const clean = (s) => s.replace(/[^a-zA-Z0-9]/g, "");

export default function OtpInput({ length = 8, value, onChange }) {
  const refs = useRef([]);
  const chars = Array.from({ length }, (_, i) => value[i] || "");
  const setAt = (i, c) => { const a = [...chars]; a[i] = c; onChange(a.join("")); };
  return (
    <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
      onPaste={(e) => { e.preventDefault(); const t = clean(e.clipboardData.getData("text")).slice(0, length); onChange(t); refs.current[Math.min(t.length, length - 1)]?.focus(); }}>
      {chars.map((c, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} value={c} maxLength={1} autoCapitalize="off" autoComplete="one-time-code" aria-label={`Character ${i + 1}`}
          className="input h-12 w-full px-0 text-center font-display text-lg sm:h-14 sm:text-xl"
          onChange={(e) => { const v = clean(e.target.value).slice(-1); setAt(i, v); if (v && i < length - 1) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !chars[i] && i > 0) refs.current[i - 1]?.focus(); }} />
      ))}
    </div>
  );
}