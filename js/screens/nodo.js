// Tu Nodo · vinculación SIMULADA en tres estados: presentación → conexión → confirmación.
// No solicita Bluetooth, NFC ni permisos reales.
import { store, makeNodoId } from "../core/store.js";
import { esc, on, sleep, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast, confirmModal, openSheet, formatClock } from "../core/ui.js";
import { navigate, back } from "../core/router.js";
import { assetImg } from "../data/assets.js";

const CODE_RX = /^SYN-?([A-Z0-9]{4})-?([A-Z0-9]{2})$/;

export default {
  mount(root, { query }) {
    const onb = query.onb === "1";
    const next = query.next || (onb ? "/inicio" : "");
    let phase = store.get().nodo.linked ? "done" : "intro"; // intro | connecting | done
    let alive = true;

    const product = (state) => `
      <div class="nodo-stage nodo-stage--${state}">
        <span class="nodo-stage__wave" aria-hidden="true"></span><span class="nodo-stage__wave" aria-hidden="true"></span>
        <div class="nodo-stage__product">${assetImg("nodo.product", "Pulsera Nodo de SYNAPSE", "nodo-stage__img")}</div>
        <span class="nodo-stage__shadow" aria-hidden="true"></span>
      </div>`;

    function render() {
      const n = store.get().nodo;
      const views = {
        intro: `
          ${product("intro")}
          <div class="nodo-copy reveal">
            <h1 class="display">Tu Nodo</h1>
            <p class="body">Tu visita, en tu muñeca.</p>
          </div>
          <div class="nodo-actions">
            <button class="btn btn--primary btn--block" data-connect>Conectar</button>
            <div class="row" style="--gap:4px;justify-content:center">
              <button class="btn btn--quiet" data-code>Tengo un código</button>
              <button class="btn btn--quiet" data-skip>${onb ? "Ahora no" : "Cancelar"}</button>
            </div>
            <p class="tiny center">Vinculación simulada</p>
          </div>`,
        connecting: `
          ${product("connecting")}
          <div class="nodo-copy"><h1 class="h1" aria-live="polite">Conectando contigo…</h1></div>
          <div class="nodo-actions"><p class="tiny center">Vinculación simulada</p></div>`,
        done: `
          ${product("done")}
          <div class="nodo-copy reveal">
            <span class="nodo-ok">${icon.check}</span>
            <h1 class="h1">Ya estás conectado</h1>
            <p class="data small">${esc(n.id || "")}${n.linkedAt ? ` · ${esc(formatClock(n.linkedAt))}` : ""}</p>
          </div>
          <div class="nodo-actions">
            <button class="btn btn--primary btn--block" data-done>${next ? "Continuar" : "Listo"}</button>
            <button class="btn btn--quiet btn--block" data-unlink>Desvincular</button>
            <p class="tiny center">Vinculación simulada</p>
          </div>`,
      };
      root.innerHTML = `${onb ? "" : topbar()}<section class="nodo ${onb ? "nodo--onb" : ""}">${views[phase]}</section>`;
    }

    function link(id) {
      store.update((s) => { s.nodo = { linked: true, id, linkedAt: Date.now(), simulated: true }; });
      haptic([10, 40, 18]);
      phase = "done"; render();
    }

    async function connect(id) {
      phase = "connecting"; render(); haptic(8);
      await sleep(2400);
      if (!alive) return;
      link(id || makeNodoId());
    }

    function codeSheet() {
      openSheet(`
        <h2 class="h3">Código de demostración</h2>
        <p class="small" style="margin-top:6px">Formato SYN-XXXX-XX</p>
        <input class="input input--code" id="nodo-code" style="margin-top:16px" maxlength="11" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SYN-0000-00" aria-label="Código del Nodo" />
        <p class="small" id="nodo-err" role="alert" style="min-height:20px;margin-top:8px;color:#c4314b"></p>
        <button class="btn btn--primary btn--block" data-submit>Conectar</button>`, {
        label: "Código del Nodo",
        onMount(sheet, close) {
          const input = sheet.querySelector("#nodo-code");
          setTimeout(() => input.focus(), 350);
          input.addEventListener("input", () => {
            let v = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
            if (v.startsWith("SYN")) v = v.slice(3);
            v = v.slice(0, 6);
            input.value = v ? "SYN-" + v.slice(0, 4) + (v.length > 4 ? "-" + v.slice(4) : "") : "";
          });
          const submit = () => {
            const m = input.value.toUpperCase().match(CODE_RX);
            if (!m) { sheet.querySelector("#nodo-err").textContent = "Revisa el código."; haptic([20, 40, 20]); return; }
            close(); connect(`SYN-${m[1]}-${m[2]}`);
          };
          on(sheet, "click", "[data-submit]", submit);
          input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
        },
      });
    }

    const go = () => navigate(next || "/perfil", { replace: !!next });
    const offs = [
      on(root, "click", "[data-back]", () => back("/perfil")),
      on(root, "click", "[data-connect]", () => connect()),
      on(root, "click", "[data-code]", codeSheet),
      on(root, "click", "[data-skip]", () => (onb ? navigate("/inicio", { replace: true }) : back("/perfil"))),
      on(root, "click", "[data-done]", go),
      on(root, "click", "[data-unlink]", async () => {
        const ok = await confirmModal({ title: "¿Desvincular tu Nodo?", text: "Tu visita se conserva en este dispositivo.", confirm: "Desvincular", danger: true });
        if (!ok) return;
        store.update((s) => { s.nodo = { linked: false, id: null, linkedAt: null, simulated: true }; });
        toast("Nodo desvinculado", { color: "var(--ink)", ico: icon.nodo });
        phase = "intro"; render();
      }),
    ];
    render();
    return () => { alive = false; offs.forEach((f) => f()); };
  },
};
