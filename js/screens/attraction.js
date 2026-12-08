// Atracción: turno virtual, experiencia simulada, favorito y detalles bajo demanda.
// Completar ≠ guardar decisión ≠ autorizarla para Tu Reflejo. El Nodo es opcional.
import { store, getRecord, saveRecord, toggleFavorite } from "../core/store.js";
import { esc, on, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, openSheet, toast, confirmModal, startTicker, formatClock } from "../core/ui.js";
import { back, navigate } from "../core/router.js";
import { isCompleted } from "../core/progress.js";
import { hasQueue, waitMinutes, reserve, turnFor, turnState, cancelTurn, simulateExperience, suggestionsWhile } from "../core/turns.js";
import { ZONES, ATTRACTIONS } from "../data/park.js";
import { attractionMedia } from "./zone.js";
import { afterCompletion } from "../components/unlock.js";

/** Pregunta opcional: guarda cómo la vivió (decisión local). No autoriza nada por sí misma. */
export function openCheckin(a, onDone) {
  const z = ZONES[a.zone];
  const prev = getRecord(a.id);
  let pick = prev ? a.checkin.options.findIndex((o) => o.label === prev.answer.label) : -1;
  let saved = false;
  openSheet(`
    <div class="checkin">
      <span class="tag" style="--c:${z.color}">${esc(a.name)}</span>
      <h2 class="h2">${esc(a.checkin.question)}</h2>
      <div class="options" role="radiogroup" aria-label="${esc(a.checkin.question)}">
        ${a.checkin.options.map((o, i) => `<button class="option" role="radio" aria-checked="${i === pick}" data-i="${i}"><span class="option__dot"></span>${esc(o.label)}</button>`).join("")}
      </div>
      <p class="tiny">Se guarda solo en este dispositivo. Tu Reflejo lo usará únicamente si lo autorizas.</p>
      <button class="btn btn--primary btn--block" data-save ${pick < 0 ? "disabled" : ""}>Guardar</button>
      <button class="btn btn--quiet btn--block" data-close>Omitir</button>
    </div>`, {
    label: "Cómo la viviste", closeButton: false,
    onMount(sheet, close) {
      on(sheet, "click", "[data-i]", (e, t) => {
        pick = +t.dataset.i; haptic(5);
        sheet.querySelectorAll("[data-i]").forEach((b) => b.setAttribute("aria-checked", String(b === t)));
        sheet.querySelector("[data-save]").disabled = false;
      });
      on(sheet, "click", "[data-save]", () => { saveRecord(a.zone, a.id, a.checkin.options[pick]); saved = true; close(); });
    },
    onClose() { onDone && onDone(saved); },
  });
}

export default {
  mount(root, { params }) {
    const a = ATTRACTIONS[params.id];
    if (!a) { navigate("/mapa", { replace: true }); return; }
    const z = ZONES[a.zone];
    let stopTick = null, alive = true;

    function actionBlock() {
      const done = isCompleted(a.id);
      if (a.route) {
        return `<a class="btn btn--primary btn--block" href="#${a.route}">${done ? "Volver a vivirla" : "Comenzar"}</a>`;
      }
      const t = turnFor(a.id);
      if (t) {
        const st = turnState(t);
        const tips = st === "espera" ? suggestionsWhile(t) : [];
        return `
          <div class="turn-card surface">
            <div class="row row--between">
              <div><p class="label">Tu turno</p><p class="turn-card__time data">${esc(formatClock(t.slotAt))}</p></div>
              <div class="turn-card__left ${st === "ahora" ? "is-now" : ""}">${st === "ahora" ? `<span>Es tu turno</span>` : `<span class="data" data-until="${t.slotAt}"></span>`}</div>
            </div>
            ${st === "ahora" ? `<p class="small">Preséntate en el acceso de ${esc(z.name)}.</p>` : ""}
          </div>
          <button class="btn btn--primary btn--block" data-sim>${st === "ahora" ? "Vivir la experiencia" : "Simular experiencia"}</button>
          <button class="btn btn--quiet btn--block" data-cancel="${t.id}">Cancelar turno</button>
          ${tips.length ? `
            <div class="wait-tips">
              <p class="label">Mientras esperas</p>
              ${tips.map((s) => { const x = ATTRACTIONS[s.id]; return `<a class="wait-tip" href="${x.route ? "#" + x.route : "#/atraccion/" + x.id}" style="--c:${ZONES[x.zone].color}"><span class="turn-row__dot"></span><span class="grow"><b>${esc(x.name)}</b><span class="small"> · ${esc(s.reason)}</span></span>${icon.chev.replace("<svg", '<svg class="chev"')}</a>`; }).join("")}
            </div>` : ""}`;
      }
      return `
        <div class="row row--between attr-wait">
          <span class="wait"><b>${waitMinutes(a.id)}</b><span>min de espera</span></span>
          <span class="sim">Simulada</span>
        </div>
        <button class="btn btn--primary btn--block" data-reserve>Apartar turno</button>
        <button class="btn btn--quiet btn--block" data-sim>Simular experiencia</button>`;
    }

    function render() {
      if (!alive) return;
      const s = store.get();
      const fav = s.favorites.includes(a.id);
      const done = isCompleted(a.id);
      const rec = getRecord(a.id);
      root.innerHTML = `
        ${topbar({ right: `<button class="icon-btn" data-fav aria-pressed="${fav}" aria-label="${fav ? "Quitar de favoritos" : "Añadir a favoritos"}">${fav ? icon.heartFill : icon.heart}</button>` })}
        <div class="attr-hero" style="--c:${z.color}">${attractionMedia(a, "ah")}</div>
        <div class="attr-body reveal">
          <div class="row" style="--gap:8px"><a class="tag" href="#/zona/${z.id}" style="--c:${z.color}">${z.name}</a>${done ? `<span class="done">${icon.check}Vivida</span>` : ""}</div>
          <h1 class="h1">${esc(a.name)}</h1>
          <p class="body">${esc(a.pitch)}</p>
          <div class="attr-actions">${actionBlock()}</div>
          <div class="row" style="--gap:4px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn--text btn--sm" data-details>Detalles</button>
            ${done && a.checkin ? `<button class="btn btn--text btn--sm" data-checkin>${rec ? "Editar cómo la viví" : "¿Cómo la viviste?"}</button>` : ""}
          </div>
        </div>`;
      stopTick && stopTick();
      stopTick = startTicker(root, () => setTimeout(render, 400));
    }

    function doComplete() {
      const res = simulateExperience(a.id);
      haptic([10, 40, 16]);
      render();
      if (a.checkin && res.first) openCheckin(a, () => { afterCompletion(res, a.name); render(); });
      else afterCompletion(res, a.name);
    }

    const offs = [
      on(root, "click", "[data-back]", () => back(`/zona/${z.id}`)),
      on(root, "click", "[data-fav]", () => { const onFav = toggleFavorite(a.id); haptic(6); toast(onFav ? "Añadida a favoritos" : "Quitada de favoritos", { ico: onFav ? icon.heartFill : icon.heart }); render(); }),
      on(root, "click", "[data-reserve]", () => {
        const r = reserve(a.id);
        if (!r.ok) { toast(r.reason, { color: "var(--ink)", ico: icon.info }); return; }
        haptic([10, 30, 10]); toast(`Turno a las ${formatClock(r.turn.slotAt)}`, { ico: icon.ticket }); render();
      }),
      on(root, "click", "[data-cancel]", async (e, t) => {
        if (!(await confirmModal({ title: "¿Cancelar tu turno?", confirm: "Cancelar turno", cancel: "Conservar", danger: true }))) return;
        cancelTurn(t.dataset.cancel); toast("Turno cancelado", { color: "var(--ink)", ico: icon.close }); render();
      }),
      on(root, "click", "[data-sim]", doComplete),
      on(root, "click", "[data-checkin]", () => openCheckin(a, render)),
      on(root, "click", "[data-details]", () => {
        openSheet(`
          <span class="tag" style="--c:${z.color}">${z.name}</span>
          <h2 class="h2" style="margin-top:12px">${esc(a.name)}</h2>
          <p class="body" style="margin-top:10px">${esc(a.what)}</p>
          ${a.question ? `<p class="h4" style="margin-top:16px">${esc(a.question)}</p>` : ""}
          <div class="list" style="margin-top:18px">
            <div class="list__item"><span class="grow">Tipo</span><span class="small">${esc(a.kind)}</span></div>
            <div class="list__item"><span class="grow">Duración y público</span><span class="small">Por confirmar</span></div>
            <div class="list__item"><span class="grow">Accesibilidad</span><span class="small">Por confirmar</span></div>
          </div>`, { label: "Detalles" });
      }),
    ];
    render();
    return () => { alive = false; offs.forEach((f) => f()); stopTick && stopTick(); };
  },
};
