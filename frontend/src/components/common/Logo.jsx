import { Link } from "react-router-dom";

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="geniG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2465c9" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#geniG)" />
      <path d="M32.43 11.43A11 11 0 1 0 35 18.5H25.5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 38.5H29" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M36.5 33.8l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="#fff" />
    </svg>
  );
}

export default function Logo({ to = "/", size = 36, text = true }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight">
      <LogoMark size={size} />
      {text && (
        <span>
          Gen<span className="grad-text">-i</span>
        </span>
      )}
    </Link>
  );
}