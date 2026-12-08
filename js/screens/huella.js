// TÚ · Atracción 01 — TU HUELLA
// El visitante construye su representación visual. La IA solo da forma a lo que él elige.
import { store } from "../core/store.js";
import { esc, on, haptic, download } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast, steps } from "../core/ui.js";
import { completeExperience } from "../core/progress.js";
import { recordColor } from "../core/accent.js";
import { afterCompletion } from "../components/unlock.js";
import { back } from "../core/router.js";
import { HUELLA_COLORS, HUELLA_SHAPES, SAMPLE_HUELLA, shapeSVG } from "../engine/art.js";
import { mountHuellaArt } from "../art/index.js";
import { huellaParams, FAMILY_LABEL } from "../art/huella-params.js";
import { exportArtwork } from "../art/export.js";

const INTERESTS = [
  ["arte", "Arte"], ["ciencia", "Ciencia"], ["musica", "Música"], ["naturaleza", "Naturaleza"],
  ["tecnologia", "Tecnología"], ["deporte", "Deporte"], ["viajes", "Viajes"], ["lectura", "Lectura"],
  ["cine", "Cine"], ["cocina", "Cocina"], ["juegos", "Juegos"], ["personas", "Personas"],
];
const SLIDERS = [
  ["energy", "Calma", "Energía"],
  ["order", "Libertad", "Orden"],
  ["social", "Solitud", "Compañía"],
  ["pace", "Pausa", "Ritmo"],
];
const STEPS = 5;
const blank = () => ({ colors: [], shapes: [], interests: [], prefs: { energy: 0.5, order: 0.5, social: 0.5, pace: 0.5 }, word: "" });

export default {
  mount(root) {
    const saved = store.get().huella;
    let h = saved ? structuredClone(saved) : blank();
    let step = saved ? 6 : 0; // 0 intro · 1..5 pasos · 6 resultado

    // Una sola obra viva para toda la experiencia: el lienzo WebGL se conserva entre pasos.
    const host = document.createElement("div");
    host.className = "art-host";
    let art = null, alive = true;
    const artData = () => (step === 0 ? SAMPLE_HUELLA : h);
    mountHuellaArt(host, artData()).then((a) => { if (!alive) { a.dispose(); return; } art = a; window.__synapseArt = a; a.update(artData(), { force: true }); });
    const place = () => { const slot = root.querySelector("[data-art-slot]"); if (slot) slot.replaceWith(host); };
    const controls = () => `<div class="art-controls">
      <button class="icon-btn" data-art-pause aria-label="Pausar o reanudar el movimiento">${icon.pause}</button>
      <button class="icon-btn" data-art-reset aria-label="Restablecer la vista">${icon.refresh}</button></div>`;

    const stepView = {
      1: () => ({ t: "Elige tus colores", d: "Hasta tres. El primero será el principal.", body: `
        <div class="swatches" role="group" aria-label="Colores">
          ${HUELLA_COLORS.map((c) => { const i = h.colors.indexOf(c); return `<button class="swatch" data-color="${c}" style="--c:${c}" aria-pressed="${i >= 0}" aria-label="Color ${c}">${i >= 0 ? `<span>${i + 1}</span>` : ""}</button>`; }).join("")}
        </div>`, ok: h.colors.length > 0 }),
      2: () => ({ t: "Elige tus formas", d: "Hasta tres formas que te representen.", body: `
        <div class="shape-grid" role="group" aria-label="Formas">
          ${HUELLA_SHAPES.map((s) => `<button class="shape-tile" data-shape="${s.id}" aria-pressed="${h.shapes.includes(s.id)}">
            <svg viewBox="-20 -20 40 40" aria-hidden="true">${shapeSVG(s.id, 0, 0, 11, 0, "currentColor")}</svg><span>${s.label}</span></button>`).join("")}
        </div>`, ok: h.shapes.length > 0 }),
      3: () => ({ t: "¿Qué te mueve?", d: "Elige hasta cuatro intereses.", body: `
        <div class="chips" role="group" aria-label="Intereses">
          ${INTERESTS.map(([id, l]) => `<button class="chip" data-interest="${id}" aria-pressed="${h.interests.includes(id)}">${l}</button>`).join("")}
        </div>`, ok: h.interests.length > 0 }),
      4: () => ({ t: "Tus preferencias", d: "Mueve cada control hacia donde te sientas más cerca.", body: `
        <div class="sliders">
          ${SLIDERS.map(([k, a, b]) => `<label class="slider"><span class="slider__ends"><span>${a}</span><span>${b}</span></span>
            <input class="range" type="range" min="0" max="100" value="${Math.round(h.prefs[k] * 100)}" data-pref="${k}" style="--p:${Math.round(h.prefs[k] * 100)}%" aria-label="${a} o ${b}" /></label>`).join("")}
        </div>`, ok: true }),
      5: () => ({ t: "Una palabra para ti", d: "Opcional. Aparecerá junto a tu huella.", body: `
        <input class="input" id="hw" maxlength="18" placeholder="Por ejemplo: curiosa, libre, inquieto…" value="${esc(h.word)}" />`, ok: true, next: "Crear mi huella" }),
    };

    let render = function () {
      const s = store.get();
      if (step === 0) {
        root.innerHTML = `${topbar({ title: "Tu Huella" })}
          <section class="exp-intro" style="--c:var(--z-tu)">
            <div class="art-frame art-frame--intro"><div data-art-slot></div></div>
            <div class="reveal">
              <span class="tag" style="--c:var(--z-tu)">TÚ</span>
              <h1 class="display">Tu Huella</h1>
              <p class="exp-intro__q">¿Quién eres según tú?</p>
              <p class="body">Colores, formas e intereses: tú decides cómo expresarte.</p>
              <button class="btn btn--primary btn--block" data-next>Comenzar</button>
            </div>
          </section>`;
        return;
      }
      if (step === 6) {
        root.innerHTML = `${topbar({ title: "Tu Huella" })}
          <section class="huella-result">
            <div class="art-frame art-frame--final"><div data-art-slot></div>${controls()}</div>
            <p class="art-caption"><span class="data">N.º ${huellaParams(h).id}</span> · Familia ${FAMILY_LABEL[huellaParams(h).family].toLowerCase()}</p>
            ${h.word ? `<p class="huella-word">${esc(h.word)}</p>` : ""}
            <div class="reveal" style="text-align:center;width:100%">
              <p class="label">Así decides expresarte</p>
              <div class="chips huella-tags">${h.interests.map((i) => `<span class="chip chip--static">${INTERESTS.find((x) => x[0] === i)?.[1] || i}</span>`).join("")}</div>
              <div class="stack" style="--gap:10px;margin-top:8px;text-align:left">
                ${saved && JSON.stringify(saved) === JSON.stringify(h)
                  ? `<div style="text-align:center"><span class="done">${icon.check}Guardada${s.nodo.linked ? " en tu Nodo" : ""}</span></div>`
                  : `<button class="btn btn--primary btn--block" data-save>Guardar Tu Huella</button>`}
                <button class="btn btn--secondary btn--block" data-png>${icon.download} Descargar imagen</button>
                <div class="row" style="--gap:10px">
                  <button class="btn btn--quiet grow" data-edit>Editar</button>
                  <button class="btn btn--quiet grow" data-restart>Empezar de nuevo</button>
                </div>
              </div>
            </div>
          </section>`;
        return;
      }
      const v = stepView[step]();
      root.innerHTML = `${topbar({ title: "Tu Huella" })}
        <section class="huella-build">
          <div class="art-frame art-frame--build"><div data-art-slot></div></div>
          <div class="exp-card surface">
            <div class="exp-card__bar">
              <button class="icon-btn icon-btn--plain" data-prev aria-label="Paso anterior">${icon.back}</button>
              ${steps(step, STEPS)}
              <span class="data tiny">${step}/${STEPS}</span>
            </div>
            <h1 class="exp-card__title">${v.t}</h1>
            <p class="small">${v.d}</p>
            <div class="exp-card__body">${v.body}</div>
            <button class="btn btn--primary btn--block" data-next ${v.ok ? "" : "disabled"}>${v.next || "Continuar"}</button>
          </div>
        </section>`;
      const w = root.querySelector("#hw");
      if (w) w.addEventListener("input", () => { h.word = w.value.trim(); refresh(); });
    }
    const baseRender = render;
    render = function () {
      baseRender(); place();
      if (art) art.update(artData(), { force: step === 6 || step === 0 });
    };

    // Actualización en vivo: la escultura interpola sus parámetros sin reconstruirse
    function refresh() {
      if (art) art.update(h);
      const btn = root.querySelector("[data-next]");
      if (btn && stepView[step]) btn.disabled = !stepView[step]().ok;
    }
    const toggle = (arr, v, max) => {
      const i = arr.indexOf(v);
      if (i >= 0) arr.splice(i, 1);
      else { if (arr.length >= max) arr.shift(); arr.push(v); }
      haptic(5);
    };

    const offs = [
      on(root, "click", "[data-back]", () => back("/atraccion/tu-huella")),
      on(root, "click", "[data-next]", () => {
        step++; render(); window.scrollTo({ top: 0, behavior: "smooth" });
        if (step === 6) { const res = completeExperience("tu-huella", "app"); if (res.first) setTimeout(() => afterCompletion(res, "Tu Huella"), 500); }
      }),
      on(root, "click", "[data-prev]", () => { step = step === 1 ? (saved ? 6 : 0) : step - 1; render(); }),
      on(root, "click", "[data-color]", (e, t) => {
        toggle(h.colors, t.dataset.color, 3);
        root.querySelectorAll("[data-color]").forEach((b) => {
          const i = h.colors.indexOf(b.dataset.color);
          b.setAttribute("aria-pressed", String(i >= 0)); b.innerHTML = i >= 0 ? `<span>${i + 1}</span>` : "";
        });
        refresh();
      }),
      on(root, "click", "[data-shape]", (e, t) => {
        toggle(h.shapes, t.dataset.shape, 3);
        root.querySelectorAll("[data-shape]").forEach((b) => b.setAttribute("aria-pressed", String(h.shapes.includes(b.dataset.shape))));
        refresh();
      }),
      on(root, "click", "[data-interest]", (e, t) => {
        toggle(h.interests, t.dataset.interest, 4);
        root.querySelectorAll("[data-interest]").forEach((b) => b.setAttribute("aria-pressed", String(h.interests.includes(b.dataset.interest))));
        refresh();
      }),
      on(root, "input", "[data-pref]", (e, t) => {
        h.prefs[t.dataset.pref] = +t.value / 100; t.style.setProperty("--p", t.value + "%"); refresh();
      }),
      on(root, "click", "[data-save]", () => {
        h.createdAt = Date.now();
        store.update((s) => { s.huella = structuredClone(h); });
        if (h.colors[0]) recordColor(h.colors[0], "huella");
        haptic([10, 40, 16]);
        toast("Tu Huella se guardó", { color: "var(--z-tu)" });
        // recargar la vista con el estado guardado
        import("../core/router.js").then((r) => r.navigate("/huella"));
      }),
      on(root, "click", "[data-png]", async () => {
        try {
          if (!art) return;
          const p = huellaParams(h);
          const url = await exportArtwork(art, { title: "Tu Huella", subtitle: h.word || "Así decido expresarme", id: p.id, palette: p.palette });
          download(`tu-huella-${p.id}.png`, url);
        } catch (err) { console.error(err); toast("No se pudo generar la imagen", { color: "var(--z-humana)", ico: icon.info }); }
      }),
      on(root, "click", "[data-edit]", () => { step = 1; render(); }),
      on(root, "click", "[data-art-pause]", (e, t) => { if (!art) return; const p = art.togglePause(); t.innerHTML = p ? icon.play : icon.pause; t.setAttribute("aria-pressed", String(p)); }),
      on(root, "click", "[data-art-reset]", () => art && art.reset()),
      on(root, "click", "[data-restart]", () => { h = blank(); step = 1; render(); }),
    ];
    render();
    return () => { alive = false; offs.forEach((f) => f()); if (art) art.dispose(); delete window.__synapseArt; };
  },
};
