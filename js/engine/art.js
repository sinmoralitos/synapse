// Arte generativo vectorial: composición de Tu Huella y gráficos de marcador para TÚ.
import { seeded } from "../core/dom.js";
import { SCENES, ENDINGS, EDGES } from "../data/decides-story.js";

export const HUELLA_COLORS = [
  "#7B6BFF", "#9A7BFF", "#CDBDFF", "#4DD9E6", "#3A86FF", "#7FD69B",
  "#C6F36B", "#F2A65A", "#FFD166", "#E8607A", "#FF8FB1", "#1D1D1F",
];

export const HUELLA_SHAPES = [
  { id: "circulo", label: "Círculo" },
  { id: "triangulo", label: "Triángulo" },
  { id: "cuadrado", label: "Cuadrado" },
  { id: "rombo", label: "Rombo" },
  { id: "onda", label: "Onda" },
  { id: "espiral", label: "Espiral" },
];

export const SAMPLE_HUELLA = {
  colors: ["#7B6BFF", "#4DD9E6", "#CDBDFF"],
  shapes: ["circulo", "triangulo"],
  interests: ["tecnologia", "musica", "naturaleza"],
  prefs: { energy: 0.55, order: 0.5, social: 0.5, pace: 0.5 },
  word: "",
};

/** Trazo cerrado suave (Catmull-Rom → Bézier). */
function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

/** Dibuja una forma (para SVG) centrada en x,y. */
export function shapeSVG(type, x, y, s, rot, color, opacity = 1) {
  const t = `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" opacity="${opacity}"`;
  switch (type) {
    case "triangulo": return `<path ${t} d="M0 ${-s}L${s * 0.87} ${s * 0.5}L${-s * 0.87} ${s * 0.5}Z" fill="${color}"/>`;
    case "cuadrado": return `<rect ${t} x="${-s * 0.75}" y="${-s * 0.75}" width="${s * 1.5}" height="${s * 1.5}" rx="${s * 0.2}" fill="${color}"/>`;
    case "rombo": return `<path ${t} d="M0 ${-s}L${s * 0.7} 0L0 ${s}L${-s * 0.7} 0Z" fill="${color}"/>`;
    case "onda": return `<path ${t} d="M${-s * 1.3} 0c${s * 0.43} ${-s} ${s * 0.87} ${-s} ${s * 1.3} 0s${s * 0.87} ${s} ${s * 1.3} 0" fill="none" stroke="${color}" stroke-width="${Math.max(2, s * 0.32)}" stroke-linecap="round"/>`;
    case "espiral": {
      let d = "M0 0"; for (let a = 0; a < 12; a += 0.6) { const r = (a / 12) * s; d += `L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }
      return `<path ${t} d="${d}" fill="none" stroke="${color}" stroke-width="${Math.max(1.6, s * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    default: return `<circle ${t} r="${s * 0.8}" fill="${color}"/>`;
  }
}

/** Composición «Tu Huella» (vectorial). Desde V0.3 vive en js/art/huella-svg.js (mismo lenguaje que la escultura 3D). */
export { huellaSVG } from "../art/huella-svg.js";

/**
 * Grafo de caminos de Tú Decides. highlight: ids de escenas/finales recorridos (en orden).
 * known: finales ya descubiertos (se muestran sólidos).
 */
export function decidesSVG({ uid = "d", highlight = [], known = [], current = null, bg = true } = {}) {
  const pos = (id) => (SCENES[id] || ENDINGS[id]).pos;
  const path = new Set(highlight.slice(0, -1).map((id, i) => id + ">" + highlight[i + 1]));
  const hl = new Set(highlight);
  const e$ = EDGES.map(([a, b]) => {
    const [x1, y1] = pos(a), [x2, y2] = pos(b);
    const on = path.has(a + ">" + b);
    return `<path d="M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${on ? "#1D1D1F" : "#7B6BFF"}" stroke-width="${on ? 3 : 1.4}" opacity="${on ? 1 : 0.4}" fill="none" stroke-linecap="round"/>`;
  }).join("");
  const n$ = [...Object.keys(SCENES), ...Object.keys(ENDINGS)].map((id) => {
    const [x, y] = pos(id);
    const isEnd = !!ENDINGS[id], on = hl.has(id), cur = id === current;
    const r = id === "inicio" ? 9 : isEnd ? 8 : 6;
    const fill = on ? "#1D1D1F" : isEnd && known.includes(id) ? "#7B6BFF" : "#ffffff";
    return `${cur ? `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="#7B6BFF" stroke-opacity=".5" stroke-width="1.5"><animate attributeName="r" values="${r + 3};${r + 10};${r + 3}" dur="2.2s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".6;0;.6" dur="2.2s" repeatCount="indefinite"/></circle>` : ""}
      <${isEnd ? `rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" rx="3" transform="rotate(45 ${x} ${y})"` : `circle cx="${x}" cy="${y}" r="${r}"`} fill="${fill}" stroke="${on ? "#1D1D1F" : "#7B6BFF"}" stroke-width="1.8"/>`;
  }).join("");
  return `<svg viewBox="0 0 300 290" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Caminos de Tú Decides">
    ${bg ? `<defs><radialGradient id="${uid}-bg" cx="50%" cy="85%" r="90%"><stop offset="0" stop-color="#7B6BFF" stop-opacity=".14"/><stop offset=".65" stop-color="#ffffff"/><stop offset="1" stop-color="#f5f5f7"/></radialGradient></defs>
    <rect width="300" height="290" fill="url(#${uid}-bg)"/>` : ""}${e$}${n$}</svg>`;
}

/** Convierte un SVG a PNG (data URL) dentro de un lienzo con marco y texto. */
export async function svgToPng(svgString, { width = 1080, height = 1350, title = "", subtitle = "", word = "" } = {}) {
  const blob = new Blob([svgString], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement("canvas"); c.width = width; c.height = height;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height);
    const s = width; ctx.drawImage(img, 0, 0, s, s);
    ctx.fillStyle = "#1D1D1F"; ctx.textAlign = "center";
    if (word) { ctx.font = "800 72px Archivo, system-ui, sans-serif"; ctx.fillText(word, width / 2, s + 110); }
    ctx.fillStyle = "#6E6E73"; ctx.font = "600 28px Archivo, system-ui, sans-serif";
    if (title) ctx.fillText(title, width / 2, height - 110);
    if (subtitle) { ctx.font = "400 24px Archivo, system-ui, sans-serif"; ctx.fillText(subtitle, width / 2, height - 66); }
    return c.toDataURL("image/png");
  } finally { URL.revokeObjectURL(url); }
}
