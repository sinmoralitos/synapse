// Router por hash (#/ruta): funciona en GitHub Pages sin configuración de servidor.
import { $ } from "./dom.js";

const routes = [];
let current = null;   // { cleanup, path }
let guard = null;
let afterNavigate = null;
let beforeNavigate = null;

/** Registra una ruta. pattern admite parámetros: "/zona/:id" */
export function route(pattern, loader, meta = {}) {
  const keys = [];
  const rx = new RegExp("^" + pattern.replace(/:([\w]+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "/?$");
  routes.push({ pattern, rx, keys, loader, meta });
}

export function setGuard(fn) { guard = fn; }
export function onNavigate(fn) { afterNavigate = fn; }
export function onBeforeNavigate(fn) { beforeNavigate = fn; }

export function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
}

export function navigate(to, { replace = false } = {}) {
  const hash = "#" + to;
  if (location.hash === hash) { render(); return; }
  if (replace) { history.replaceState(null, "", hash); render(); }
  else location.hash = hash;
}

export function back(fallback = "/inicio") {
  if ((window.__synapseNavCount || 0) > 1) history.back();
  else navigate(fallback, { replace: true });
}

let renderToken = 0;
async function render() {
  const { path, query } = parseHash();
  let match = null, params = {};
  for (const r of routes) {
    const m = path.match(r.rx);
    if (m) { match = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; }
  }
  if (!match) { navigate(guard ? guard("/") || "/inicio" : "/inicio", { replace: true }); return; }
  if (guard) {
    const redirect = guard(path, match.meta);
    if (redirect && redirect !== path) { navigate(redirect, { replace: true }); return; }
  }

  const token = ++renderToken;
  const view = $("#view");

  // Salida
  if (beforeNavigate) { try { beforeNavigate(); } catch (e) { console.error(e); } }
  if (current) {
    try { current.cleanup && current.cleanup(); } catch (e) { console.error(e); }
    view.classList.remove("is-entering");
    view.classList.add("is-leaving");
    await new Promise((r) => setTimeout(r, 170));
  }
  if (token !== renderToken) return;

  let mod;
  try { mod = await match.loader(); }
  catch (e) { console.error(e); view.innerHTML = `<p class="body" style="padding:40px 0">No se pudo cargar esta sección.</p>`; return; }
  if (token !== renderToken) return;

  view.innerHTML = "";
  view.classList.remove("is-leaving");
  void view.offsetWidth;
  view.classList.add("is-entering");
  window.scrollTo(0, 0);

  const cleanup = mod.default.mount(view, { params, query, meta: match.meta });
  current = { cleanup, path };
  window.__synapseNavCount = (window.__synapseNavCount || 0) + 1;
  afterNavigate && afterNavigate({ path, params, query, meta: match.meta });

  // Accesibilidad: mover foco al contenido nuevo
  const h = view.querySelector("h1");
  if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
}

export function start() {
  window.addEventListener("hashchange", render);
  render();
}
