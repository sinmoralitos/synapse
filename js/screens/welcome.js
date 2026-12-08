// Bienvenida (pantalla 1 de 2). La pantalla 2 es la vinculación opcional del Nodo.
import { store } from "../core/store.js";
import { on, haptic } from "../core/dom.js";
import { navigate } from "../core/router.js";

export default {
  mount(root) {
    root.innerHTML = `
      <section class="welcome">
        <div class="welcome__mark">
          <span class="welcome__halo" aria-hidden="true"></span>
          <img class="welcome__logo" src="assets/img/brand/logo-synapse.webp" alt="SYNAPSE, parque temático de inteligencia artificial" width="1000" height="406" />
        </div>
        <div class="welcome__foot">
          <button class="btn btn--dark btn--block" data-enter>Entrar</button>
        </div>
      </section>`;
    const off = on(root, "click", "[data-enter]", () => {
      haptic(8);
      store.update((s) => { s.onboarded = true; });
      navigate("/nodo?onb=1", { replace: true });
    });
    return off;
  },
};
