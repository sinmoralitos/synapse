// Personalización cromática (Identidad Cromática).
// Modos: adaptive (cambia según decisiones reales), manual (color elegido), original (violeta SYNAPSE).
// No interpreta elecciones como rasgos: solo acumula colores de lo que el visitante hace y elige.
import { store } from "./store.js";
import { ACCENT_ORIGINAL, ACCENT_ADAPTIVE } from "../config.js";

const OFFICIAL = [ACCENT_ORIGINAL, "#4DD9E6", "#F2A65A", "#E8607A", "#7FD69B"];

/* ------------------------------------------------------------- Color util */
export function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
  }
  return [h, s, l];
}
export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
function luminance(hex) {
  return hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a, b) { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); }

/** Oscurece el color (manteniendo tono) hasta alcanzar el contraste mínimo frente a `against`. */
export function darkenTo(hex, against, ratio) {
  const [h, s, l0] = rgbToHsl(...hexToRgb(hex));
  let l = l0, out = hex;
  while (contrast(out, against) < ratio && l > 0.04) { l -= 0.01; out = rgbToHex(...hslToRgb(h, s, l)); }
  return out;
}
/** Mezcla en HSL por el camino de tono más corto (evita mezclas grises). */
export function mixHsl(a, b, t) {
  const [h1, s1, l1] = rgbToHsl(...hexToRgb(a)), [h2, s2, l2] = rgbToHsl(...hexToRgb(b));
  let dh = h2 - h1; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  return rgbToHex(...hslToRgb(h1 + dh * t, s1 + (s2 - s1) * t, l1 + (l2 - l1) * t));
}

/* ---------------------------------------------------------- Cálculo modos */
/** Ajusta cualquier color al color oficial más cercano (zonas o violeta original). */
export function snapToOfficial(hex) {
  const [r, g, b] = hexToRgb(hex);
  let best = ACCENT_ORIGINAL, d = Infinity;
  for (const c of OFFICIAL) { const [x, y, z] = hexToRgb(c); const dd = (x - r) ** 2 + (y - g) ** 2 + (z - b) ** 2; if (dd < d) { d = dd; best = c; } }
  return best;
}

/**
 * Modo adaptativo: el acento solo toma colores oficiales (paleta de zonas + violeta SYNAPSE).
 * Cada interacción suma peso a su color (más las recientes); el violeta original pierde peso
 * poco a poco, así que el cambio es progresivo y la transición visual es suave (CSS @property).
 */
export function adaptiveAccent(history) {
  if (!history.length) return ACCENT_ORIGINAL;
  const w = new Map([[ACCENT_ORIGINAL, ACCENT_ADAPTIVE.originWeight * Math.pow(ACCENT_ADAPTIVE.originDecay, history.length)]]);
  history.slice().reverse().forEach((h, i) => {
    const c = snapToOfficial(h.color);
    w.set(c, (w.get(c) || 0) + Math.pow(ACCENT_ADAPTIVE.recencyDecay, i));
  });
  return [...w.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

export function resolveAccent(s = store.get()) {
  if (s.prefs.accentMode === "original") return ACCENT_ORIGINAL;
  if (s.prefs.accentMode === "manual") return s.prefs.manualAccent || ACCENT_ORIGINAL;
  return adaptiveAccent(s.accent.history);
}

/** Paleta derivada con contraste garantizado (AA) sobre fondos claros. */
export function accentPalette(hex) {
  // Botones: texto blanco si contrasta (AA 4.5:1); si no, texto oscuro sobre el color tal cual;
  // y solo si ninguno alcanza, se oscurece el color para el texto blanco.
  let fill = hex, onFill = "#FFFFFF";
  if (contrast("#FFFFFF", hex) < 4.5) {
    if (contrast("#1D1D1F", hex) >= 4.5) onFill = "#1D1D1F";
    else fill = darkenTo(hex, "#FFFFFF", 4.5);
  }
  return { accent: hex, ink: darkenTo(hex, "#F5F5F7", 4.6), fill, onFill };
}

/** Aplica las variables CSS globales del acento. */
export function applyAccent() {
  const s = store.get();
  const hex = resolveAccent(s);
  const p = accentPalette(hex);
  const root = document.documentElement.style;
  root.setProperty("--accent", p.accent);
  root.setProperty("--accent-ink", p.ink);
  root.setProperty("--accent-fill", p.fill);
  root.setProperty("--on-accent", p.onFill);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", "#F5F5F7");
  if (s.accent.current !== hex) store.update((st) => { st.accent.current = hex; });
  return p;
}

/** Registra una interacción cromática producida por una decisión real del visitante. */
export function recordColor(color, source) {
  store.update((s) => {
    s.accent.history.push({ color, source, ts: Date.now() });
    s.accent.history = s.accent.history.slice(-ACCENT_ADAPTIVE.historyLimit);
  });
  applyAccent();
}

export function setAccentMode(mode, manual) {
  store.update((s) => { s.prefs.accentMode = mode; if (manual) s.prefs.manualAccent = manual; });
  applyAccent();
}

/** Valor actual del acento (para motores en canvas). */
export const currentAccent = () => resolveAccent(store.get());
