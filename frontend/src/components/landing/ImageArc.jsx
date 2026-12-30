import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring, easeInOut } from "framer-motion";
import ArtTile from "./ArtTile";

const found = import.meta.glob("/src/assets/hero/*.{jpg,jpeg,png,webp,avif}", { eager: true, import: "default" });
const imgs = Object.keys(found).sort().map((k) => found[k]);

const cards = [
  { rotate: -9, y: 0, hide: true },
  { rotate: -5, y: 36 },
  { rotate: 0, y: 72 },
  { rotate: 5, y: 36 },
  { rotate: 9, y: 0, hide: true },
];

// [bahar jaana shuru, poora gayab, wapas aana shuru, wapas set]
const TIMING = {
  2: [0.15, 0.38, 0.55, 0.8],
  1: [0.22, 0.42, 0.5, 0.72],
  0: [0.3, 0.45, 0.48, 0.64],
};

function ArcCard({ c, i, src, progress }) {
  const dir = Math.sign(i - 2);
  const dist = Math.abs(i - 2);
  const [a, b, d, e] = TIMING[dist];
  const input = [0, a, b, d, e, 1];
  const opt = { ease: easeInOut };
  const far = dir * (480 + dist * 220);
  const turn = c.rotate + dir * 16;
  const shrink = dir === 0 ? 0.88 : 0.96;

  const x = useTransform(progress, input, [0, 0, far, far, 0, 0], opt);
  const opacity = useTransform(progress, input, [1, 1, 0, 0, 1, 1], opt);
  const rotate = useTransform(progress, input, [c.rotate, c.rotate, turn, turn, c.rotate, c.rotate], opt);
  const scale = useTransform(progress, input, [1, 1, shrink, shrink, 1, 1], opt);
  const blur = useTransform(progress, input, [0, 0, 10, 10, 0, 0], opt);
  const filter = useTransform(blur, (v) => `blur(${v}px)`);

  return (
    <motion.div
      style={{ x, opacity, rotate, scale, filter, y: c.y }}
      className={`${c.hide ? "hidden md:block" : ""} relative aspect-[3/4.4] w-[34vw] max-w-[250px] shrink-0 overflow-hidden rounded-3xl border border-white/30 shadow-[0_25px_60px_#050d1a99] will-change-transform md:w-[19vw]`}
    >
      <ArtTile i={i} className="absolute inset-0 h-full w-full" />
      {src && <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
    </motion.div>
  );
}

export default function ImageArc() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 40, damping: 26, mass: 1.2, restDelta: 0.0003 });

  return (
<section ref={ref} className="relative -mt-4 overflow-x-clip pb-40 pt-0 sm:-mt-8 sm:pb-56">      <div className="mx-auto flex max-w-[1400px] justify-center gap-3 px-3 sm:gap-5">
        {cards.map((c, i) => (
          <ArcCard key={i} c={c} i={i} src={imgs[i]} progress={progress} />
        ))}
      </div>
    </section>
  );
}