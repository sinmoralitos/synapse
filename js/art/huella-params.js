// Tu Huella · traducción de las elecciones a parámetros gráficos (relación exclusivamente artística).
// Determinista: las mismas elecciones producen siempre la misma semilla y la misma composición base.
import { seeded } from "../core/dom.js";

export const FAMILY_OF = {
  circulo: "organica", onda: "organica",
  triangulo: "geometrica", cuadrado: "geometrica", rombo: "geometrica",
  espiral: "orbital",
};
export const FAMILY_LABEL = { organica: "Orgánica", geometrica: "Geométrica", orbital: "Orbital", experimental: "Experimental" };

export const NEUTRAL_PREVIEW = ["#C9C3E6", "#BFE3EA", "#E9E4F4"];

const hex2rgb = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb2hex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** Suaviza la saturación mezclando con blanco (evita colores estridentes). */
export const soften = (hex, k = 0.22) => { const [r, g, b] = hex2rgb(hex); return rgb2hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k); };
const shift = (hex, k) => { const [r, g, b] = hex2rgb(hex); return rgb2hex(r * (1 - k) + 255 * k * 0.6 + (b - r) * 0.08, g * (1 - k) + 255 * k * 0.8, b * (1 - k) + 255 * k); };

export function idFromSeed(str) {
  let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  const a = (h >>> 0).toString(36).toUpperCase().padStart(6, "0");
  return `${a.slice(0, 4)}-${a.slice(4, 6)}`;
}

export function huellaParams(h = {}) {
  const colors = (h.colors && h.colors.length ? h.colors : NEUTRAL_PREVIEW).slice(0, 3);
  const shapes = h.shapes || [];
  const interests = h.interests || [];
  const prefs = { energy: 0.5, order: 0.5, social: 0.5, pace: 0.5, ...(h.prefs || {}) };
  const seedStr = JSON.stringify([colors, shapes, interests, prefs, (h.word || "").toLowerCase()]);
  const rnd = seeded(seedStr);

  // Familias: cada forma aporta su familia; si hay más de una → experimental (combinación).
  const fams = [...new Set(shapes.map((s) => FAMILY_OF[s]).filter(Boolean))];
  const family = fams.length > 1 ? "experimental" : fams[0] || "organica";
  const parts = {
    organic: family === "organica" || family === "orbital" || (family === "experimental" && fams.includes("organica")) || (family === "experimental" && !fams.includes("organica")),
    crystal: family === "geometrica" || (family === "experimental" && fams.includes("geometrica")),
    ribbons: family === "orbital" || (family === "experimental" && fams.includes("orbital")) || (family === "experimental" && !fams.includes("orbital") && rnd() > 0.5),
  };

  // Paleta suavizada (3 tonos). Si el visitante eligió menos colores, se derivan variantes.
  let pal = colors.map((c) => soften(c, c.toUpperCase() === "#1D1D1F" ? 0.55 : 0.08));
  while (pal.length < 3) pal.push(shift(pal[pal.length - 1], 0.35));

  const { energy, order, social, pace } = prefs;
  return {
    family, families: fams, parts, palette: pal, seedStr, id: idFromSeed(seedStr),
    amp: 0.24 + energy * 0.26,                       // amplitud de ondulación
    freq: 0.5 + (1 - order) * 0.6 + energy * 0.15,   // frecuencia de deformaciones
    symmetry: order > 0.6 ? (order - 0.6) / 0.4 : 0, // simetría especular
    layers: Math.max(4, Math.min(7, 4 + Math.round(interests.length * 0.75))),
    lines: 9 + Math.round(energy * 6 + interests.length),
    speed: 0.05 + pace * 0.22,                       // velocidad de deformación
    spin: 0.03 + pace * 0.12,                        // rotación automática
    opacity: 0.5 + order * 0.2,                      // transparencia
    fresnel: 1.4 + (1 - energy) * 1.8,               // reflectividad del borde
    iridescence: 0.35 + rnd() * 0.45,
    satellites: Math.min(7, 1 + interests.length + Math.round(social * 2)),
    orbits: 1 + Math.round(social * 2),
    shards: 3 + interests.length + Math.round(energy * 3),
    ribbons: 1 + Math.round(social * 1.4),
    twist: (rnd() - 0.5) * 0.9 * (1 - order * 0.7),
    stretch: [0.95 + rnd() * 0.2, 1.1 + rnd() * 0.25, 0.55 + rnd() * 0.15],
    tilt: [(rnd() - 0.5) * 0.7, (rnd() - 0.5) * 1.4, (rnd() - 0.5) * 0.5],
    knot: [1 + Math.floor(rnd() * 2), 2 + Math.floor(rnd() * 2)],
    seed: rnd() * 100,
    energy, order, social, pace,
  };
}
