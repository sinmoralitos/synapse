// Perfil: identidad viva, color personal, turnos, favoritos, experiencias, privacidad, Nodo y modo exposición.
import { store, removeRecord, defaults, VERSION } from "../core/store.js";
import { esc, on, haptic, download, formatTime } from "../core/dom.js";
import { icon, glyph } from "../core/icons.js";
import { toast, confirmModal, openSheet } from "../core/ui.js";
import { navigate } from "../core/router.js";
import { eligibility } from "../core/progress.js";
import { setAccentMode } from "../core/accent.js";
import { activeTurns, simulateExperience } from "../core/turns.js";
import { ZONES, ZONE_ORDER, ATTRACTIONS } from "../data/park.js";
import { ACCENT_ORIGINAL, EXPO } from "../config.js";
import { mountIdentityArt } from "../art/index.js";
import { nodoChip } from "./home.js";
import { showUnlock } from "../components/unlock.js";
import { RAMEN, money } from "../data/commerce.js";

const MANUAL = [ACCENT_ORIGINAL, ...ZONE_ORDER.filter((z) => z !== "tu").map((z) => ZONES[z].color)];
const chev = icon.chev.replace("<svg", '<svg class="chev"');

export default {
  mount(root, { query }) {
    let identity = null, alive = true;
    // Obra persistente: la esfera de cristal no se recrea al re-renderizar el perfil.
    const host = document.createElement("div");
    host.className = "art-host";
    mountIdentityArt(host, () => store.get()).then((a) => { if (!alive) { a.dispose(); return; } identity = a; window.__synapseArt = a; });

    function render() {
      if (!alive) return;
      const s = store.get();
      const e = eligibility();
      const mode = s.prefs.accentMode;
      const nTurns = activeTurns().length;
      const nDone = Object.keys(s.completions).length;
      root.innerHTML = `
        <header class="profile-head reveal">
          <div class="profile-identity"><div data-art-slot></div>
            <button class="icon-btn icon-btn--plain profile-identity__reset" data-id-reset aria-label="Restablecer la vista">${icon.refresh}</button></div>
          <div class="row" style="--gap:6px;justify-content:center">
            <h1 class="h2">${esc(s.visitor.name || "Tu perfil")}</h1>
            <button class="icon-btn icon-btn--plain" data-edit aria-label="Editar nombre">${icon.edit}</button>
          </div>
          <p class="small center"><span class="data">${nDone}</span> experiencia${nDone === 1 ? "" : "s"} · <span class="data">${e.zones}</span> zona${e.zones === 1 ? "" : "s"}</p>
          <div class="center" style="margin-top:10px">${nodoChip()}</div>
        </header>

        <section class="section">
          <div class="section__head"><h2 class="h4">Tu color</h2><span class="accent-dot" aria-hidden="true"></span></div>
          <div class="segmented" role="radiogroup" aria-label="Modo de color">
            ${[["adaptive", "Adaptativa"], ["manual", "Manual"], ["original", "Original"]].map(([k, l]) => `<button role="radio" aria-checked="${mode === k}" data-mode="${k}">${l}</button>`).join("")}
          </div>
          <p class="small" style="margin-top:10px">${mode === "adaptive" ? "Cambia según tus elecciones." : mode === "manual" ? "Selecciona tu color." : "Violeta SYNAPSE."}</p>
          ${mode === "manual" ? `<div class="swatch-row" role="radiogroup" aria-label="Color">${MANUAL.map((c) => `<button class="swatch-sm" role="radio" aria-checked="${s.prefs.manualAccent.toUpperCase() === c.toUpperCase()}" data-color="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join("")}</div>` : ""}
        </section>

        <section class="section">
          <div class="list">
            <a class="list__item list__item--link" href="#/turnos"><span class="list__icon">${icon.ticket}</span><span class="grow">Turnos</span><span class="small data">${nTurns}</span>${chev}</a>
            <button class="list__item list__item--link" data-panel="favoritos"><span class="list__icon">${icon.heart}</span><span class="grow">Favoritos</span><span class="small data">${s.favorites.length}</span>${chev}</button>
            <button class="list__item list__item--link" data-panel="pedidos"><span class="list__icon">${icon.receipt}</span><span class="grow">Tus pedidos</span><span class="small data">${s.ramen.orders.length}</span>${chev}</button>
            <a class="list__item list__item--link" href="#/cache?ver=recuerdos"><span class="list__icon">${icon.sparkles}</span><span class="grow">Tus recuerdos digitales</span>${chev}</a>
            <button class="list__item list__item--link" data-panel="experiencias"><span class="list__icon">${icon.check}</span><span class="grow">Experiencias vividas</span><span class="small data">${nDone}</span>${chev}</button>
            <button class="list__item list__item--link" data-panel="privacidad"><span class="list__icon">${icon.shield}</span><span class="grow">Privacidad · Tu Reflejo</span><span class="small">${s.sharing.enabled ? "Autorizado" : "Desactivado"}</span>${chev}</button>
            <a class="list__item list__item--link" href="#/nodo"><span class="list__icon">${icon.nodo}</span><span class="grow">Tu Nodo</span><span class="small">${s.nodo.linked ? "Conectado" : "Opcional"}</span>${chev}</a>
          </div>
        </section>
        <section class="section">
          <div class="list">
            <button class="list__item list__item--link" data-panel="expo"><span class="list__icon">${icon.presentation}</span><span class="grow">Modo exposición</span><span class="small">${s.expo.enabled ? "Activo" : "No"}${s.demo.presenter ? " · Presentador" : ""}</span>${chev}</button>
            <button class="list__item list__item--link" data-export><span class="list__icon">${icon.export}</span><span class="grow">Exportar mis datos</span></button>
            <button class="list__item list__item--link" data-wipe style="--c:#c4314b"><span class="list__icon">${icon.trash}</span><span class="grow" style="color:#c4314b">Borrar mis datos</span></button>
          </div>
          <p class="tiny center" style="margin-top:18px">SYNAPSE APP <span class="data">${VERSION}</span></p>
        </section>`;
      root.querySelector("[data-art-slot]")?.replaceWith(host);
      identity && identity.refresh();
    }

    /* ---------------------------------------------------------- Paneles */
    const panels = {
      pedidos() {
        const list = store.get().ramen.orders;
        openSheet(`<h2 class="h2">Tus pedidos</h2>
          <p class="small" style="margin-top:6px">Pedidos simulados en ${esc(RAMEN.name)}. No se realizó ningún cobro ni pedido real.</p>
          ${list.length ? `<div class="list" style="margin-top:14px">${list.map((o) => `<a class="list__item list__item--link" href="#/pedido/${esc(o.id)}" data-close data-order="${esc(o.id)}"><span class="list__icon">${icon.receipt}</span>
            <span class="grow"><b class="data">${esc(o.id)}</b><span class="small"> · ${o.items.reduce((n, i) => n + i.qty, 0)} artículo${o.items.reduce((n, i) => n + i.qty, 0) === 1 ? "" : "s"} · ${esc(formatTime(o.at))}</span></span>
            <span class="data small">${money(o.total)}</span>${chev}</a>`).join("")}</div>`
            : `<p class="small" style="margin-top:12px">Aún no hay pedidos.</p><a class="btn btn--secondary btn--block" style="margin-top:14px" href="#/gastronomia/ramen/menu" data-close>Ver el menú de RAMEN</a>`}`, { label: "Tus pedidos" });
      },
      favoritos() {
        const fav = store.get().favorites.filter((id) => ATTRACTIONS[id]);
        openSheet(`<h2 class="h2">Favoritos</h2>${fav.length ? `<div class="list" style="margin-top:14px">${fav.map((id) => { const a = ATTRACTIONS[id]; return `<a class="list__item list__item--link" href="#/atraccion/${id}" data-close style="--c:${ZONES[a.zone].color}"><span class="list__icon">${glyph[a.zone]}</span><b class="grow">${esc(a.name)}</b>${chev}</a>`; }).join("")}</div>` : `<p class="small" style="margin-top:10px">Toca el corazón en cualquier atracción.</p>`}`, { label: "Favoritos" });
      },
      experiencias() {
        const c = store.get().completions;
        const ids = Object.keys(c).filter((id) => ATTRACTIONS[id]).sort((a, b) => c[b].firstAt - c[a].firstAt);
        openSheet(`<h2 class="h2">Experiencias vividas</h2>${ids.length ? `<div class="list" style="margin-top:14px">${ids.map((id) => { const a = ATTRACTIONS[id]; return `<a class="list__item list__item--link" href="${a.route ? "#" + a.route : "#/atraccion/" + id}" data-close style="--c:${ZONES[a.zone].color}"><span class="list__icon">${glyph[a.zone]}</span><span class="grow"><b>${esc(a.name)}</b><span class="small"> · <span class="data">${esc(formatTime(c[id].firstAt))}</span></span></span>${chev}</a>`; }).join("")}</div>` : `<p class="small" style="margin-top:10px">Aún no hay experiencias. Abrir una ficha o apartar un turno no cuenta: hay que vivirla.</p>`}`, { label: "Experiencias" });
      },
      privacidad() {
        const draw = () => {
          const s = store.get();
          return `<h2 class="h2">Tu Reflejo</h2>
            <p class="small" style="margin-top:6px">Elige qué puede usar El Núcleo. Todo empieza desactivado y nada sale de este dispositivo.</p>
            <div class="list" style="margin-top:16px">
              <label class="list__item"><span class="list__icon">${icon.shield}</span><b class="grow">Autorizar datos</b>
                <span class="switch"><input type="checkbox" data-share="enabled" ${s.sharing.enabled ? "checked" : ""} aria-label="Autorizar datos para Tu Reflejo" /><span class="switch__track"></span></span></label>
              ${ZONE_ORDER.map((z) => `<label class="list__item ${s.sharing.enabled ? "" : "is-off"}" style="--c:${ZONES[z].color}"><span class="list__icon">${glyph[z]}</span><span class="grow">${ZONES[z].name}</span>
                <span class="switch"><input type="checkbox" data-share="${z}" ${s.sharing[z] ? "checked" : ""} ${s.sharing.enabled ? "" : "disabled"} aria-label="Autorizar ${ZONES[z].name}" /><span class="switch__track"></span></span></label>`).join("")}
            </div>
            <p class="small" style="margin-top:12px">Sin autorización, El Núcleo genera un reflejo abstracto. El desbloqueo no depende de esto.</p>
            <h3 class="h4" style="margin-top:22px">Decisiones guardadas</h3>
            ${s.records.length ? `<div class="list" style="margin-top:10px">${s.records.map((r) => `<div class="list__item" style="--c:${ZONES[r.zone].color}"><span class="list__icon">${glyph[r.zone]}</span><span class="grow"><b>${esc(ATTRACTIONS[r.attraction]?.name || "")}</b><span class="small"> · ${esc(r.answer.label)}</span></span><button class="icon-btn icon-btn--plain" data-del="${r.id}" aria-label="Borrar">${icon.trash}</button></div>`).join("")}</div>` : `<p class="small" style="margin-top:8px">Ninguna todavía.</p>`}`;
        };
        openSheet(`<div data-priv>${draw()}</div>`, {
          label: "Privacidad",
          onMount(sheet) {
            const box = sheet.querySelector("[data-priv]");
            on(sheet, "change", "[data-share]", (e, t) => { store.update((s) => { s.sharing[t.dataset.share] = t.checked; }); haptic(5); box.innerHTML = draw(); });
            on(sheet, "click", "[data-del]", (e, t) => { removeRecord(t.dataset.del); box.innerHTML = draw(); });
          },
          onClose: render,
        });
      },
      expo() {
        const draw = () => {
          const s = store.get();
          return `<h2 class="h2">Modo exposición</h2>
            <p class="small" style="margin-top:6px">Para presentar la app en vivo: los turnos avanzan 60 veces más rápido.</p>
            <div class="list" style="margin-top:16px"><label class="list__item"><span class="list__icon">${icon.presentation}</span><b class="grow">Activar</b>
              <span class="switch"><input type="checkbox" data-expo ${s.expo.enabled ? "checked" : ""} aria-label="Activar modo exposición" /><span class="switch__track"></span></span></label></div>
            <p class="small" style="margin-top:10px">Los turnos llegan antes, pero tienes ${EXPO.windowRealMinutes} minutos reales para presentarte.</p>
            ${s.demo.presenter ? `<div class="presenter surface pad" style="margin-top:16px">
              <p class="label">Modalidad del presentador</p>
              <p class="small" style="margin-top:4px">Atajo de demostración para la exposición. No es una función de seguridad.</p>
              <button class="btn btn--secondary btn--block" style="margin-top:12px" data-demo-three>Registrar 3 experiencias en 2 zonas</button>
            </div>` : ""}
            <div class="stack" style="--gap:8px;margin-top:16px">
              <button class="btn btn--quiet btn--block" data-demo-reset>Reiniciar la visita</button>
            </div>`;
        };
        openSheet(`<div data-expo-box>${draw()}</div>`, {
          label: "Modo exposición",
          onMount(sheet, close) {
            const box = sheet.querySelector("[data-expo-box]");
            on(sheet, "change", "[data-expo]", (e, t) => { store.update((s) => { s.expo.enabled = t.checked; }); box.innerHTML = draw(); });
            on(sheet, "click", "[data-demo-three]", () => {
              if (!store.get().demo.presenter) return;   // solo en la modalidad explícita del presentador
              const unlocked = ["mariposa", "jardin-vivo", "vector"].map((id) => simulateExperience(id)).some((r) => r.newlyUnlocked);
              close(); render();
              toast("3 experiencias simuladas");
              if (unlocked) setTimeout(showUnlock, 600);
            });
            on(sheet, "click", "[data-demo-reset]", async () => {
              if (!(await confirmModal({ title: "¿Reiniciar la visita?", text: "Se borran experiencias, turnos y decisiones. Se conservan tu color y el modo exposición.", confirm: "Reiniciar", danger: true }))) return;
              const keep = store.get();
              store.update((s) => { const d = defaults(); Object.assign(s, d, { onboarded: true, prefs: keep.prefs, expo: keep.expo, demo: keep.demo }); });
              setAccentMode(store.get().prefs.accentMode);
              close(); render(); toast("Visita reiniciada");
            });
          },
          onClose: render,
        });
      },
    };

    const offs = [
      on(root, "click", "[data-panel]", (e, t) => panels[t.dataset.panel]()),
      on(root, "click", "[data-mode]", (e, t) => { setAccentMode(t.dataset.mode); haptic(5); render(); }),
      on(root, "click", "[data-color]", (e, t) => { setAccentMode("manual", t.dataset.color); haptic(5); render(); }),
      on(root, "click", "[data-export]", () => {
        download(`synapse-mis-datos-${new Date().toISOString().slice(0, 10)}.json`, "data:application/json;charset=utf-8," + encodeURIComponent(store.export()));
        toast("Datos exportados", { ico: icon.download });
      }),
      on(root, "click", "[data-wipe]", async () => {
        if (!(await confirmModal({ title: "¿Borrar tus datos?", text: "Se eliminará todo lo de SYNAPSE en este dispositivo: visita, obras, pedidos y ajustes. No se puede deshacer.", confirm: "Borrar todo", danger: true }))) return;
        store.wipeAll(); setAccentMode("adaptive"); navigate("/bienvenida", { replace: true });
      }),
      on(root, "click", "[data-edit]", () => openSheet(`<h2 class="h3">¿Cómo te llamamos?</h2><p class="small" style="margin-top:4px">Opcional.</p>
        <input class="input" id="pf-name" style="margin-top:14px" maxlength="24" value="${esc(store.get().visitor.name)}" placeholder="Tu nombre" />
        <button class="btn btn--primary btn--block" style="margin-top:12px" data-save-name>Guardar</button>`, {
        label: "Nombre",
        onMount(sheet, close) {
          const inp = sheet.querySelector("#pf-name");
          const save = () => { store.update((s) => { s.visitor.name = inp.value.trim(); }); close(); render(); };
          on(sheet, "click", "[data-save-name]", save);
          inp.addEventListener("keydown", (e) => { if (e.key === "Enter") save(); });
        },
      })),
    ];
    render();
    if (query.panel && panels[query.panel]) setTimeout(() => panels[query.panel](), 300);
    offs.push(on(root, "click", "[data-id-reset]", () => identity && identity.reset()));
    return () => { alive = false; offs.forEach((f) => f()); identity && identity.dispose(); delete window.__synapseArt; };
  },
};
