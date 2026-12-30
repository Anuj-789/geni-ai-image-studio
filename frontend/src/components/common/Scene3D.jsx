import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

const COUNT = 700;
const RADIUS = 2.2;

function makeSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function Sparkles() {
  const mouse = useRef({ x: 99, y: 99 });

  useEffect(() => {
    const move = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const leave = () => { mouse.current.x = 99; mouse.current.y = 99; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
    };
  }, []);

  const data = useMemo(() => {
    const base = new Float32Array(COUNT * 3);
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const offs = new Float32Array(COUNT * 2);
    const phase = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      base[i * 3] = (Math.random() - 0.5) * 22;
      base[i * 3 + 1] = (Math.random() - 0.5) * 13;
      base[i * 3 + 2] = -4 + Math.random() * 5;
      phase[i] = Math.random() * Math.PI * 2;
    }
    return { base, positions, colors, offs, phase, sprite: makeSprite() };
  }, []);

  const geo = useRef();

  useFrame((st, dt) => {
    const { base, positions, colors, offs, phase } = data;
    const t = st.clock.elapsedTime;
    const mx = mouse.current.x * st.viewport.width * 0.5;
    const my = mouse.current.y * st.viewport.height * 0.5;
    const k = Math.min(1, dt * 6);

    for (let i = 0; i < COUNT; i++) {
      const bx = base[i * 3] + Math.sin(t * 0.2 + phase[i]) * 0.15;
      const by = base[i * 3 + 1] + Math.cos(t * 0.25 + phase[i]) * 0.15;
      const dx = bx - mx, dy = by - my;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
      const infl = Math.max(0, 1 - d / RADIUS);

      offs[i * 2] += ((dx / d) * infl * 1.5 - offs[i * 2]) * k;
      offs[i * 2 + 1] += ((dy / d) * infl * 1.5 - offs[i * 2 + 1]) * k;

      positions[i * 3] = bx + offs[i * 2];
      positions[i * 3 + 1] = by + offs[i * 2 + 1];
      positions[i * 3 + 2] = base[i * 3 + 2];

      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.5 + phase[i] * 6));
      colors[i * 3] = 0.5 * tw + infl * 0.5;
      colors[i * 3 + 1] = 0.8 * tw + infl * 0.2;
      colors[i * 3 + 2] = tw + infl * 0.1;
    }
    geo.current.attributes.position.needsUpdate = true;
    geo.current.attributes.color.needsUpdate = true;
  });

  return (
    <points>
      <bufferGeometry ref={geo}>
        <bufferAttribute attach="attributes-position" count={COUNT} array={data.positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={COUNT} array={data.colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        map={data.sprite}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export default function Scene3D() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 55 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <Sparkles />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-[#050d1a]/40 via-transparent to-[#050d1a]/80" />
    </div>
  );
}