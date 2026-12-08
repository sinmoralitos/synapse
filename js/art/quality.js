// Perfiles gráficos adaptativos: high · medium · low · none (sin WebGL → Canvas 2D / SVG).
// Forzar para pruebas: ?gfx=high|medium|low|none en la URL (antes del #) o localStorage "synapse.gfx".

let cached = null;

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2"); // Three.js r170 requiere WebGL 2
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return true;
  } catch (_) { return false; }
}

export const PROFILES = {
  high:   { name: "high",   dpr: 2,    sphereDetail: 60, ribbonSeg: 260, ribbonCross: 28, particles: 1400, layers: 1,   clouds: 9 },
  medium: { name: "medium", dpr: 1.5,  sphereDetail: 44, ribbonSeg: 180, ribbonCross: 20, particles: 800,  layers: 0.8, clouds: 7 },
  low:    { name: "low",    dpr: 1,    sphereDetail: 28, ribbonSeg: 110, ribbonCross: 14, particles: 380,  layers: 0.6, clouds: 5 },
  none:   { name: "none",   dpr: 1.5,  sphereDetail: 0, ribbonSeg: 0,   ribbonCross: 0,  particles: 160,  layers: 0.5, clouds: 4 },
};

function forced() {
  try {
    const q = new URLSearchParams(location.search).get("gfx");
    if (q && PROFILES[q]) return q;
    const ls = localStorage.getItem("synapse.gfx");
    if (ls && PROFILES[ls]) return ls;
  } catch (_) { /* sin acceso */ }
  return null;
}

/** Perfil inicial según capacidades del dispositivo. */
export function detectProfile() {
  if (cached) return cached;
  const f = forced();
  if (f) return (cached = PROFILES[f]);
  if (!webglAvailable()) return (cached = PROFILES.none);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const small = Math.min(screen.width, screen.height) < 500;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let p = "high";
  if (cores <= 4 || mem <= 3) p = "medium";
  if (cores <= 2 || mem <= 2) p = "low";
  if (small && p === "high") p = "medium"; // teléfonos: medio por defecto; sube la nitidez por DPR
  if (reduce && p === "high") p = "medium";
  return (cached = PROFILES[p]);
}

/** Baja un nivel (lo usa el monitor de rendimiento). */
export function downgrade(p) {
  return p.name === "high" ? PROFILES.medium : p.name === "medium" ? PROFILES.low : p;
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
