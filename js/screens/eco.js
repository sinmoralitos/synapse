// ECO como personaje: avatar protagonista con estados, tarjetas de contexto y conversación breve.
import { store } from "../core/store.js";
import { esc, on, sleep, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { ecoAvatar, startTicker } from "../core/ui.js";
import { respond, contextChips, contextCards } from "../engine/eco-engine.js";
import { ZONES } from "../data/park.js";
import { IMAGES } from "../data/commerce.js";
import { openViewer } from "../components/viewer.js";

const MAX = 30;

export default {
  mount(root) {
    let alive = true, stopTick = null;
    const first = store.get().visitor.name.split(" ")[0];

    root.innerHTML = `
      <section class="eco">
        <div class="eco-hero">
          <button class="eco-hero__avatar" id="eco-av" data-eco-poster aria-label="Conoce a ECO">${ecoAvatar(112, "idle")}</button>
          <p class="eco-hero__say" id="eco-say" aria-live="polite">Hola${first ? `, ${esc(first)}` : ""}. Soy ECO.</p>
          <button class="eco-hero__meet tiny" data-eco-poster>Conoce a ECO</button>
          <div class="msg__actions eco-hero__actions" id="eco-say-actions"></div>
          <div class="eco-cards" id="eco-cards"></div>
        </div>
        <div class="eco-log" id="eco-log" role="log" aria-label="Conversación con ECO"></div>
        <div class="chips eco-chips" id="eco-chips"></div>
        <form class="eco-input" id="eco-form" autocomplete="off">
          <label for="eco-text" class="sr-only">Escribe a ECO</label>
          <input id="eco-text" class="eco-input__field" placeholder="Pregúntale a ECO" maxlength="200" enterkeyhint="send" />
          <button class="eco-input__send" type="submit" aria-label="Enviar">${icon.send}</button>
        </form>
      </section>`;

    const $ = (sel) => root.querySelector(sel);
    const setMood = (m) => { const a = $("#eco-av .eco-avatar"); if (a) a.dataset.mood = m; };

    function paintCards() {
      $("#eco-cards").innerHTML = contextCards().map((c) => `
        <a class="eco-card surface" href="${c.href}" style="--c:${c.zone ? ZONES[c.zone].color : "var(--accent)"}">
          <span class="turn-row__dot"></span>
          <span class="grow"><span class="label">${c.kind === "turn" ? "Tu turno" : c.kind === "nucleo" ? "El Núcleo" : "Sugerencia"}</span><b>${esc(c.title)}</b>
          ${c.kind === "turn" ? `<span class="small">Faltan <span class="data" data-until="${c.until}"></span></span>` : `<span class="small">${esc(c.text)}</span>`}</span>
          ${icon.chev.replace("<svg", '<svg class="chev"')}
        </a>`).join("");
      stopTick && stopTick(); stopTick = startTicker(root);
    }
    function paintChips(list) {
      $("#eco-chips").innerHTML = (list || contextChips()).slice(0, 3).map((c) => `<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join("");
    }
    function paintLog() {
      let h = store.get().eco.history;
      // La última frase de ECO se muestra grande, como su voz; el registro guarda lo anterior.
      const last = h[h.length - 1];
      if (last && last.from === "eco") {
        $("#eco-say").textContent = last.text;
        $("#eco-say-actions").innerHTML = (last.actions || []).map((a) => `<a class="btn btn--secondary btn--sm" href="${esc(a.href)}">${esc(a.label)}</a>`).join("");
        h = h.slice(0, -1);
      } else $("#eco-say-actions").innerHTML = "";
      $("#eco-log").innerHTML = h.slice(-8).map((m) => `
        <div class="msg msg--${m.from}">
          <div class="msg__bubble">${esc(m.text)}</div>
          ${m.actions?.length ? `<div class="msg__actions">${m.actions.map((a) => `<a class="btn btn--secondary btn--sm" href="${esc(a.href)}">${esc(a.label)}</a>`).join("")}</div>` : ""}
        </div>`).join("");
    }

    async function send(text) {
      text = text.trim(); if (!text) return;
      haptic(5);
      store.update((s) => { s.eco.history.push({ from: "user", text }); s.eco.history = s.eco.history.slice(-MAX); });
      paintLog(); setMood("thinking");
      $("#eco-say").textContent = "…";
      requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
      const reply = respond(text);
      await sleep(500 + Math.min(700, reply.text.length * 5));
      if (!alive) return;
      setMood(reply.mood || "idle");
      store.update((s) => { s.eco.history.push({ from: "eco", text: reply.text, actions: reply.actions || [] }); s.eco.history = s.eco.history.slice(-MAX); });
      paintLog(); paintChips(reply.chips); paintCards();
      requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
      setTimeout(() => alive && setMood("idle"), 2600);
    }

    const input = $("#eco-text");
    const offs = [
      on(root, "submit", "#eco-form", (e) => { e.preventDefault(); const v = input.value; input.value = ""; send(v); }),
      on(root, "click", "[data-chip]", (e, t) => send(t.dataset.chip)),
      on(root, "click", "[data-eco-poster]", () => openViewer([{ ...IMAGES["eco.poster"], caption: "ECO · el asistente de SYNAPSE" }], { label: "ECO" })),
    ];
    input.addEventListener("focus", () => setMood("listening"));
    input.addEventListener("blur", () => setMood("idle"));

    paintCards(); paintChips(); paintLog();
    return () => { alive = false; offs.forEach((f) => f()); stopTick && stopTick(); };
  },
};
