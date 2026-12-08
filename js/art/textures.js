// Texturas procedurales generadas en canvas (sin imágenes externas).
import { THREE } from "./stage.js";

const cache = new Map();

/** Halo radial suave (para nubes, brillos y sombras). stops: [[pos, "rgba(...)"], ...] */
export function radialTexture(key, stops, size = 256) {
  if (cache.has(key)) { const t = cache.get(key).clone(); t.needsUpdate = true; return t; }
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([p, col]) => grd.addColorStop(p, col));
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  const t = tex.clone(); t.needsUpdate = true;
  return t;
}

export const softDot = () => radialTexture("dot", [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,.85)"], [1, "rgba(255,255,255,0)"]], 64);
export const softCloud = () => radialTexture("cloud", [[0, "rgba(255,255,255,1)"], [0.4, "rgba(255,255,255,.45)"], [1, "rgba(255,255,255,0)"]], 256);
export const shadowTex = () => radialTexture("shadow", [[0, "rgba(0,0,0,.55)"], [0.5, "rgba(0,0,0,.18)"], [1, "rgba(0,0,0,0)"]], 128);
