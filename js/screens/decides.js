// TÚ · Atracción 02 — TÚ DECIDES
// Experiencia ramificada: cada elección transforma el escenario y construye un recorrido propio.
import { store } from "../core/store.js";
import { esc, on, haptic, sleep } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast } from "../core/ui.js";
import { completeExperience } from "../core/progress.js";
import { recordColor } from "../core/accent.js";
import { afterCompletion } from "../components/unlock.js";
import { ZONES } from "../data/park.js";
import { back } from "../core/router.js";
import { START, SCENES, ENDINGS, TRAIT_LABEL, TOTAL_PATHS } from "../data/decides-story.js";
import { decidesSVG } from "../engine/art.js";

/** Escenario abstracto por motivo (SVG animado con CSS). */
function sceneArt(motif) {
  const dots = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const M = {
    portal: `<path class="sa-beam" d="M150 300 C150 200 80 160 70 40"/><path class="sa-beam sa-beam--b" d="M150 300 C150 200 220 160 230 40"/>
      <circle class="sa-glow" cx="150" cy="270" r="14"/>`,
    voces: dots(26, (i) => { const a = (i / 26) * 6.283, r = 50 + (i % 3) * 26; return `<circle class="sa-orbit" style="--d:${(i % 5) * -1.3}s;--r:${r}px" cx="${150 + Math.cos(a) * r}" cy="${150 + Math.sin(a) * r * 0.7}" r="${2.5 + (i % 3)}"/>`; }) +
      `<circle class="sa-glow" cx="150" cy="150" r="10"/>`,
    jardin: dots(35, (i) => `<circle class="sa-still" style="--d:${(i % 7) * 0.4}s" cx="${45 + (i % 7) * 35}" cy="${70 + Math.floor(i / 7) * 38}" r="3"/>`) +
      `<rect class="sa-door" x="132" y="40" width="36" height="56" rx="4"/>`,
    grupo: dots(9, (i) => { const a = (i / 9) * 6.283; return `<circle class="sa-pulse" style="--d:${i * 0.2}s" cx="${150 + Math.cos(a) * 34}" cy="${160 + Math.sin(a) * 34}" r="7"/>`; }) +
      `<path class="sa-beam" d="M120 120 L60 30"/><path class="sa-beam sa-beam--b" d="M180 120 L240 30"/>`,
    torre: `<rect class="sa-tower" x="140" y="40" width="20" height="230" rx="4"/><circle class="sa-glow" cx="150" cy="44" r="16"/>` +
      dots(12, (i) => `<circle class="sa-still" style="--d:${i * 0.3}s" cx="${30 + i * 22}" cy="${250 - (i % 3) * 6}" r="2.5"/>`),
    espejos: dots(5, (i) => `<rect class="sa-mirror" style="--d:${i * 0.35}s" x="${28 + i * 52}" y="${70 + Math.abs(2 - i) * 14}" width="40" height="${150 - Math.abs(2 - i) * 28}" rx="6"/>`) +
      `<circle class="sa-glow" cx="150" cy="150" r="9"/>`,
    bosque: dots(11, (i) => `<line class="sa-tree" style="--d:${i * 0.25}s" x1="${25 + i * 25}" y1="${60 + (i % 3) * 18}" x2="${25 + i * 25}" y2="270"/>`) +
      dots(6, (i) => `<circle class="sa-step" style="--d:${i * 0.35}s" cx="${150 + (i % 2 ? 10 : -10)}" cy="${255 - i * 34}" r="4"/>`),
    final: dots(24, (i) => { const a = (i / 24) * 6.283; return `<line class="sa-ray" style="--d:${(i % 6) * 0.15}s" x1="150" y1="150" x2="${150 + Math.cos(a) * 130}" y2="${150 + Math.sin(a) * 130}"/>`; }) +
      `<circle class="sa-glow" cx="150" cy="150" r="22"/>`,
  };
  return `<svg class="scene-art" viewBox="0 0 300 300" aria-hidden="true">${M[motif] || M.final}</svg>`;
}

export default {
  mount(root) {
    let alive = true;
    let nodes = [], choices = [], traits = {};
    let phase = "intro"; // intro | scene | ending
    let saved = false;

    const reset = () => { nodes = [START]; choices = []; traits = {}; saved = false; };
    const known = () => store.get().decides.endings;

    function render() {
      const s = store.get();
      if (phase === "intro") {
        const runs = s.decides.runs.length;
        root.innerHTML = `${topbar({ title: "Tú Decides" })}
          <section class="exp-intro" style="--c:var(--z-tu)">
            <div class="exp-intro__art">${decidesSVG({ uid: "di", known: known(), highlight: s.decides.runs.at(-1)?.nodes || [] })}</div>
            <div class="reveal">
              <span class="tag" style="--c:var(--z-tu)">TÚ</span>
              <h1 class="display">Tú Decides</h1>
              <p class="exp-intro__q">¿Qué camino eliges?</p>
              <p class="body">Tres decisiones. ${TOTAL_PATHS} caminos. Ninguno correcto.</p>
              ${runs ? `<p class="small">Finales descubiertos: <span class="data">${known().length}/${Object.keys(ENDINGS).length}</span></p>` : ""}
              <button class="btn btn--primary btn--block" data-start>${runs ? "Elegir otro camino" : "Comenzar"}</button>
            </div>
          </section>`;
        return;
      }
      if (phase === "scene") {
        const id = nodes[nodes.length - 1], sc = SCENES[id];
        const depth = nodes.length; // 1..3
        root.innerHTML = `${topbar({ title: "Tú Decides" })}
          <section class="decide">
            <div class="decide__stage" data-motif="${sc.motif}">${sceneArt(sc.motif)}
              <div class="decide__trail" aria-label="Decisión ${depth} de 3">${[1, 2, 3].map((i) => `<span class="${i < depth ? "is-done" : i === depth ? "is-now" : ""}"></span>`).join("")}</div>
            </div>
            <div class="decide__text reveal">
              <p class="label">Decisión ${depth} de 3</p>
              <h1 class="h1">${esc(sc.title)}</h1>
              <p class="body">${esc(sc.text)}</p>
              <div class="options">
                ${sc.choices.map((c, i) => `<button class="option" data-choice="${i}"><span>${esc(c.label)}</span>${icon.chev.replace("<svg", '<svg class="chev"')}</button>`).join("")}
              </div>
            </div>
          </section>`;
        return;
      }
      // Final
      const endId = nodes[nodes.length - 1], end = ENDINGS[endId];
      const topTraits = Object.entries(traits).sort((a, b) => b[1] - a[1]).map(([t]) => TRAIT_LABEL[t]);
      const firstTime = !known().includes(endId);
      root.innerHTML = `${topbar({ title: "Tú Decides" })}
        <section class="decide decide--end">
          <div class="decide__stage" data-motif="final">${sceneArt("final")}</div>
          <div class="reveal">
            <p class="label">Tu final${firstTime && !saved ? " · Nuevo" : ""}</p>
            <h1 class="h1">${esc(end.title)}</h1>
            <p class="body">${esc(end.text)}</p>
            <div class="surface pad decide__path">
              <p class="label">Tu recorrido</p>
              <ol class="decide__steps">${choices.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
              <div class="decide__graph">${decidesSVG({ uid: "dg", highlight: nodes, known: known(), current: endId, bg: false })}</div>
              <p class="small">Tus decisiones hablaron de ${esc(topTraits.slice(0, 3).join(", ").replace(/, ([^,]*)$/, " y $1"))}.</p>
            </div>
            <div class="stack" style="--gap:10px">
              ${saved ? `<div style="text-align:center"><span class="done">${icon.check}Recorrido guardado</span></div>` : `<button class="btn btn--primary btn--block" data-save>${icon.nodo} Guardar mi recorrido</button>`}
              <button class="btn btn--secondary btn--block" data-start>${icon.refresh} Elegir otro camino</button>
              <a class="btn btn--text btn--block" href="#/zona/tu">Volver a la zona TÚ</a>
            </div>
          </div>
        </section>`;
    }

    async function choose(i) {
      const id = nodes[nodes.length - 1];
      const c = SCENES[id].choices[i];
      haptic(8);
      choices.push(c.label);
      traits[c.trait] = (traits[c.trait] || 0) + 1;
      nodes.push(c.to);
      const stage = root.querySelector(".decide__stage");
      const btn = root.querySelector(`[data-choice="${i}"]`);
      if (btn) btn.setAttribute("aria-pressed", "true");
      root.querySelectorAll("[data-choice]").forEach((b) => (b.disabled = true));
      if (stage) stage.classList.add("is-shifting");
      await sleep(520);
      if (!alive) return;
      phase = ENDINGS[c.to] ? "ending" : "scene";
      render();
      if (phase === "ending") { const res = completeExperience("tu-decides", "app"); if (res.first) setTimeout(() => afterCompletion(res, "Tú Decides"), 700); }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function save() {
      const endId = nodes[nodes.length - 1];
      store.update((s) => {
        s.decides.runs.push({ nodes: [...nodes], choices: [...choices], traits: { ...traits }, ending: endId, endingTitle: ENDINGS[endId].title, ts: Date.now() });
        s.decides.runs = s.decides.runs.slice(-12);
        if (!s.decides.endings.includes(endId)) s.decides.endings.push(endId);
      });
      recordColor(ZONES.tu.color, "decides");
      saved = true; haptic([10, 40, 16]);
      toast("Recorrido guardado", { color: "var(--z-tu)" });
      render();
    }

    const offs = [
      on(root, "click", "[data-back]", () => back("/atraccion/tu-decides")),
      on(root, "click", "[data-start]", () => { reset(); phase = "scene"; render(); window.scrollTo({ top: 0 }); }),
      on(root, "click", "[data-choice]", (e, t) => choose(+t.dataset.choice)),
      on(root, "click", "[data-save]", save),
    ];
    reset();
    render();
    return () => { alive = false; offs.forEach((f) => f()); };
  },
};
