// Turnos virtuales: activos, esperas actuales (simuladas) y recomendaciones durante la espera.
import { store } from "../core/store.js";
import { esc, on, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast, confirmModal, startTicker, formatClock } from "../core/ui.js";
import { back } from "../core/router.js";
import { activeTurns, turnState, cancelTurn, simulateExperience, waitMinutes, hasQueue, reserve, suggestionsWhile } from "../core/turns.js";
import { isCompleted } from "../core/progress.js";
import { ZONES, ATTRACTIONS } from "../data/park.js";
import { TURNS } from "../config.js";
import { afterCompletion } from "../components/unlock.js";
import { openCheckin } from "./attraction.js";

export default {
  mount(root) {
    let stopTick = null, alive = true;

    function render() {
      if (!alive) return;
      const turns = activeTurns();
      const busy = new Set(turns.map((t) => t.attraction));
      const waits = Object.keys(ATTRACTIONS).filter((id) => hasQueue(id) && !busy.has(id)).sort((x, y) => waitMinutes(x) - waitMinutes(y));
      const tips = turns.length ? suggestionsWhile(turns[0]) : [];
      const expo = store.get().expo.enabled;

      root.innerHTML = `
        ${topbar()}
        <h1 class="h1">Turnos</h1>
        <p class="small" style="margin-top:6px">${turns.length}/${TURNS.maxActive} activos${expo ? " · modo exposición: el tiempo corre más rápido" : ""}</p>
        <div class="reveal" style="margin-top:20px">
          ${turns.length ? turns.map((t) => {
            const a = ATTRACTIONS[t.attraction], st = turnState(t);
            return `<article class="turn-card surface" style="--c:${ZONES[a.zone].color}">
              <div class="row row--between">
                <a href="#/atraccion/${a.id}" class="grow"><span class="tag" style="--c:${ZONES[a.zone].color}">${ZONES[a.zone].name}</span><h2 class="h3" style="margin-top:8px">${esc(a.name)}</h2></a>
                <div class="turn-card__left ${st === "ahora" ? "is-now" : ""}" style="text-align:right">
                  <p class="turn-card__time data">${esc(formatClock(t.slotAt))}</p>
                  ${st === "ahora" ? `<span>Es tu turno</span>` : `<span class="data small" data-until="${t.slotAt}"></span>`}
                </div>
              </div>
              <div class="row" style="--gap:8px;margin-top:14px">
                <button class="btn btn--primary btn--sm grow" data-sim="${a.id}">${st === "ahora" ? "Vivir la experiencia" : "Simular experiencia"}</button>
                <button class="btn btn--ghost btn--sm" data-cancel="${t.id}">Cancelar</button>
              </div>
            </article>`;
          }).join("") : `<div class="empty surface pad center"><span class="empty__icon">${icon.ticket}</span><p class="h4">Sin turnos activos</p><p class="small">Aparta uno y espera donde quieras.</p></div>`}

          ${tips.length ? `<section class="section"><h2 class="h4" style="margin-bottom:10px">Mientras esperas</h2><div class="turns-list surface">
            ${tips.map((s) => { const x = ATTRACTIONS[s.id]; return `<a class="wait-tip" href="${x.route ? "#" + x.route : "#/atraccion/" + x.id}" style="--c:${ZONES[x.zone].color}"><span class="turn-row__dot"></span><span class="grow"><b>${esc(x.name)}</b><span class="small"> · ${esc(s.reason)}</span></span>${icon.chev.replace("<svg", '<svg class="chev"')}</a>`; }).join("")}
          </div></section>` : ""}

          <section class="section">
            <div class="section__head"><h2 class="h4">Esperas ahora</h2><span class="sim">Simuladas</span></div>
            <div class="turns-list surface">
              ${waits.map((id) => { const a = ATTRACTIONS[id]; return `<div class="wait-row" style="--c:${ZONES[a.zone].color}">
                <span class="turn-row__dot"></span>
                <a class="grow" href="#/atraccion/${id}"><b>${esc(a.name)}</b>${isCompleted(id) ? `<span class="small"> · vivida</span>` : ""}</a>
                <span class="wait"><b>${waitMinutes(id)}</b><span>min</span></span>
                <button class="btn btn--ghost btn--sm" data-reserve="${id}" aria-label="Apartar turno para ${esc(a.name)}">Apartar</button>
              </div>`; }).join("")}
            </div>
          </section>
        </div>`;
      stopTick && stopTick();
      stopTick = startTicker(root, () => setTimeout(render, 500));
    }

    const offs = [
      on(root, "click", "[data-back]", () => back("/inicio")),
      on(root, "click", "[data-reserve]", (e, t) => {
        const r = reserve(t.dataset.reserve);
        if (!r.ok) { toast(r.reason, { color: "var(--ink)", ico: icon.info }); return; }
        haptic([10, 30, 10]); toast(`Turno a las ${formatClock(r.turn.slotAt)}`, { ico: icon.ticket }); render();
      }),
      on(root, "click", "[data-cancel]", async (e, t) => {
        if (!(await confirmModal({ title: "¿Cancelar tu turno?", confirm: "Cancelar turno", cancel: "Conservar", danger: true }))) return;
        cancelTurn(t.dataset.cancel); render();
      }),
      on(root, "click", "[data-sim]", (e, t) => {
        const a = ATTRACTIONS[t.dataset.sim];
        const res = simulateExperience(a.id); render();
        if (res.first && a.checkin) openCheckin(a, () => afterCompletion(res, a.name)); else afterCompletion(res, a.name);
      }),
    ];
    render();
    return () => { alive = false; offs.forEach((f) => f()); stopTick && stopTick(); };
  },
};
