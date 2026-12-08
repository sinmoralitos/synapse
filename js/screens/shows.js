// Espectáculos. La cartelera definitiva aún no está confirmada (SHOWS vacío en js/data/commerce.js):
// se muestra una presentación discreta, sin funciones, horarios, imágenes ni botones inventados.
// Con datos, cada función muestra imagen, nombre, descripción, ubicación, horarios y recordatorios internos.
import { esc, on, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast } from "../core/ui.js";
import { back } from "../core/router.js";
import { SHOWS } from "../data/commerce.js";
import { hasReminder, toggleReminder } from "../core/reminders.js";

function showCard(sh) {
  return `<article class="show surface" data-show="${esc(sh.id)}">
    ${sh.image ? `<div class="show__media"><img src="${esc(sh.image.src)}" width="${sh.image.w}" height="${sh.image.h}" alt="${esc(sh.name)}" loading="lazy" /></div>` : ""}
    <div class="pad">
      <h2 class="h3">${esc(sh.name)}</h2>
      ${sh.description ? `<p class="small" style="margin-top:6px">${esc(sh.description)}</p>` : ""}
      ${sh.location ? `<p class="small row" style="--gap:6px;margin-top:8px">${icon.pin}${esc(sh.location)}</p>` : ""}
      ${(sh.times || []).length ? `<div class="show__times">${sh.times.map((t) => `<button class="chip ${hasReminder(sh.id, t) ? "is-on" : ""}" data-remind="${esc(sh.id)}|${esc(t)}" aria-pressed="${hasReminder(sh.id, t)}"><span class="data">${esc(t)}</span>${hasReminder(sh.id, t) ? " · Recordatorio" : ""}</button>`).join("")}</div>` : ""}
    </div>
  </article>`;
}

export default {
  mount(root) {
    root.dataset.screen = "shows";
    const render = () => {
      root.innerHTML = `${topbar()}
        <header class="page-head"><p class="label">SYNAPSE</p><h1 class="h1">Espectáculos</h1></header>
        ${SHOWS.length
          ? `<div class="stack reveal" style="--gap:12px">${SHOWS.map(showCard).join("")}</div>`
          : `<section class="show-intro reveal" aria-label="Experiencia audiovisual">
              <div class="show-intro__light" aria-hidden="true"><i></i><i></i><i></i></div>
              <p class="h3">Luz, sonido e imagen</p>
              <p class="small">La cartelera de funciones aparecerá aquí.</p>
            </section>`}`;
    };
    render();
    const offs = [
      on(root, "click", "[data-back]", () => back("/inicio")),
      on(root, "click", "[data-remind]", (e, t) => {
        const [id, time] = t.dataset.remind.split("|");
        const onr = toggleReminder(id, time); haptic(6);
        toast(onr ? `Te avisaremos 10 min antes de las ${time}` : "Recordatorio eliminado", { ico: icon.clock });
        render();
      }),
    ];
    return () => { offs.forEach((f) => f()); delete root.dataset.screen; };
  },
};
