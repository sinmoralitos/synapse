// Recuerdos digitales: abre una obra YA GENERADA por el visitante con el motor artístico existente
// (WebGL o alternativa 2D), permite girarla y exportarla en 1080 × 1350. El motor solo vive mientras
// el visor está abierto; al cerrarlo se liberan todos los recursos.
import { store } from "../core/store.js";
import { el, esc, download } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { toast } from "../core/ui.js";
import { mountHuellaArt, mountReflejoArt } from "../art/index.js";
import { exportArtwork } from "../art/export.js";
import { huellaParams, idFromSeed, FAMILY_LABEL } from "../art/huella-params.js";

let current = null;

/** Datos de una obra para mostrar y exportar (o null si el visitante aún no la tiene). */
export function souvenirInfo(kind, s = store.get()) {
  if (kind === "huella") {
    if (!s.huella) return null;
    const p = huellaParams(s.huella);
    return { kind, title: "Tu Huella", subtitle: s.huella.word || "Así decido expresarme", id: p.id, palette: p.palette, family: FAMILY_LABEL[p.family] || "", file: `tu-huella-${p.id}.png` };
  }
  const last = s.nucleo.last;
  if (!last || !last.interp) return null;
  const interp = last.interp;
  return { kind, title: "Tu Reflejo", subtitle: interp.title, id: idFromSeed(String(interp.params.seed)), palette: interp.params.palette, file: `tu-reflejo-${idFromSeed(String(interp.params.seed))}.png`, thumb: last.thumb || null, at: last.at };
}

export function openArtwork(kind) {
  const info = souvenirInfo(kind);
  if (!info) return null;
  current && current.close();
  const root = el(`<div class="artview" role="dialog" aria-modal="true" aria-label="${esc(info.title)}">
    <div class="artview__art"></div>
    <header class="artview__top">
      <span></span>
      <button class="icon-btn" data-av-close aria-label="Cerrar">${icon.close}</button>
    </header>
    <footer class="artview__panel">
      <p class="label">${esc(info.title)}${info.family ? ` · ${esc(info.family)}` : ""}</p>
      <h2 class="h3">${esc(info.subtitle)}</h2>
      <p class="tiny data">N.º ${esc(info.id)} · Gratis</p>
      <div class="row" style="--gap:8px;margin-top:14px">
        <button class="btn btn--primary btn--sm grow" data-av-save disabled>${icon.download} Descargar PNG</button>
        <button class="btn btn--quiet btn--sm" data-av-reset aria-label="Restablecer la vista">${icon.refresh}</button>
      </div>
    </footer>
  </div>`);
  document.body.appendChild(root);
  document.documentElement.classList.add("is-locked");
  let art = null, closed = false;
  const s = store.get();
  const host = root.querySelector(".artview__art");
  const ready = kind === "huella"
    ? mountHuellaArt(host, s.huella, { interactive: true })
    : mountReflejoArt(host, s.nucleo.last.interp, {});
  ready.then((a) => {
    if (closed) { a.dispose(); return; }
    art = a; window.__synapseArt = a;
    if (kind === "reflejo" && a.skip) a.skip();   // directo a la contemplación: la obra ya fue revelada
    root.querySelector("[data-av-save]").disabled = false;
  });

  let pushed = false;
  try { history.pushState({ synArt: true }, ""); pushed = true; } catch (_) { /* nada */ }
  const onPop = () => { pushed = false; close(); };
  window.addEventListener("popstate", onPop);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);

  root.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-av-close],[data-av-save],[data-av-reset]");
    if (!t) return;
    if (t.dataset.avClose != null) close();
    else if (t.dataset.avReset != null) art && art.reset && art.reset();
    else if (t.dataset.avSave != null && art) {
      t.disabled = true;
      try {
        const url = await exportArtwork(art, { title: info.title, subtitle: info.subtitle, id: info.id, palette: info.palette });
        download(info.file, url); root.dataset.exported = url.slice(0, 22);
        toast("Imagen guardada", { ico: icon.download });
      } finally { t.disabled = false; }
    }
  });

  function close() {
    if (closed) return; closed = true;
    window.removeEventListener("popstate", onPop);
    document.removeEventListener("keydown", onKey);
    if (pushed) { pushed = false; history.back(); }
    document.documentElement.classList.remove("is-locked");
    root.classList.remove("is-open");
    if (art) { if (window.__synapseArt === art) delete window.__synapseArt; art.dispose(); art = null; }
    setTimeout(() => root.remove(), 300);
    if (current && current.root === root) current = null;
  }
  current = { root, close };
  requestAnimationFrame(() => root.classList.add("is-open"));
  return current;
}

export function closeArtwork() { current && current.close(); }
