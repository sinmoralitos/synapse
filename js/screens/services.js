// Servicios: índice de accesos (Gastronomía, CACHÉ STORE, Espectáculos, Atracciones y turnos).
// Las rutas antiguas /servicios/:id redirigen a las nuevas pantallas.
import { esc, on } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar } from "../core/ui.js";
import { back, navigate } from "../core/router.js";
import { SERVICES, SERVICE_ORDER, LEGACY_SERVICE_ROUTES } from "../data/services.js";

export default {
  mount(root, { params }) {
    if (params.id) { navigate(LEGACY_SERVICE_ROUTES[params.id] || "/servicios", { replace: true }); return; }
    root.innerHTML = `${topbar()}
      <header class="page-head"><h1 class="h1">Servicios</h1></header>
      <div class="service-grid reveal">
        ${SERVICE_ORDER.map((id) => { const s = SERVICES[id]; return `<a class="service-tile surface" href="${s.href}"><span class="quick__icon">${icon[s.ico]}</span><b>${esc(s.name)}</b><span class="small">${esc(s.short)}</span></a>`; }).join("")}
      </div>`;
    return on(root, "click", "[data-back]", () => back("/inicio"));
  },
};
