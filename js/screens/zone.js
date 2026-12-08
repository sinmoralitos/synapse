// Zona: imagen de acceso, nombre, concepto y sus dos atracciones.
import { store } from "../core/store.js";
import { esc, on } from "../core/dom.js";
import { icon, glyph } from "../core/icons.js";
import { topbar } from "../core/ui.js";
import { back, navigate } from "../core/router.js";
import { completedSet } from "../core/progress.js";
import { hasQueue, waitMinutes } from "../core/turns.js";
import { ZONES, ATTRACTIONS, ACCESSES } from "../data/park.js";
import { huellaSVG, decidesSVG } from "../engine/art.js";
import { assetImg } from "../data/assets.js";

/** Imagen de atracción: render oficial, o composición generativa para TÚ (marcador reemplazable). */
export function attractionMedia(a, uid = "m") {
  if (a.img) return `<img src="${a.img}" alt="${esc(a.name)}" loading="lazy" />`;
  const key = `attraction.${a.id}`;
  const html = assetImg(key, a.name);
  if (!html.includes('class="pending')) return html;
  const s = store.get();
  return `<div class="media-art">${a.art === "huella"
    ? huellaSVG(s.huella || undefined, { uid, animated: true })
    : decidesSVG({ uid, highlight: s.decides.runs.at(-1)?.nodes || [], known: s.decides.endings })}</div>`;
}

export default {
  mount(root, { params }) {
    const z = ZONES[params.id];
    if (!z) { navigate("/mapa", { replace: true }); return; }
    const done = completedSet();
    const acc = ACCESSES[z.access];
    const heroImg = z.id === "tu" ? assetImg("zone.tu", "Zona TÚ") : `<img src="${acc.img}" alt="${esc(acc.name)}" />`;

    root.innerHTML = `
      ${topbar({ right: `<a class="icon-btn" href="#/mapa?foco=${z.id}" aria-label="Ver en el mapa">${icon.pin}</a>` })}
      <section class="zone-hero" style="--c:${z.color}">
        <div class="zone-hero__img">${heroImg}</div>
        <div class="zone-hero__text reveal">
          <span class="zone-hero__glyph" aria-hidden="true">${glyph[z.id]}</span>
          <h1 class="display">${z.name}</h1>
          <p class="body">${esc(z.concept)}</p>
        </div>
      </section>
      <div class="attr-list reveal">
        ${z.attractions.map((id, i) => {
          const a = ATTRACTIONS[id];
          return `<a class="attr-item" href="#/atraccion/${id}" style="--c:${z.color}">
            <div class="attr-item__media">${attractionMedia(a, "z" + i)}</div>
            <div class="attr-item__body">
              <p class="label">${esc(a.kind)}</p>
              <h2 class="h3">${esc(a.name)}</h2>
              <div class="row" style="--gap:10px;margin-top:6px">
                ${hasQueue(id) ? `<span class="wait"><b>${waitMinutes(id)}</b><span>min</span></span>` : `<span class="small">En la app</span>`}
                ${done.has(id) ? `<span class="done">${icon.check}Vivida</span>` : ""}
              </div>
            </div>
          </a>`;
        }).join("")}
      </div>
      <p class="sim center" style="margin-top:14px">Esperas simuladas</p>
      <a class="access-row surface" href="#/mapa?foco=${acc.id}">
        <span class="list__icon" style="--c:${z.color}">${icon.door}</span>
        <span class="grow"><b>${esc(acc.name)}</b><span class="small"> · ${esc(acc.role)}</span></span>
        ${icon.chev.replace("<svg", '<svg class="chev"')}
      </a>`;
    const off = on(root, "click", "[data-back]", () => back("/mapa"));
    return off;
  },
};
