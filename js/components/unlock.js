// Transición especial de desbloqueo de El Núcleo y retroalimentación al completar experiencias.
import { store } from "../core/store.js";
import { toast } from "../core/ui.js";
import { icon } from "../core/icons.js";
import { mountSphere } from "../engine/sphere.js";
import { navigate } from "../core/router.js";
import { unlockHint } from "../core/progress.js";

/** Llamar después de completeExperience()/simulateExperience(). */
export function afterCompletion(res, name) {
  if (!res) return;
  const linked = store.get().nodo.linked;
  if (res.first) toast(`${name}: experiencia vivida${linked ? " · en tu Nodo" : ""}`);
  if (res.newlyUnlocked) setTimeout(showUnlock, 700);
  else if (res.first && !res.eligibility.eligible) setTimeout(() => toast(unlockHint(res.eligibility), { ico: icon.core, ms: 2600 }), 900);
}

export function showUnlock() {
  if (document.querySelector(".unlock")) return;
  const o = document.createElement("div");
  o.className = "unlock";
  o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "El Núcleo se ha desbloqueado");
  o.innerHTML = `
    <canvas class="unlock__sphere" aria-hidden="true"></canvas>
    <div class="unlock__text">
      <p class="label">El Núcleo</p>
      <h2 class="h1">Ya puedes descubrirte</h2>
      <p class="body">Tu Reflejo está listo para generarse.</p>
      <div class="stack" style="--gap:6px;margin-top:22px">
        <button class="btn btn--primary btn--block" data-go>Ir a El Núcleo</button>
        <button class="btn btn--quiet btn--block" data-later>Más tarde</button>
      </div>
    </div>`;
  document.body.appendChild(o);
  const sphere = mountSphere(o.querySelector("canvas"), { scale: 0.34, speed: 0.6 });
  sphere.zoomTo(1, 10);
  requestAnimationFrame(() => o.classList.add("is-open"));
  store.update((s) => { s.progress.celebrated = true; });
  const close = (to) => {
    o.classList.remove("is-open");
    setTimeout(() => { sphere.stop(); o.remove(); if (to) navigate(to); }, 420);
  };
  o.querySelector("[data-go]").onclick = () => close("/nucleo");
  o.querySelector("[data-later]").onclick = () => close();
  o.querySelector("[data-go]").focus();
}
