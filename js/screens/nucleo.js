// EL NÚCLEO · esfera, progreso, expectativa, desbloqueo y generación de Tu Reflejo.
// La generación se valida en la interfaz Y dentro de generate() mediante eligibility().
import { store, sharedData } from "../core/store.js";
import { esc, on, sleep, haptic, download } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { openSheet, toast, unlockMeter } from "../core/ui.js";
import { eligibility } from "../core/progress.js";
import { ZONES, NUCLEO, SLOGANS } from "../data/park.js";
import { mountSphere } from "../engine/sphere.js";
import { interpret } from "../engine/nucleo-interpret.js";
import { mountReflejoArt } from "../art/index.js";
import { exportArtwork } from "../art/export.js";
import { idFromSeed } from "../art/huella-params.js";
import { createSound } from "../engine/nucleo-sound.js";
import { huellaSVG } from "../engine/art.js";
import { bestNext } from "../engine/eco-engine.js";
import { ATTRACTIONS } from "../data/park.js";

export default {
  mount(root) {
    let sphere = null, art = null, sound = null, overlay = null, alive = true;

    function render() {
      const e = eligibility();
      const sh = sharedData();
      const next = !e.eligible ? bestNext() : null;
      root.innerHTML = `
        <section class="core ${e.eligible ? "is-open" : "is-locked"}">
          <canvas class="core__sphere" aria-hidden="true"></canvas>
          <div class="core__text reveal">
            <h1 class="display">El Núcleo</h1>
            ${e.eligible ? `<p class="core__line">Ya puedes descubrirte.</p>` : `<p class="core__line">Todavía estás por descubrirte.</p>`}
            ${e.eligible ? "" : `${unlockMeter(e)}<p class="small">Cada experiencia te acerca a El Núcleo.</p>`}
          </div>
          <div class="core__actions">
            ${e.eligible
              ? `<button class="btn btn--primary btn--block" data-generate>Generar Tu Reflejo</button>
                 <button class="core__consent" data-consent>
                   <span class="list__icon">${icon.shield}</span>
                   <span class="grow"><b>${sh.authorized ? `Usará datos de ${sh.zones.map((z) => ZONES[z].name).join(", ")}` : "Sin datos autorizados"}</b><span class="small">${sh.authorized ? "Puedes cambiarlo" : "Verás un reflejo abstracto"}</span></span>
                   ${icon.chev.replace("<svg", '<svg class="chev"')}
                 </button>`
              : `<a class="btn btn--primary btn--block" href="${next ? (ATTRACTIONS[next.id].route ? "#" + ATTRACTIONS[next.id].route : "#/atraccion/" + next.id) : "#/mapa"}">${next ? `Siguiente: ${esc(ATTRACTIONS[next.id].name)}` : "Explorar el parque"}</a>
                 <button class="btn btn--secondary btn--block is-disabled" aria-disabled="true" tabindex="-1">${icon.lock} Tu Reflejo</button>`}
            <button class="btn btn--quiet btn--block" data-about>Sobre el edificio</button>
          </div>
        </section>`;
      sphere && sphere.stop();
      sphere = mountSphere(root.querySelector(".core__sphere"), { scale: 0.36, speed: e.eligible ? 0.22 : 0.08, locked: !e.eligible });
    }

    /* ----------------------------------------------- Tu Reflejo (pantalla completa) */
    // Secuencia: 01 Convergencia · 02 Transformación · 03 Revelación · 04 Contemplación (omitible).
    async function generate() {
      if (!eligibility().eligible) { toast("El Núcleo aún está bloqueado", { color: "var(--ink)", ico: icon.lock }); return false; }
      if (overlay) return false;
      const data = sharedData();               // solo datos autorizados
      const interp = interpret(data);
      // Se guarda la interpretación (solo datos autorizados) para poder volver a abrir la obra en CACHÉ.
      store.update((s) => { s.nucleo.generations += 1; s.nucleo.lastAt = Date.now(); s.nucleo.last = { interp: JSON.parse(JSON.stringify(interp)), at: Date.now(), thumb: null }; });
      haptic([12, 60, 12]);

      sphere && sphere.zoomTo(3.2, 1100);
      root.querySelector(".core")?.classList.add("is-entering");
      await sleep(800);
      if (!alive) return false;
      sphere && sphere.stop(); sphere = null;  // nunca dos motores a la vez

      overlay = document.createElement("div");
      overlay.className = "nx";
      overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "Tu Reflejo");
      overlay.innerHTML = `
        <div class="nx__art"></div>
        <div class="nx__top">
          <button class="icon-btn" data-nx-close aria-label="Salir">${icon.close}</button>
          <div class="nx__phases" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <button class="icon-btn" data-nx-sound aria-pressed="false" aria-label="Activar sonido">${icon.soundOff}</button>
        </div>
        <p class="nx__caption" aria-live="polite"><span class="data nx__num"></span><span class="nx__phase"></span></p>
        <button class="btn btn--secondary btn--sm nx__skip" data-nx-skip>Omitir</button>
        <div class="nx__panel" hidden>
          <div class="nx__scroll">
            <h2 class="nx__title">${esc(interp.title)}</h2>
            <div class="nx__lines">${interp.lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
            <p class="tiny" style="margin-top:12px">${esc(interp.basis)} ${esc(NUCLEO.disclaimer)}</p>
          </div>
          <div class="nx__actions">
            <button class="btn btn--primary btn--sm" data-nx-save>${icon.download} Guardar</button>
            <button class="btn btn--secondary btn--sm" data-nx-compare>Comparar</button>
            <button class="btn btn--quiet btn--sm" data-nx-pause aria-label="Pausar el movimiento">${icon.pause}</button>
            <button class="btn btn--quiet btn--sm" data-nx-again>${icon.refresh} Otra vez</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      document.documentElement.classList.add("is-locked");
      requestAnimationFrame(() => overlay.classList.add("is-open"));
      sound = createSound(interp);
      const o = overlay;
      const LABELS = ["Convergencia", "Transformación", "Revelación", "Contemplación"];
      const onPhase = (ph) => {
        if (!o.isConnected) return;
        o.querySelectorAll(".nx__phases span").forEach((d, i) => d.classList.toggle("is-on", i <= ph));
        const cap = o.querySelector(".nx__caption");
        o.querySelector(".nx__num").textContent = `0${ph + 1}`;
        o.querySelector(".nx__phase").textContent = LABELS[ph];
        cap.classList.remove("is-in"); void cap.offsetWidth; cap.classList.add("is-in");
        sound && sound.setPhase && sound.setPhase(ph);
        if (ph === 3) {
          setTimeout(() => saveThumb(interp), 900);
          o.classList.add("is-contemplating");
          o.querySelector(".nx__skip")?.remove();
          const panel = o.querySelector(".nx__panel"); panel.hidden = false; requestAnimationFrame(() => panel.classList.add("is-in"));
        }
      };
      art = await mountReflejoArt(o.querySelector(".nx__art"), interp, { onPhase });
      if (!alive || overlay !== o) { art.dispose(); return true; }
      window.__synapseArt = art;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) art.skip();

      on(o, "click", "[data-nx-close]", closeOverlay);
      on(o, "click", "[data-nx-skip]", () => art.skip());
      on(o, "click", "[data-nx-pause]", (ev, t) => { const p = art.togglePause(); t.innerHTML = p ? icon.play : icon.pause; });
      on(o, "click", "[data-nx-sound]", (ev, t) => {
        if (sound.on) { sound.stop(); t.innerHTML = icon.soundOff; t.setAttribute("aria-pressed", "false"); }
        else if (sound.start()) { sound.setPhase && sound.setPhase(art.phase ?? 3); t.innerHTML = icon.soundOn; t.setAttribute("aria-pressed", "true"); }
      });
      on(o, "click", "[data-nx-save]", async () => {
        const url = await exportArtwork(art, { title: "Tu Reflejo", subtitle: interp.title, id: idFromSeed(String(interp.params.seed)), palette: interp.params.palette });
        download("tu-reflejo-synapse.png", url); toast("Imagen guardada", { ico: icon.download });
      });
      on(o, "click", "[data-nx-again]", () => { closeOverlay(); setTimeout(generate, 500); });
      on(o, "click", "[data-nx-compare]", () => compare(interp));
      return true;
    }

    /** Miniatura estática de la obra real (JPEG 320 px sobre blanco) para «Tus recuerdos digitales». */
    async function saveThumb(interp) {
      try {
        if (!art || !art.renderSquare) return;
        const src = await Promise.resolve(art.renderSquare(320));
        const c = document.createElement("canvas"); c.width = c.height = 320;
        const x = c.getContext("2d"); x.fillStyle = "#fbfbfd"; x.fillRect(0, 0, 320, 320); x.drawImage(src, 0, 0, 320, 320);
        const thumb = c.toDataURL("image/jpeg", 0.82);
        store.update((s) => { if (s.nucleo.last && s.nucleo.last.interp.params.seed === interp.params.seed) s.nucleo.last.thumb = thumb; });
      } catch (e) { console.warn("Sin miniatura de Tu Reflejo", e); }
    }

    function compare(interp) {
      const s = store.get();
      openSheet(`
        <h2 class="h2">Dos miradas</h2>
        <div class="compare">
          <figure class="compare__cell">
            <div class="compare__art">${s.huella ? huellaSVG(s.huella, { uid: "cmp" }) : `<div class="compare__empty"><a class="btn btn--secondary btn--sm" href="#/huella" data-close>Crear Tu Huella</a></div>`}</div>
            <figcaption><span class="tag" style="--c:var(--z-tu)">TÚ</span><p class="small">Cómo te defines</p></figcaption>
          </figure>
          <figure class="compare__cell">
            <div class="compare__art"><img src="${art.renderSquare(720).toDataURL("image/png")}" alt="Tu Reflejo" /></div>
            <figcaption><span class="tag">El Núcleo</span><p class="small">${esc(interp.title)}</p></figcaption>
          </figure>
        </div>
        <p class="small" style="margin-top:16px">${esc(SLOGANS.principle)}</p>`, { label: "Comparar" });
    }

    function closeOverlay() {
      if (!overlay) return;
      const o = overlay; overlay = null;
      sound && sound.stop();
      o.classList.remove("is-open");
      document.documentElement.classList.remove("is-locked");
      setTimeout(() => { art && art.dispose(); art = null; delete window.__synapseArt; o.remove(); }, 450);
      if (alive) render();
    }

    function about() {
      openSheet(`
        <div class="about-img">${`<img src="assets/img/map/isometrico.webp" alt="El Núcleo en el centro del parque" />`}</div>
        <h2 class="h2" style="margin-top:16px">El edificio</h2>
        <p class="body" style="margin-top:6px">El corazón arquitectónico de SYNAPSE.</p>
        <div class="list" style="margin-top:16px">${NUCLEO.architecture.map(([k, v]) => `<div class="list__item"><span class="grow">${esc(k)}</span><span class="small">${esc(v)}</span></div>`).join("")}</div>
        <p class="small" style="margin-top:14px">${esc(NUCLEO.text)}</p>`, { label: "Sobre el edificio" });
    }

    function consent() { location.hash = "#/perfil?panel=privacidad"; }

    const onKey = (e) => { if (e.key === "Escape" && overlay && !document.querySelector(".sheet.is-open")) closeOverlay(); };
    document.addEventListener("keydown", onKey);
    const offs = [
      on(root, "click", "[data-generate]", generate),
      on(root, "click", "[data-about]", about),
      on(root, "click", "[data-consent]", consent),
    ];
    render();
    // Exponer la función protegida para pruebas automatizadas
    window.__synapseGenerate = generate;
    return () => {
      alive = false; offs.forEach((f) => f()); document.removeEventListener("keydown", onKey);
      sphere && sphere.stop(); closeOverlay(); delete window.__synapseGenerate;
    };
  },
};

