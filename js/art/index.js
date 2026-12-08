// Fachada del motor de arte: elige WebGL (Three.js) o la alternativa 2D/SVG según el perfil.
// Las pantallas solo usan estas tres funciones; Three.js se carga bajo demanda.
import { detectProfile } from "./quality.js";

async function pick(load3d, load2d) {
  const profile = detectProfile();
  if (profile.name !== "none") {
    try { return { profile, ...(await load3d()) }; } catch (e) { console.warn("WebGL no disponible; se usa la versión 2D.", e); }
  }
  return { profile, ...(await load2d()), fallback: true };
}

export async function mountHuellaArt(host, data, opts = {}) {
  const m = await pick(() => import("./huella3d.js"), () => import("./fallback2d.js"));
  try { if (!m.fallback) return m.mountHuella3D(host, data, { profile: m.profile, ...opts }); } catch (e) { console.warn(e); }
  return (await import("./fallback2d.js")).mountHuella2D(host, data);
}

export async function mountReflejoArt(host, interp, opts = {}) {
  const m = await pick(() => import("./reflejo3d.js"), () => import("./fallback2d.js"));
  try { if (!m.fallback) return m.mountReflejo3D(host, interp, { profile: m.profile, ...opts }); } catch (e) { console.warn(e); }
  return (await import("./fallback2d.js")).mountReflejo2D(host, interp, opts);
}

export async function mountIdentityArt(host, getState) {
  const m = await pick(() => import("./identity3d.js"), () => import("./fallback2d.js"));
  try { if (!m.fallback) return m.mountIdentity3D(host, getState, { profile: m.profile }); } catch (e) { console.warn(e); }
  return (await import("./fallback2d.js")).mountIdentity2D(host, getState);
}

export { detectProfile };
