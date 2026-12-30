import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const items = {
  realistic: "close-up portrait of an elderly fisherman at sunrise, ultra realistic photograph, natural light",
  anime: "anime girl with long hair under cherry blossom trees, vivid colors, anime illustration",
  "3d-art": "cute 3D rendered robot holding a flower, pixar style, smooth glossy materials",
  cartoon: "funny cartoon cat chef cooking in a kitchen, bold outlines, playful colors",
  cyberpunk: "rainy neon city street at night with a lone samurai, cyberpunk style",
  fantasy: "majestic dragon flying over a castle on a mountain, epic fantasy art",
  watercolor: "misty mountain lake with a small boat, soft watercolor painting, dreamy washes",
  cinematic: "astronaut standing in a desert at sunset, cinematic movie still, dramatic lighting",
  "oil-painting": "vase of sunflowers on a wooden table, classic oil painting, thick brush strokes",
  minimalist: "single paper boat on calm water, minimalist flat design, clean shapes, pastel colors",
};

const dir = "src/assets/styles";
await mkdir(dir, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (b) => createHash("md5").update(b).digest("hex");

const seen = new Set();
for (const f of await readdir(dir)) {
  if (f.endsWith(".jpg")) seen.add(hash(await readFile(`${dir}/${f}`)));
}

let n = 0;
for (const [id, prompt] of Object.entries(items)) {
  n++;
  const file = `${dir}/${id}.jpg`;
  try {
    const cur = await readFile(file);
    if (cur.length > 20000) { console.log("skip (already good)", id); continue; }
  } catch {}

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=672&height=768&seed=${n * 137}&nologo=true`;
  let ok = false;
  for (let t = 1; t <= 6 && !ok; t++) {
    try {
      const res = await fetch(url);
      const type = res.headers.get("content-type") || "";
      if (!res.ok || !type.startsWith("image")) throw new Error(`bad response ${res.status} ${type}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const h = hash(buf);
      if (buf.length < 20000) throw new Error("too small");
      if (seen.has(h)) throw new Error("duplicate image");
      seen.add(h);
      await writeFile(file, buf);
      console.log("saved", id, Math.round(buf.length / 1024) + "KB");
      ok = true;
    } catch (e) {
      console.log("retry", id, t, String(e));
      await wait(15000);
    }
  }
  if (!ok) console.log("FAILED", id, "- script dobara chalao");
  await wait(12000);
}