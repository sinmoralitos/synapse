// Inicio · jerarquía: marca → saludo → Nodo → recomendación protagonista → turnos → El Núcleo → accesos
// (zonas, mapa, atracciones y turnos, gastronomía, CACHÉ; «Más» revela espectáculos y servicios) → Descubre SYNAPSE.
import { store } from "../core/store.js";
import { esc, on, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { toast, startTicker, unlockMeter, formatClock } from "../core/ui.js";
import { eligibility } from "../core/progress.js";
import { activeTurns, waitMinutes, hasQueue, reserve, turnFor, turnState } from "../core/turns.js";
import { ZONES, ATTRACTIONS } from "../data/park.js";
import { mountSphere } from "../engine/sphere.js";
import { bestNext } from "../engine/eco-engine.js";
import { attractionMedia } from "./zone.js";
import { glyph } from "../core/icons.js";
import { ZONE_ORDER } from "../data/park.js";
import { cartCount } from "../core/orders.js";
import { campaignsSection, bindCampaigns } from "../components/campaigns.js";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export function nodoChip() {
  const n = store.get().nodo;
  return `<a class="nodo-chip ${n.linked ? "is-on" : ""}" href="#/nodo" aria-label="${n.linked ? `Nodo conectado ${esc(n.id)}` : "Conectar Nodo"}">
    <span class="nodo-chip__dot"></span>${n.linked ? `<span class="data">${esc(n.id)}</span>` : "Conectar Nodo"}</a>`;
}

export function turnRow(t) {
  const a = ATTRACTIONS[t.attraction];
  const now = turnState(t) === "ahora";
  return `<a class="turn-row" href="#/atraccion/${a.id}" style="--c:${ZONES[a.zone].color}">
    <span class="turn-row__dot"></span>
    <span class="grow"><b>${esc(a.name)}</b><span class="small"> · <span class="data">${esc(formatClock(t.slotAt))}</span></span></span>
    <span class="turn-row__left ${now ? "is-now" : ""}">${now ? "Es tu turno" : `<span class="data" data-until="${t.slotAt}"></span>`}</span>
  </a>`;
}

export default {
  mount(root) {
    let sphere = null, stopTick = null, alive = true, unbindDisc = null, moreOpen = false;

    function render() {
      if (!alive) return;
      const s = store.get();
      const e = eligibility();
      const name = s.visitor.name.trim().split(" ")[0];
      const pick = bestNext();
      const a = pick ? ATTRACTIONS[pick.id] : null;
      const turns = activeTurns();
      const myTurn = a ? turnFor(a.id) : null;

      const featured = a ? `
        <article class="feature" style="--c:${ZONES[a.zone].color}">
          <a class="feature__media" href="#/atraccion/${a.id}">${attractionMedia(a, "hf")}<span class="tag tag--glass feature__tag" style="--c:${ZONES[a.zone].color}">${ZONES[a.zone].name}</span></a>
          <div class="feature__body">
            <p class="label">Para ti ahora</p>
            <div class="row row--between" style="align-items:flex-end">
              <h2 class="h2">${esc(a.name)}</h2>
              ${hasQueue(a.id) ? `<span class="wait"><b>${waitMinutes(a.id)}</b><span>min</span></span>` : `<span class="small">En la app</span>`}
            </div>
            ${hasQueue(a.id) ? `<p class="sim">Espera simulada</p>` : ""}
            ${a.route
              ? `<a class="btn btn--primary btn--block" href="#${a.route}">Comenzar</a>`
              : myTurn ? `<a class="btn btn--secondary btn--block" href="#/atraccion/${a.id}">Tu turno · <span class="data" data-until="${myTurn.slotAt}"></span></a>`
              : `<button class="btn btn--primary btn--block" data-reserve="${a.id}">Apartar turno</button>`}
          </div>
        </article>` : `
        <article class="feature feature--done surface pad"><p class="label">Recorrido completo</p><h2 class="h2" style="margin-top:6px">Viviste todo SYNAPSE</h2></article>`;

      root.innerHTML = `
        <header class="home-head">
          <img class="home-head__mark" src="assets/img/brand/wordmark.webp" alt="SYNAPSE" width="940" height="86" />
          ${nodoChip()}
        </header>
        <div class="reveal">
          <div class="home-hello"><p class="label">${greeting()}</p><h1 class="h1">${name ? `Hola, ${esc(name)}` : "Hola"}</h1></div>
          ${featured}
          ${turns.length ? `
          <section class="section">
            <div class="section__head"><h2 class="h4">Tus turnos</h2><a class="small ink-accent" href="#/turnos">Ver todos</a></div>
            <div class="turns-list surface">${turns.map(turnRow).join("")}</div>
          </section>` : ""}
          <a class="core-row ${e.eligible ? "is-open" : ""}" href="#/nucleo">
            <canvas class="core-row__sphere" aria-hidden="true"></canvas>
            <div class="grow">
              <p class="label">El Núcleo</p>
              <p class="h4">${e.eligible ? "Te espera" : "Todavía estás por descubrirte"}</p>
              ${e.eligible ? `<p class="small">Genera Tu Reflejo</p>` : unlockMeter(e)}
            </div>
            ${icon.chev.replace("<svg", '<svg class="chev"')}
          </a>
          <section class="section home-park" aria-labelledby="park-t">
            <div class="section__head"><h2 class="h4" id="park-t">El parque</h2><a class="small ink-accent" href="#/mapa">Mapa</a></div>
            <nav class="zone-strip" aria-label="Las cinco zonas">
              ${ZONE_ORDER.map((z) => `<a class="zone-pill" href="#/zona/${z}" style="--c:${ZONES[z].color}"><span class="zone-pill__g">${glyph[z]}</span>${ZONES[z].name}</a>`).join("")}
            </nav>
            <nav class="quick quick--4" aria-label="Accesos rápidos">
              <a class="quick__item" href="#/mapa"><span class="quick__icon">${icon.map}</span>Mapa</a>
              <a class="quick__item" href="#/atracciones"><span class="quick__icon">${icon.ticket}${turns.length ? `<i class="quick__badge data">${turns.length}</i>` : ""}</span>Atracciones</a>
              <a class="quick__item" href="#/gastronomia"><span class="quick__icon">${icon.food}${cartCount() ? `<i class="quick__badge data">${cartCount()}</i>` : ""}</span>Comer</a>
              <a class="quick__item" href="#/cache"><span class="quick__icon">${icon.bag}</span>CACHÉ</a>
            </nav>
            <div class="home-more ${moreOpen ? "is-open" : ""}" id="home-more" ${moreOpen ? "" : "hidden"}>
              <a class="list__item list__item--link" href="#/turnos"><span class="list__icon">${icon.clock}</span><span class="grow">Mis turnos</span><span class="small data">${turns.length}</span>${icon.chev.replace("<svg", '<svg class="chev"')}</a>
              <a class="list__item list__item--link" href="#/espectaculos"><span class="list__icon">${icon.stage}</span><span class="grow">Espectáculos</span>${icon.chev.replace("<svg", '<svg class="chev"')}</a>
              <a class="list__item list__item--link" href="#/servicios"><span class="list__icon">${icon.grid}</span><span class="grow">Todos los servicios</span>${icon.chev.replace("<svg", '<svg class="chev"')}</a>
            </div>
            <button class="home-more__toggle" data-more aria-expanded="${moreOpen}" aria-controls="home-more">${moreOpen ? "Menos" : "Más del parque"}<span class="home-more__chev">${icon.chev}</span></button>
          </section>
          ${campaignsSection()}
        </div>`;

      sphere && sphere.stop();
      sphere = mountSphere(root.querySelector(".core-row__sphere"), { scale: 0.42, speed: 0.2, locked: !e.eligible, glow: e.eligible });
      stopTick && stopTick();
      stopTick = startTicker(root);
      unbindDisc && unbindDisc();
      unbindDisc = bindCampaigns(root);
    }

    const offs = [
      on(root, "click", "[data-more]", (ev, t) => {
        moreOpen = !moreOpen; haptic(4);
        const box = root.querySelector("#home-more");
        box.hidden = !moreOpen; box.classList.toggle("is-open", moreOpen);
        t.setAttribute("aria-expanded", String(moreOpen));
        t.firstChild.textContent = moreOpen ? "Menos" : "Más del parque";
      }),
      on(root, "click", "[data-reserve]", (ev, t) => {
        const id = t.dataset.reserve; const r = reserve(id);
        if (!r.ok) { toast(r.reason, { color: "var(--ink)", ico: icon.info }); return; }
        haptic([10, 30, 10]);
        toast(`Turno para ${ATTRACTIONS[id].name} a las ${formatClock(r.turn.slotAt)}`, { ico: icon.ticket });
        render();
      }),
    ];
    render();
    return () => { alive = false; offs.forEach((f) => f()); sphere && sphere.stop(); stopTick && stopTick(); unbindDisc && unbindDisc(); };
  },
};
