// Tu Huella · versión vectorial (SVG) — alternativa sin WebGL y miniaturas ligeras.
// Comparte parámetros con la escultura 3D para mantener el mismo lenguaje visual.
import { seeded } from "../core/dom.js";
import { huellaParams } from "./huella-params.js";

export function huellaSVG(h, { uid = "h", animated = false } = {}) {
  const p = huellaParams(h || {});
  const rnd = seeded(p.seedStr + "svg");
  const [c1, c2, c3] = p.palette;
  const cx = 150, cy = 142;
  const sx = 0.86 * p.stretch[0], sy = 1.02 * p.stretch[1];
  const rot = p.tilt[2] * 40 + p.tilt[0] * 10;
  const f1 = 2 + Math.round(p.freq), f2 = 3 + Math.round(p.freq * 1.7);
  const ph = [rnd() * 6.28, rnd() * 6.28];
  const geometric = p.family === "geometrica";

  const radius = (a, r, k) => {
    const aa = p.symmetry > 0.5 ? Math.abs(((a + Math.PI) % (2 * Math.PI)) - Math.PI) : a;
    return r * (1 + p.amp * 0.55 * (Math.sin(aa * f1 + ph[0] + k * 0.35) * 0.65 + Math.sin(aa * f2 + ph[1] - k * 0.2) * 0.35));
  };
  const blob = (r, k) => {
    const N = geometric ? 9 : 72, pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + (geometric ? k * 0.12 : 0);
      const rr = radius(a, r, k);
      pts.push([cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy]);
    }
    if (geometric) return "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + "Z";
  };

  const L = 5 + p.layers;
  let layers = "";
  for (let i = 0; i < L; i++) {
    const r = 96 * (1 - i / (L + 1.5));
    layers += `<path d="${blob(r, i)}" fill="url(#${uid}-g${i % 3})" fill-opacity="${(0.2 + i * 0.03).toFixed(2)}" stroke="#fff" stroke-opacity=".85" stroke-width=".7"/>`;
  }
  let contours = "";
  const nl = p.lines + 4;
  for (let i = 0; i < nl; i++) contours += `<path d="${blob(92 * (1 - i / (nl + 2)) , i * 0.6 + 0.3)}" fill="none" stroke="#fff" stroke-opacity="${(0.35 + 0.4 * (i / nl)).toFixed(2)}" stroke-width=".55"/>`;
  if (geometric) {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = radius(a, 96, 0); contours += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * rr * sx).toFixed(1)}" y2="${(cy + Math.sin(a) * rr * sy).toFixed(1)}" stroke="#fff" stroke-opacity=".45" stroke-width=".6"/>`; }
  }
  let ribbons = "";
  if (p.parts.ribbons) {
    const n = p.family === "orbital" ? p.ribbons + 1 : 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 180 + rnd() * 30;
      ribbons += `<g transform="rotate(${a.toFixed(0)} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${110 + i * 6}" ry="${34 + rnd() * 20}" fill="none" stroke="url(#${uid}-g${(i + 1) % 3})" stroke-opacity=".32" stroke-width="${12 + rnd() * 8}"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${110 + i * 6}" ry="${34 + rnd() * 2}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6"/></g>`;
    }
  }
  let orbits = "";
  for (let i = 0; i < p.orbits; i++) {
    const a = -25 + rnd() * 50, rx = 128 + i * 8, ry = 58 + rnd() * 26;
    orbits += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry.toFixed(0)}" transform="rotate(${a.toFixed(0)} ${cx} ${cy})" fill="none" stroke="${i % 2 ? c2 : c1}" stroke-opacity=".75" stroke-width=".8"/>`;
    const t = rnd() * 6.28, rad = (a * Math.PI) / 180;
    const ex = Math.cos(t) * rx, ey = Math.sin(t) * ry;
    orbits += `<circle cx="${(cx + ex * Math.cos(rad) - ey * Math.sin(rad)).toFixed(1)}" cy="${(cy + ex * Math.sin(rad) + ey * Math.cos(rad)).toFixed(1)}" r="${(4 + rnd() * 4).toFixed(1)}" fill="url(#${uid}-pearl${i % 3})"/>`;
  }
  orbits += `<ellipse cx="${cx}" cy="${cy}" rx="138" ry="92" transform="rotate(${(30 + rnd() * 40).toFixed(0)} ${cx} ${cy})" fill="none" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 7" opacity=".8"/>`;
  for (let i = 0; i < p.satellites; i++) {
    const a = rnd() * 6.28, r = 120 + rnd() * 30;
    orbits += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.8).toFixed(1)}" r="${(1.2 + rnd() * 2).toFixed(1)}" fill="${[c1, c2, c3][i % 3]}" opacity=".8"/>`;
  }
  const pearl = (k, c) => `<radialGradient id="${uid}-pearl${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".9"/></radialGradient>`;
  const spin = animated ? `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${Math.round(140 - p.pace * 80)}s" repeatCount="indefinite"/>` : "";

  return `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tu Huella">
    <defs>
      <radialGradient id="${uid}-bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${c1}" stop-opacity=".22"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#f7f6fb"/></radialGradient>
      <linearGradient id="${uid}-g0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
      <linearGradient id="${uid}-g1" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${uid}-g2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c3}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
      <radialGradient id="${uid}-core"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".9"/><stop offset=".6" stop-color="${c1}" stop-opacity=".35"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${uid}-shadow"><stop offset="0" stop-color="${c1}" stop-opacity=".45"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
      ${pearl(0, c1)}${pearl(1, c2)}${pearl(2, c3)}
    </defs>
    <rect width="300" height="300" fill="url(#${uid}-bg)"/>
    <ellipse cx="${cx}" cy="270" rx="70" ry="9" fill="url(#${uid}-shadow)"/>
    <g transform="rotate(${rot.toFixed(1)} ${cx} ${cy})">${ribbons}<g>${layers}${contours}</g></g>
    <circle cx="${cx}" cy="${cy}" r="44" fill="url(#${uid}-core)"/>
    <g>${orbits}${spin}</g>
  </svg>`;
}
