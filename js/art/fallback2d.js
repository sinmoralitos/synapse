// Alternativas sin WebGL (Canvas 2D / SVG) con el mismo lenguaje visual, a menor coste.
import { seeded, rgba } from "../core/dom.js";
import { huellaSVG } from "./huella-svg.js";
import { ZONES } from "../data/park.js";
import { soften } from "./huella-params.js";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

/** Rasteriza un SVG a un lienzo cuadrado. */
export async function svgToCanvas(svg, size = 1080) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement("canvas"); c.width = c.height = size; c.getContext("2d").drawImage(img, 0, 0, size, size); return c;
  } finally { URL.revokeObjectURL(url); }
}

/* ------------------------------------------------------------- Tu Huella (SVG) */
export function mountHuella2D(host, data) {
  let current = data;
  const paint = () => { host.innerHTML = `<div class="art-svg">${huellaSVG(current, { uid: "h2d", animated: !reduce() })}</div>`; };
  paint();
  return {
    kind: "svg", update(next) { current = next; paint(); },
    renderSquare: (size) => svgToCanvas(huellaSVG(current, { uid: "hx" }), size),
    snapshot: async () => (await svgToCanvas(huellaSVG(current, { uid: "hs" }), 600)).toDataURL("image/png"),
    togglePause() { host.classList.toggle("is-paused"); return host.classList.contains("is-paused"); },
    reset() {}, dispose() { host.innerHTML = ""; },
  };
}

/* ------------------------------------------------------------- Canvas 2D base */
function canvasLoop(host, draw, label) {
  host.innerHTML = `<canvas class="art-canvas" aria-label="${label}"></canvas>`;
  const c = host.querySelector("canvas"), ctx = c.getContext("2d");
  let w = 1, h = 1, raf = 0, t = 0, last = performance.now(), paused = false, alive = true;
  const resize = () => { const r = c.getBoundingClientRect(); const d = Math.min(1.5, devicePixelRatio || 1); w = r.width; h = r.height; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(resize); ro.observe(c); resize();
  const loop = (now) => { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.min(64, now - last); last = now; if (!paused && !document.hidden) t += dt / 1000 * (reduce() ? 0.3 : 1); draw(ctx, w, h, t); };
  raf = requestAnimationFrame(loop);
  return {
    canvas: c, get time() { return t; }, set time(v) { t = v; },
    togglePause() { paused = !paused; return paused; },
    renderSquare(size) { const o = document.createElement("canvas"); o.width = o.height = size; const x = o.getContext("2d"); draw(x, size, size, t); return o; },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); host.innerHTML = ""; },
  };
}

/* ------------------------------------------------------------- Tu Reflejo (2D) */
export function mountReflejo2D(host, interp, { onPhase } = {}) {
  const P = interp.params, rnd = seeded(String(P.seed) + "2d");
  const pal = (P.palette.length ? P.palette : ["#C9CCD6"]).map((c) => soften(c, 0.15));
  while (pal.length < 4) pal.push(soften(pal[0], 0.4));
  const ribbons = Array.from({ length: 4 + (P.zoneW?.crea || 0) }, (_, i) => ({ a: rnd() * 6.28, r: 0.35 + rnd() * 0.25, s: (rnd() - 0.5) * 2, col: pal[i % pal.length], w: 30 + rnd() * 40 }));
  const nodes = Array.from({ length: 18 + (P.zoneW?.explora || 0) * 10 }, () => ({ x: (rnd() - 0.5) * 0.9, y: (rnd() - 0.5) * 0.7 }));
  const parts = Array.from({ length: 220 }, (_, i) => ({ x: (rnd() - 0.5) * 1.2, y: (rnd() - 0.5) * 0.9, sx: (rnd() - 0.5) * 4, sy: (rnd() - 0.5) * 4, c: pal[i % pal.length], r: 0.6 + rnd() * 2 }));
  let phase = -1;
  const L = canvasLoop(host, (ctx, w, h, t) => {
    const p = t >= 6.6 ? 3 : t >= 4.8 ? 2 : t >= 2.3 ? 1 : 0;
    if (p !== phase && ctx.canvas === L?.canvas) { phase = p; onPhase && onPhase(p); }
    const conv = ease(t / 2.3), grow = ease((t - 1.6) / 3), rev = ease((t - 4.2) / 2);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.42, S = Math.min(w, h);
    pal.forEach((c, i) => { const g = ctx.createRadialGradient(cx + Math.cos(i * 2) * S * 0.2, cy + Math.sin(i * 2) * S * 0.15, 0, cx, cy, S * 0.55); g.addColorStop(0, rgba(c, 0.22 * conv)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
    ribbons.forEach((r) => {
      for (let k = 0; k < 26; k++) {
        const f = k / 26, a = r.a + t * 0.05 * r.s;
        ctx.beginPath();
        for (let u = 0; u <= grow; u += 0.02) {
          const ang = a + u * 4.2, rr = S * r.r * (0.5 + Math.sin(u * Math.PI) * 0.6) + f * r.w * Math.sin(u * Math.PI);
          const x = cx + Math.cos(ang) * rr * 1.2, y = cy + Math.sin(ang) * rr * 0.65 + Math.sin(u * 9 + t) * 6;
          u === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(r.col, 0.08 + 0.1 * Math.sin(f * Math.PI)); ctx.lineWidth = 1; ctx.stroke();
      }
    });
    ctx.strokeStyle = rgba(pal[0], 0.35 * conv); ctx.lineWidth = 0.8;
    nodes.forEach((n, i) => { const m = nodes[(i * 7 + 3) % nodes.length]; ctx.beginPath(); ctx.moveTo(cx + n.x * S, cy + n.y * S); ctx.lineTo(cx + m.x * S, cy + m.y * S); ctx.stroke(); });
    parts.forEach((q) => { const x = cx + (q.sx + (q.x - q.sx) * conv) * S * 0.6, y = cy + (q.sy + (q.y - q.sy) * conv) * S * 0.6; ctx.fillStyle = rgba(q.c, 0.8); ctx.beginPath(); ctx.arc(x, y, q.r, 0, 6.283); ctx.fill(); });
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * (0.16 + rev * 0.08));
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.3, rgba(pal[0], 0.55)); g.addColorStop(1, rgba(pal[0], 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, S * 0.3, 0, 6.283); ctx.fill();
  }, "Tu Reflejo");
  return { kind: "canvas", ...L, PHASES: null, skip() { if (L.time < 6.6) L.time = 6.6; }, snapshot: () => L.canvas.toDataURL("image/png"), reset() {} };
}

/* ------------------------------------------------------------- Identidad viva (2D) */
export function mountIdentity2D(host, getState) {
  let s = getState();
  const L = canvasLoop(host, (ctx, w, h, t) => {
    const ids = Object.keys(s.completions), n = ids.length, rnd = seeded("id2d" + ids.join());
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 - 8, R = Math.min(w, h) * 0.34;
    const sh = ctx.createRadialGradient(cx, cy + R * 1.25, 0, cx, cy + R * 1.25, R); sh.addColorStop(0, "rgba(0,0,0,.18)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.25, R, R * 0.22, 0, 0, 6.283); ctx.fill();
    ids.forEach((id, i) => {
      const col = ZONES[s.completions[id].zone]?.color || "#7B6BFF";
      const a = i * 2.4 + t * 0.2, r = R * (0.25 + rnd() * 0.4);
      const g = ctx.createRadialGradient(cx + Math.cos(a) * r, cy + Math.sin(a * 0.8) * r * 0.6, 0, cx + Math.cos(a) * r, cy + Math.sin(a * 0.8) * r * 0.6, R * 0.35);
      g.addColorStop(0, rgba(col, 0.7)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); core.addColorStop(0, "rgba(255,255,255,1)"); core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, 6.283); ctx.fill();
    const glass = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    glass.addColorStop(0, "rgba(255,255,255,.55)"); glass.addColorStop(0.7, "rgba(240,238,250,.08)"); glass.addColorStop(1, "rgba(200,195,230,.35)");
    ctx.fillStyle = glass; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2; ctx.stroke();
    const zones = [...new Set(ids.map((id) => s.completions[id].zone))];
    zones.forEach((z, i) => { ctx.strokeStyle = rgba(ZONES[z].color, 0.7); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(cx, cy, R * (1.25 + i * 0.06), R * 0.32, -0.4 + i * 0.5 + t * 0.03, 0, 6.283); ctx.stroke(); });
  }, "Identidad viva");
  return { kind: "canvas", ...L, refresh() { s = getState(); }, reset() {} };
}
