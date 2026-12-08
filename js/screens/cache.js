// CACHÉ STORE · tienda oficial de recuerdos de SYNAPSE.
// Renders oficiales, «Las colecciones» (las cinco estanterías del render interior) y «Tus recuerdos digitales».
// El catálogo físico (CACHE.products) está vacío hasta tener fotografías y precios oficiales: la pantalla se ve
// terminada sin él y mostrará los productos automáticamente cuando se añadan.
import { store } from "../core/store.js";
import { esc, on } from "../core/dom.js";
import { icon, glyph } from "../core/icons.js";
import { topbar, openSheet, unlockMeter } from "../core/ui.js";
import { back } from "../core/router.js";
import { eligibility, unlockHint } from "../core/progress.js";
import { CACHE, IMAGES, pic, money } from "../data/commerce.js";
import { ZONES } from "../data/park.js";
import { huellaSVG } from "../engine/art.js";
import { openViewer } from "../components/viewer.js";
import { openArtwork, souvenirInfo } from "../components/artview.js";

const chev = icon.chev.replace("<svg", '<svg class="chev"');
const shelf = (c, cls = "") => `<span class="shelf ${cls}" style="--f:${c.focus}"><img src="${IMAGES[CACHE.interior].src}" width="1920" height="1080" alt="" loading="lazy" decoding="async" /></span>`;
const productsOf = (id) => CACHE.products.filter((p) => p.collection === id);

function souvenirs() {
  const s = store.get();
  const h = souvenirInfo("huella", s);
  const r = souvenirInfo("reflejo", s);
  const e = eligibility(s);
  const huellaCard = h
    ? `<article class="memento surface" data-memento="huella">
        <button class="memento__art" data-open-art="huella" aria-label="Ver Tu Huella">${huellaSVG(s.huella, { uid: "cache-h", animated: false })}</button>
        <div class="memento__body"><p class="label">Tu Huella</p><b class="h4">${esc(h.subtitle)}</b><p class="tiny data">N.º ${esc(h.id)}${h.family ? ` · ${esc(h.family)}` : ""}</p>
          <button class="btn btn--secondary btn--sm" data-open-art="huella">${icon.download} Ver y descargar</button></div>
      </article>`
    : `<article class="memento memento--empty surface" data-memento="huella">
        <span class="memento__art memento__art--empty" style="--c:var(--z-tu)">${glyph.tu}</span>
        <div class="memento__body"><p class="label">Tu Huella</p><b class="h4">Todavía no la creas</b><p class="small">Una escultura digital hecha con tus elecciones.</p>
          <a class="btn btn--primary btn--sm" href="#/huella">Crear Tu Huella</a></div>
      </article>`;
  const reflejoCard = r
    ? `<article class="memento surface" data-memento="reflejo">
        <button class="memento__art" data-open-art="reflejo" aria-label="Ver Tu Reflejo">${r.thumb ? `<img src="${r.thumb}" alt="" width="320" height="320" />` : `<span class="memento__glow"></span>`}</button>
        <div class="memento__body"><p class="label">Tu Reflejo</p><b class="h4">${esc(r.subtitle)}</b><p class="tiny data">N.º ${esc(r.id)}</p>
          <button class="btn btn--secondary btn--sm" data-open-art="reflejo">${icon.download} Ver y descargar</button></div>
      </article>`
    : e.eligible
      ? `<article class="memento memento--empty surface" data-memento="reflejo">
          <span class="memento__art memento__art--empty memento__art--core">${glyph.nucleo}</span>
          <div class="memento__body"><p class="label">Tu Reflejo</p><b class="h4">El Núcleo te espera</b><p class="small">Genera Tu Reflejo para guardarlo aquí.</p>
            <a class="btn btn--primary btn--sm" href="#/nucleo">Ir a El Núcleo</a></div>
        </article>`
      : `<article class="memento memento--empty memento--locked surface" data-memento="reflejo">
          <span class="memento__art memento__art--empty memento__art--core">${glyph.nucleo}<span class="memento__lock">${icon.lock}</span></span>
          <div class="memento__body"><p class="label">Tu Reflejo · bloqueado</p><b class="h4">${esc(unlockHint(e))}</b>
            ${unlockMeter(e)}<p class="tiny">Se abre con ${e.minExperiences} experiencias en ${e.minZones} zonas distintas.</p></div>
        </article>`;
  return `<section class="section" id="recuerdos">
      <div class="section__head"><h2 class="h3">Tus recuerdos digitales</h2><span class="tag" style="--c:var(--z-natura)">Gratis</span></div>
      <p class="small" style="margin:-4px 0 14px">Tus obras, generadas por ti en SYNAPSE. Descárgalas en alta resolución.</p>
      <div class="stack" style="--gap:10px">${huellaCard}${reflejoCard}</div>
    </section>`;
}

function render() {
  return `${topbar()}
    <div class="cache reveal">
      <figure class="cache-hero">${pic(CACHE.hero, { eager: true })}</figure>
      <header class="cache-head">
        <h1 class="cache-mark">CACHÉ<span>STORE</span></h1>
        <p class="body">${esc(CACHE.role)}</p>
      </header>

      <section class="section">
        <div class="section__head"><h2 class="h3">Las colecciones</h2><span class="tiny">5 zonas</span></div>
        <div class="collections" role="list">
          ${CACHE.collections.map((c) => `<button class="collection" role="listitem" data-collection="${c.id}" style="--c:${c.color}" aria-label="Colección ${esc(c.name)}">
            ${shelf(c)}
            <span class="collection__foot"><b>${esc(c.name)}</b><span class="data tiny">${esc(c.color)}</span></span>
          </button>`).join("")}
        </div>
      </section>

      <section class="section cache-editorial">
        <button class="cache-wide" data-cache-img="0" aria-label="Ampliar el interior de CACHÉ">${pic(CACHE.interior)}</button>
        <div class="cache-editorial__row">
          <p class="cache-quote">Cinco colecciones. Un color para cada forma de vivir el parque.</p>
          <button class="cache-small" data-cache-img="1" aria-label="Ampliar la mesa de exhibición">${pic(CACHE.detail)}</button>
        </div>
      </section>

      ${souvenirs()}
    </div>`;
}

function openCollection(id) {
  const c = CACHE.collections.find((x) => x.id === id);
  const z = ZONES[id];
  const items = productsOf(id);
  openSheet(`
    <div class="collection-sheet" style="--c:${c.color}">
      ${shelf(c, "shelf--lg")}
      <div class="row" style="--gap:10px;margin-top:16px"><span class="list__icon" style="--c:${c.color}">${glyph[id]}</span>
        <div><p class="label">Colección</p><h2 class="h2">${esc(c.name)}</h2></div></div>
      <p class="body" style="margin-top:10px">${esc(z.concept)}.</p>
      <div class="swatch-line"><span style="background:${c.color}"></span><span class="data small">${esc(c.color)}</span></div>
      ${items.length ? `<div class="product-grid">${items.map((p) => `<article class="product surface"><img src="${esc(p.image.src)}" width="${p.image.w}" height="${p.image.h}" alt="${esc(p.name)}" loading="lazy" /><b class="h4">${esc(p.name)}</b>${p.price != null ? `<span class="data small">${money(p.price)}</span>` : ""}</article>`).join("")}</div>` : ""}
      <a class="btn btn--secondary btn--block" style="margin-top:18px" href="#/zona/${id}" data-close>Visitar ${esc(z.name)} ${chev}</a>
    </div>`, { label: `Colección ${c.name}` });
}

export default {
  mount(root, { query }) {
    root.dataset.screen = "cache";
    const paint = () => { root.innerHTML = render(); };
    paint();
    if (query.ver === "recuerdos") setTimeout(() => { const t = root.querySelector("#recuerdos"); t && window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" }); }, 400);
    const offs = [
      on(root, "click", "[data-back]", () => back("/inicio")),
      on(root, "click", "[data-collection]", (e, t) => openCollection(t.dataset.collection)),
      on(root, "click", "[data-cache-img]", (e, t) => openViewer([CACHE.hero, CACHE.interior, CACHE.detail].map((k) => ({ ...IMAGES[k] })), { start: +t.dataset.cacheImg + 1, label: "CACHÉ STORE" })),
      on(root, "click", "[data-open-art]", (e, t) => openArtwork(t.dataset.openArt)),
    ];
    return () => { offs.forEach((f) => f()); delete root.dataset.screen; };
  },
};
