// Esfera geodésica (El Núcleo / Identidad viva) dibujada en canvas — versión SYNAPSE WHITE.
// Icosaedro subdividido; rota suavemente; se pausa fuera de pantalla.
// Opción `lit`: grupos de vértices iluminados con colores (experiencias completadas).

function icosphere(level = 2) {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => {
      const k = a < b ? a + "_" + b : b + "_" + a;
      if (cache.has(k)) return cache.get(k);
      v.push(norm([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2])); cache.set(k, v.length - 1); return v.length - 1;
    };
    for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    f = nf;
  }
  const edges = new Set();
  for (const [a, b, c] of f) for (const [x, y] of [[a, b], [b, c], [c, a]]) edges.add(x < y ? x + "_" + y : y + "_" + x);
  return { v, e: [...edges].map((k) => k.split("_").map(Number)) };
}
function norm(p) { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; }
export const GEO = icosphere(2);

/** Convierte "#RRGGBB" o "rgb(r, g, b)" en "r,g,b". */
export function hexRgb(c) {
  c = String(c || "").trim();
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(/[ ,/]+/).slice(0, 3).map((v) => Math.round(parseFloat(v))).join(",");
  const n = parseInt((c.replace("#", "") || "7B6BFF").padEnd(6, "0").slice(0, 6), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}
/** Color de acento actual (lee la variable CSS, incluso durante la transición). */
export const cssAccent = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#7B6BFF";

/** Asigna colores a vértices: cada grupo ilumina `n` vértices cercanos a una dirección determinista. */
export function litMap(groups = []) {
  const map = new Map();
  groups.forEach((g, gi) => {
    let h = 7; for (const ch of String(g.seed ?? gi)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const dir = GEO.v[h % GEO.v.length];
    GEO.v.map((p, i) => [i, (p[0] - dir[0]) ** 2 + (p[1] - dir[1]) ** 2 + (p[2] - dir[2]) ** 2])
      .sort((a, b) => a[1] - b[1]).slice(0, g.n || 8)
      .forEach(([i]) => { if (!map.has(i)) map.set(i, g.color); });
  });
  return map;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{speed?:number, tilt?:number, scale?:number, lit?:Map, locked?:boolean, glow?:boolean}} o
 */
export function mountSphere(canvas, o = {}) {
  const ctx = canvas.getContext("2d");
  let { speed = 0.18, tilt = 0.32, scale = 0.42, lit = new Map(), locked = false, glow = true } = o;
  let w = 0, h = 0, raf = 0, angle = o.angle || 0.6, last = performance.now(), visible = true, pulse = 0, zoom = 1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const acc = hexRgb(cssAccent());
    const R = Math.min(w, h) * scale * zoom * (1 + Math.sin(pulse) * 0.01);
    const cx = w / 2, cy = h / 2;
    if (glow) {
      const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.5);
      g.addColorStop(0, `rgba(${acc},${locked ? 0.1 : 0.22})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(tilt), st = Math.sin(tilt);
    const P = GEO.v.map(([x, y, z]) => {
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const k = (1.9 / (1.9 - z2 * 0.35)) * 0.85;
      return [cx + x1 * R * k, cy + y2 * R * k, z2];
    });
    for (const pass of [0, 1]) {
      ctx.beginPath();
      for (const [a, b] of GEO.e) {
        const front = (P[a][2] + P[b][2]) / 2 > 0;
        if ((pass === 1) !== front) continue;
        ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]);
      }
      ctx.strokeStyle = pass ? (locked ? "rgba(29,29,31,.32)" : "rgba(29,29,31,.5)") : "rgba(29,29,31,.07)";
      ctx.lineWidth = pass ? 0.9 : 0.7;
      ctx.stroke();
    }
    // Vértices: iluminados (color) o neutros
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; const c = lit.get(i);
      if (p[2] < -0.1 && !c) continue;
      const depth = (p[2] + 1) / 2;
      if (c) {
        ctx.fillStyle = `rgba(${hexRgb(c)},${0.35 + depth * 0.65})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 2 + depth * 2.6, 0, 6.283); ctx.fill();
      } else if (p[2] > 0.2) {
        ctx.fillStyle = `rgba(29,29,31,${0.25 * depth})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 0.9 + depth, 0, 6.283); ctx.fill();
      }
    }
    // Corazón luminoso
    const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
    g2.addColorStop(0, `rgba(255,255,255,${locked ? 0.6 : 0.95})`); g2.addColorStop(0.35, `rgba(${acc},${locked ? 0.18 : 0.45})`); g2.addColorStop(1, `rgba(${acc},0)`);
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, 6.283); ctx.fill();
  }

  function loop(now) {
    const dt = Math.min(64, now - last); last = now;
    if (visible && !document.hidden) { if (!reduce) { angle += speed * dt * 0.001; pulse += dt * 0.002; } draw(); }
    raf = requestAnimationFrame(loop);
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);
  resize();
  raf = requestAnimationFrame(loop);

  return {
    stop() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); },
    set(opts) { ({ speed = speed, lit = lit, locked = locked, scale = scale } = { speed, lit, locked, scale, ...opts }); },
    zoomTo(z, ms = 900) {
      const z0 = zoom, t0 = performance.now();
      const step = (n) => { const k = Math.min(1, (n - t0) / ms); zoom = z0 + (z - z0) * (1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
  };
}
