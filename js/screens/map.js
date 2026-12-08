// Mapa a pantalla completa sobre la vista cenital canon (distribución original sin cambios).
// Paneo, zoom (rueda, pellizco, botones), filtros y fichas en hojas inferiores de cristal blanco.
import { esc, on, clamp, haptic } from "../core/dom.js";
import { icon, glyph } from "../core/icons.js";
import { openSheet, toast, formatClock } from "../core/ui.js";
import { completedSet, eligibility } from "../core/progress.js";
import { hasQueue, waitMinutes, reserve, turnFor } from "../core/turns.js";
import { ZONES, ZONE_ORDER, ATTRACTIONS, ACCESSES, NUCLEO } from "../data/park.js";
import { MAP_SERVICES, MAP_SERVICE_KINDS } from "../data/commerce.js";

const SERVICE_ICON = { restaurante: "food", comida: "snack", tienda: "bag", sanitarios: "wc", otros: "info" };

const MAX = 3.4;
const IMG_RATIO = 1167 / 1400;

export default {
  mount(root, { query }) {
    const done = completedSet();
    const open = eligibility().eligible;
    const layers = { zonas: true, atracciones: true, accesos: false };

    const pin = (kind, id, { x, y }, label, color, inner) =>
      `<button class="pin pin--${kind}" data-pin="${kind}:${id}" style="left:${x}%;top:${y}%;--c:${color}" aria-label="${esc(label)}">${inner}<span class="pin__label">${esc(label)}</span></button>`;
    const pins = [
      pin("nucleo", "nucleo", NUCLEO.map, `El Núcleo${open ? "" : " (bloqueado)"}`, "#ffffff", `<span class="pin__core ${open ? "is-open" : ""}">${glyph.nucleo}${open ? "" : `<span class="pin__lock">${icon.lock}</span>`}</span>`),
      ...ZONE_ORDER.map((z) => pin("zona", z, ZONES[z].map, ZONES[z].name, ZONES[z].color, `<span class="pin__glyph">${glyph[z]}</span>`)),
      ...Object.values(ATTRACTIONS).map((a) => pin("atraccion", a.id, a.map, a.name, ZONES[a.zone].color, `<span class="pin__dot ${done.has(a.id) ? "is-done" : ""}"></span>`)),
      ...Object.values(ACCESSES).map((a) => pin("acceso", a.id, a.map, a.name, "#1d1d1f", `<span class="pin__door">${icon.door}</span>`)),
      // Servicios: solo se dibujan los que tengan una ubicación CONFIRMADA (hoy ninguno: marcadores desactivados).
      ...MAP_SERVICES.filter((x) => x.map && x.confirmed).map((x) => pin("servicio", x.id, x.map, x.name, "#1d1d1f", `<span class="pin__door">${icon[SERVICE_ICON[x.kind]]}</span>`)),
    ].join("");

    root.innerHTML = `
      <section class="mapx">
        <div class="map" id="map" data-zonas="true" data-atracciones="true" data-accesos="false">
          <div class="map__inner" id="map-inner">
            <img class="map__img" src="assets/img/map/cenital.webp" alt="Vista cenital del parque SYNAPSE: cinco zonas alrededor de El Núcleo" draggable="false" />
            <div class="map__pins">${pins}</div>
          </div>
        </div>
        <header class="mapx__top">
          <h1 class="h2">Mapa</h1>
          <div class="chips" role="group" aria-label="Filtros">
            <button class="chip chip--glass" data-layer="zonas" aria-pressed="true">Zonas</button>
            <button class="chip chip--glass" data-layer="atracciones" aria-pressed="true">Atracciones</button>
            <button class="chip chip--glass" data-layer="accesos" aria-pressed="false">Accesos</button>
            <button class="chip chip--glass" data-services aria-haspopup="dialog">Servicios</button>
          </div>
        </header>
        <div class="mapx__tools">
          <button class="icon-btn" data-zoom="1" aria-label="Acercar">${icon.plus}</button>
          <button class="icon-btn" data-zoom="-1" aria-label="Alejar">${icon.minus}</button>
          <button class="icon-btn" data-reset aria-label="Ver todo el parque">${icon.locate}</button>
          <button class="icon-btn" data-list aria-label="Lista de zonas">${icon.layers}</button>
        </div>
      </section>`;

    const map = root.querySelector("#map");
    const inner = root.querySelector("#map-inner");
    let s = 1, tx = 0, ty = 0, fit = 1;

    function size() {
      // El contenido base cubre el alto del contenedor; «fit» permite ver el parque completo.
      const W = map.clientWidth, H = map.clientHeight;
      const baseW = Math.max(W, H / IMG_RATIO);
      inner.style.width = baseW + "px";
      fit = Math.min(1, W / baseW, H / (baseW * IMG_RATIO));
    }
    function apply(anim = false) {
      const W = map.clientWidth, H = map.clientHeight, cw = inner.offsetWidth * s, ch = inner.offsetHeight * s;
      tx = cw <= W ? (W - cw) / 2 : clamp(tx, W - cw, 0);
      ty = ch <= H ? (H - ch) / 2 : clamp(ty, H - ch, 0);
      inner.style.transition = anim ? "transform 520ms var(--ease)" : "none";
      inner.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
      inner.style.setProperty("--inv", (1 / s).toFixed(3));
      map.dataset.zoomed = s > fit * 1.7;
    }
    function zoomAt(ns, cx, cy, anim) { ns = clamp(ns, fit, MAX); tx = cx - ((cx - tx) * ns) / s; ty = cy - ((cy - ty) * ns) / s; s = ns; apply(anim); }
    function focus(x, y, ns = fit * 2.2) {
      s = clamp(ns, fit, MAX);
      tx = map.clientWidth / 2 - (x / 100) * inner.offsetWidth * s;
      ty = map.clientHeight / 2 - (y / 100) * inner.offsetHeight * s;
      apply(true);
    }
    const reset = () => { s = fit; apply(true); };

    // Gestos
    const pts = new Map(); let moved = 0, startDist = 0, startS = 1, captured = false;
    map.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; startDist = Math.hypot(a.x - b.x, a.y - b.y); startS = s; } });
    map.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId), cur = { x: e.clientX, y: e.clientY }; pts.set(e.pointerId, cur);
      if (pts.size === 1) {
        const dx = cur.x - prev.x, dy = cur.y - prev.y; moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 8) { if (!captured) { try { map.setPointerCapture(e.pointerId); } catch (_) {} captured = true; map.classList.add("is-dragging"); } tx += dx; ty += dy; apply(); }
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()], r = map.getBoundingClientRect(); moved = 99;
        zoomAt(startS * (Math.hypot(a.x - b.x, a.y - b.y) / startDist), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      }
    });
    const up = (e) => { pts.delete(e.pointerId); if (!pts.size) { captured = false; map.classList.remove("is-dragging"); } };
    map.addEventListener("pointerup", up); map.addEventListener("pointercancel", up);
    map.addEventListener("wheel", (e) => { e.preventDefault(); const r = map.getBoundingClientRect(); zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top); }, { passive: false });

    const chev = icon.chev.replace("<svg", '<svg class="chev"');
    function openDetail(kind, id) {
      haptic(6);
      let html = "";
      if (kind === "nucleo") {
        const e = eligibility();
        html = `<p class="label">Centro del parque</p><h2 class="h2" style="margin-top:4px">El Núcleo</h2>
          <p class="body" style="margin-top:8px">${e.eligible ? "Te espera." : "Todavía estás por descubrirte."}</p>
          <a class="btn btn--primary btn--block" style="margin-top:18px" href="#/nucleo" data-close>${e.eligible ? "Ir a El Núcleo" : "Ver progreso"}</a>`;
      } else if (kind === "zona") {
        const z = ZONES[id];
        html = `<div class="row" style="--gap:12px"><span class="list__icon" style="--c:${z.color};width:44px;height:44px;border-radius:14px">${glyph[id]}</span><div><h2 class="h2">${z.name}</h2><p class="small">${esc(z.verb)}</p></div></div>
          <div class="list" style="margin-top:16px">${z.attractions.map((a) => `<a class="list__item list__item--link" href="#/atraccion/${a}" data-close><span class="pin__dot ${done.has(a) ? "is-done" : ""}" style="position:static;--c:${z.color}"></span><b class="grow">${esc(ATTRACTIONS[a].name)}</b>${hasQueue(a) ? `<span class="wait"><b>${waitMinutes(a)}</b><span>min</span></span>` : ""}${chev}</a>`).join("")}</div>
          <a class="btn btn--primary btn--block" style="margin-top:16px" href="#/zona/${id}" data-close>Ver ${z.name}</a>`;
      } else if (kind === "atraccion") {
        const a = ATTRACTIONS[id], z = ZONES[a.zone], t = turnFor(id);
        html = `<span class="tag" style="--c:${z.color}">${z.name}</span>
          <div class="row row--between" style="margin-top:10px;align-items:flex-end"><h2 class="h2">${esc(a.name)}</h2>${hasQueue(id) ? `<span class="wait"><b>${waitMinutes(id)}</b><span>min</span></span>` : ""}</div>
          <p class="small" style="margin-top:6px">${esc(a.pitch)}</p>
          ${hasQueue(id) ? `<p class="sim" style="margin-top:4px">Espera simulada</p>` : ""}
          <div class="stack" style="--gap:6px;margin-top:16px">
            ${a.route ? `<a class="btn btn--primary btn--block" href="#${a.route}" data-close>Comenzar</a>`
              : t ? `<a class="btn btn--secondary btn--block" href="#/atraccion/${id}" data-close>Tu turno · <span class="data">${formatClock(t.slotAt)}</span></a>`
              : `<button class="btn btn--primary btn--block" data-sheet-reserve="${id}">Apartar turno</button>`}
            <a class="btn btn--quiet btn--block" href="#/atraccion/${id}" data-close>Ver ficha</a>
          </div>`;
      } else if (kind === "servicio") {
        const x = MAP_SERVICES.find((m) => m.id === id);
        html = `<p class="label">${esc(MAP_SERVICE_KINDS[x.kind])}</p><h2 class="h2" style="margin-top:4px">${esc(x.name)}</h2>
          ${x.href ? `<a class="btn btn--primary btn--block" style="margin-top:16px" href="${x.href}" data-close>Abrir</a>` : ""}`;
      } else if (kind === "acceso") {
        const a = ACCESSES[id];
        html = `<div class="sheet-media"><img src="${a.img}" alt="${esc(a.name)}" /></div>
          <h2 class="h2" style="margin-top:14px">${esc(a.name)}</h2><p class="small" style="margin-top:4px">${esc(a.role)}</p>
          ${a.zone ? `<a class="btn btn--secondary btn--block" style="margin-top:16px" href="#/zona/${a.zone}" data-close>Ir a ${ZONES[a.zone].name}</a>` : ""}`;
      }
      openSheet(html, {
        label: "Detalle del mapa",
        onMount(sheet, close) {
          on(sheet, "click", "[data-sheet-reserve]", (e, b) => {
            const r = reserve(b.dataset.sheetReserve);
            if (!r.ok) { toast(r.reason, { color: "var(--ink)", ico: icon.info }); return; }
            toast(`Turno a las ${formatClock(r.turn.slotAt)}`, { ico: icon.ticket }); close();
          });
        },
      });
    }

    function openServices() {
      haptic(5);
      const groups = Object.keys(MAP_SERVICE_KINDS).map((k) => [k, MAP_SERVICES.filter((x) => x.kind === k)]).filter(([, l]) => l.length);
      const anyPlaced = MAP_SERVICES.some((x) => x.map && x.confirmed);
      openSheet(`<h2 class="h2">Servicios</h2>
        <p class="small" style="margin-top:6px">${anyPlaced ? "Toca un servicio para verlo." : "Ubicaciones en el mapa por confirmar: los marcadores se activarán cuando estén definidas."}</p>
        ${groups.map(([k, l]) => `<p class="label" style="margin-top:18px">${esc(MAP_SERVICE_KINDS[k])}</p>
          <div class="list" style="margin-top:8px">${l.map((x) => x.href
            ? `<a class="list__item list__item--link" href="${x.href}" data-close data-service="${x.id}"><span class="list__icon">${icon[SERVICE_ICON[x.kind]]}</span><b class="grow">${esc(x.name)}</b>${x.map && x.confirmed ? "" : `<span class="tiny">Ubicación por confirmar</span>`}${chev}</a>`
            : `<div class="list__item is-off" data-service="${x.id}"><span class="list__icon">${icon[SERVICE_ICON[x.kind]]}</span><b class="grow">${esc(x.name)}</b><span class="tiny">Ubicación por confirmar</span></div>`).join("")}</div>`).join("")}`, { label: "Servicios" });
    }

    const offs = [
      on(root, "click", "[data-pin]", (e, t) => { if (moved > 8) return; const [k, id] = t.dataset.pin.split(":"); openDetail(k, id); }),
      on(root, "click", "[data-zoom]", (e, t) => zoomAt(s * (t.dataset.zoom === "1" ? 1.45 : 1 / 1.45), map.clientWidth / 2, map.clientHeight / 2, true)),
      on(root, "click", "[data-reset]", reset),
      on(root, "click", "[data-list]", () => openSheet(`<h2 class="h2">Zonas</h2><div class="list" style="margin-top:14px">
        ${ZONE_ORDER.map((z) => `<a class="list__item list__item--link" href="#/zona/${z}" data-close style="--c:${ZONES[z].color}"><span class="list__icon">${glyph[z]}</span><b class="grow">${ZONES[z].name}</b><span class="small data">${ZONES[z].attractions.filter((a) => done.has(a)).length}/2</span>${chev}</a>`).join("")}
        <a class="list__item list__item--link" href="#/nucleo" data-close><span class="list__icon">${glyph.nucleo}</span><b class="grow">El Núcleo</b>${chev}</a></div>`, { label: "Zonas" })),
      on(root, "click", "[data-services]", () => openServices()),
      on(root, "click", "[data-layer]", (e, t) => { const k = t.dataset.layer; layers[k] = !layers[k]; t.setAttribute("aria-pressed", String(layers[k])); map.dataset[k] = layers[k]; haptic(5); }),
    ];
    const onResize = () => { size(); apply(); };
    window.addEventListener("resize", onResize);

    const img = root.querySelector(".map__img");
    const ready = () => {
      size(); s = fit; apply();
      const f = query.foco;
      const target = f && (ZONES[f]?.map || ATTRACTIONS[f]?.map || ACCESSES[f]?.map || (f === "nucleo" && NUCLEO.map));
      if (target) setTimeout(() => focus(target.x, target.y), 250);
    };
    if (img.complete) ready(); else img.addEventListener("load", ready, { once: true });
    return () => { offs.forEach((f) => f()); window.removeEventListener("resize", onResize); };
  },
};
