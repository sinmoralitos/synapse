// Atracciones y turnos: todas las experiencias ordenadas por recomendación (zonas nuevas y esperas cortas
// primero), con acceso directo a apartar turno. Destino de la campaña «Error 404. Aburrimiento no encontrado».
import { esc, on, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast, formatClock, startTicker } from "../core/ui.js";
import { back } from "../core/router.js";
import { completedSet } from "../core/progress.js";
import { hasQueue, waitMinutes, reserve, turnFor, activeTurns } from "../core/turns.js";
import { ZONES, ZONE_ORDER, ATTRACTIONS } from "../data/park.js";
import { bestNext } from "../engine/eco-engine.js";
import { attractionMedia } from "./zone.js";

export function rankedAttractions() {
  const done = completedSet();
  const zonesDone = new Set([...done].map((id) => ATTRACTIONS[id]?.zone));
  return Object.keys(ATTRACTIONS).map((id) => {
    const w = hasQueue(id) ? waitMinutes(id) : 0;
    return { id, w, done: done.has(id), score: (done.has(id) ? 1000 : 0) + w - (zonesDone.has(ATTRACTIONS[id].zone) ? 0 : 15) };
  }).sort((a, b) => a.score - b.score);
}

export default {
  mount(root) {
    root.dataset.screen = "attractions";
    let filter = "todas", stop = null;
    function render() {
      const pick = bestNext();
      const list = rankedAttractions().filter((x) => filter === "todas" || ATTRACTIONS[x.id].zone === filter);
      const turns = activeTurns().length;
      root.innerHTML = `${topbar({ right: `<a class="icon-btn" href="#/turnos" aria-label="Mis turnos">${icon.ticket}</a>` })}
        <header class="page-head"><p class="label">Para ti ahora</p><h1 class="h1">Atracciones y turnos</h1>
          <p class="small" style="margin-top:6px">${turns ? `${turns} turno${turns === 1 ? "" : "s"} activo${turns === 1 ? "" : "s"} · ` : ""}Ordenadas por recomendación</p></header>
        <div class="chips chips--scroll" role="group" aria-label="Filtrar por zona">
          <button class="chip ${filter === "todas" ? "is-on" : ""}" data-filter="todas" aria-pressed="${filter === "todas"}">Todas</button>
          ${ZONE_ORDER.map((z) => `<button class="chip ${filter === z ? "is-on" : ""}" data-filter="${z}" style="--c:${ZONES[z].color}" aria-pressed="${filter === z}">${ZONES[z].name}</button>`).join("")}
        </div>
        <div class="attr-list" style="margin-top:14px">
          ${list.map(({ id, w, done }, i) => {
            const a = ATTRACTIONS[id], z = ZONES[a.zone], t = turnFor(id);
            const top = pick && pick.id === id;
            return `<article class="attr-item attr-item--row" style="--c:${z.color}" data-attr="${id}">
              <a class="attr-item__media" href="#/atraccion/${id}">${attractionMedia(a, "rk" + i)}</a>
              <div class="attr-item__body">
                <p class="label">${top ? `<span class="ink-accent">Recomendada · </span>` : ""}${z.name}</p>
                <a href="#/atraccion/${id}"><h2 class="h4">${esc(a.name)}</h2></a>
                <div class="row" style="--gap:8px;margin-top:6px;flex-wrap:wrap">
                  ${hasQueue(id) ? `<span class="wait"><b>${w}</b><span>min</span></span>` : `<span class="small">En la app</span>`}
                  ${done ? `<span class="done">${icon.check}Vivida</span>` : ""}
                  ${a.route ? `<a class="btn btn--secondary btn--sm" href="#${a.route}">Comenzar</a>`
                    : t ? `<a class="btn btn--secondary btn--sm" href="#/atraccion/${id}">Turno · <span class="data" data-until="${t.slotAt}"></span></a>`
                    : hasQueue(id) && !done ? `<button class="btn btn--primary btn--sm" data-reserve="${id}">Apartar</button>` : ""}
                </div>
              </div>
            </article>`;
          }).join("")}
        </div>
        <p class="sim center" style="margin-top:14px">Esperas simuladas</p>`;
      stop && stop(); stop = startTicker(root);
    }
    render();
    const offs = [
      on(root, "click", "[data-back]", () => back("/inicio")),
      on(root, "click", "[data-filter]", (e, t) => { filter = t.dataset.filter; render(); }),
      on(root, "click", "[data-reserve]", (e, t) => {
        const id = t.dataset.reserve, r = reserve(id);
        if (!r.ok) { toast(r.reason, { color: "var(--ink)", ico: icon.info }); return; }
        haptic([10, 30, 10]); toast(`Turno para ${ATTRACTIONS[id].name} a las ${formatClock(r.turn.slotAt)}`, { ico: icon.ticket }); render();
      }),
    ];
    return () => { offs.forEach((f) => f()); stop && stop(); delete root.dataset.screen; };
  },
};
