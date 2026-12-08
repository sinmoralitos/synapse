// Gastronomía: los tres conceptos confirmados por los recursos V0.4 (RAMEN | 縁, RUIDO y EL HUECO).
// /gastronomia · /gastronomia/ruido · /gastronomia/el-hueco   (RAMEN tiene su propia pantalla: ramen.js)
import { esc, on } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar } from "../core/ui.js";
import { back, navigate } from "../core/router.js";
import { activeTurns } from "../core/turns.js";
import { FOOD_PLACES, RUIDO, EL_HUECO, RAMEN, pic, campaign } from "../data/commerce.js";
import { openViewer } from "../components/viewer.js";

const chev = icon.chev.replace("<svg", '<svg class="chev"');
const posterSlide = (id, cta) => { const c = campaign(id); return { src: c.src, w: c.w, h: c.h, alt: c.title, cta }; };
const posterImg = (id, cls = "") => { const c = campaign(id); return `<img class="${cls}" src="${c.src}" width="${c.w}" height="${c.h}" alt="${esc(c.title)}" loading="lazy" decoding="async" />`; };

function list() {
  const [ramen, ruido, hueco] = FOOD_PLACES;
  return `${topbar()}
    <div class="reveal">
      <header class="page-head"><p class="label">Gastronomía</p><h1 class="h1">Dónde comer</h1></header>
      <a class="place place--hero surface" href="${ramen.href}" data-place="ramen">
        <span class="place__media place__media--wide">${pic(ramen.image, { eager: true })}</span>
        <span class="place__body">
          <span class="label">${esc(ramen.kind)}</span>
          <span class="ramen-mark ramen-mark--sm" aria-label="${esc(RAMEN.name)}"><b>RAM<i>EN</i></b><span class="ramen-mark__bar"></span><i class="ramen-mark__kanji">縁</i></span>
          <span class="small">${esc(ramen.line)}</span>
          <span class="place__tag">${esc(ramen.tagline)}</span>
        </span>
      </a>
      <a class="place surface" href="${ruido.href}" data-place="ruido">
        <span class="place__media place__media--43">${pic(ruido.image)}</span>
        <span class="place__body">
          <span class="label">${esc(ruido.kind)}</span>
          <b class="h3">${esc(ruido.name)}</b>
          <span class="small">${esc(ruido.line)}</span>
          <span class="place__tag">${esc(ruido.tagline)}</span>
        </span>
      </a>
      <a class="place place--row surface" href="${hueco.href}" data-place="el-hueco">
        <span class="place__poster">${posterImg(hueco.poster)}</span>
        <span class="place__body">
          <span class="label">${esc(hueco.kind)}</span>
          <b class="h3">${esc(hueco.name)}</b>
          <span class="place__tag">${esc(hueco.tagline)}</span>
          <span class="small ink-accent row" style="--gap:2px;margin-top:6px">Ver ficha ${chev}</span>
        </span>
      </a>
      <p class="tiny center" style="margin-top:18px">Precios en MXN · Los pedidos de la app son simulados</p>
    </div>`;
}

function ruido() {
  const turns = activeTurns().length;
  return `${topbar()}
    <div class="reveal">
      <figure class="spot-hero">${pic(RUIDO.hero, { eager: true })}</figure>
      <header class="spot-head">
        <p class="label">${esc(RUIDO.kind)}</p>
        <h1 class="display">${esc(RUIDO.name)}</h1>
        <p class="spot-tag">${esc(RUIDO.tagline)}</p>
        <p class="body">${esc(RUIDO.summary)}</p>
      </header>
      <section class="section">
        <h2 class="h4">Para una pausa</h2>
        <div class="offer" role="list">
          ${RUIDO.offer.map((o) => `<span class="offer__item" role="listitem"><span class="offer__ico">${icon[o.id === "helado" ? "ice" : o.id === "bebida" ? "drink" : "snack"]}</span>${esc(o.label)}</span>`).join("")}
        </div>
        ${turns ? `<a class="list__item list__item--link surface" style="margin-top:14px" href="#/turnos"><span class="list__icon">${icon.ticket}</span><span class="grow"><b>Mientras llega tu turno</b><span class="small"> · ${turns} activo${turns === 1 ? "" : "s"}</span></span>${chev}</a>` : ""}
      </section>
      <section class="section">
        <button class="poster-card" data-poster="03" aria-label="Ver la campaña de RUIDO completa">${posterImg("03")}</button>
        <p class="tiny center" style="margin-top:8px">Campaña · RUIDO / SYNAPSE</p>
      </section>
    </div>`;
}

function hueco() {
  return `${topbar()}
    <div class="reveal">
      <button class="hueco-hero" data-poster="05" aria-label="Ver el poster de EL HUECO completo">${posterImg("05")}</button>
      <header class="spot-head center">
        <p class="label">${esc(EL_HUECO.kind)}</p>
        <h1 class="display">${esc(EL_HUECO.name)}</h1>
        <p class="spot-tag">${esc(EL_HUECO.tagline)}</p>
      </header>
      <nav class="spot-more">
        <a class="btn btn--secondary btn--sm" href="#/gastronomia/ramen">${esc(RAMEN.name)}</a>
        <a class="btn btn--secondary btn--sm" href="#/gastronomia/ruido">RUIDO</a>
      </nav>
    </div>`;
}

export default {
  mount(root, { params }) {
    const id = params.id;
    if (id && !["ruido", "el-hueco"].includes(id)) { navigate("/gastronomia", { replace: true }); return; }
    root.innerHTML = !id ? list() : id === "ruido" ? ruido() : hueco();
    root.dataset.screen = id ? `food-${id}` : "food";
    const offs = [
      on(root, "click", "[data-back]", () => back(id ? "/gastronomia" : "/inicio")),
      on(root, "click", "[data-poster]", (e, t) => openViewer([posterSlide(t.dataset.poster)], { label: "Poster" })),
    ];
    return () => { offs.forEach((f) => f()); delete root.dataset.screen; };
  },
};
