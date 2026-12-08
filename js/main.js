// SYNAPSE APP V0.4 · Integración final del parque · punto de entrada
import { route, start, setGuard, onNavigate, onBeforeNavigate } from "./core/router.js";
import { store } from "./core/store.js";
import { $ } from "./core/dom.js";
import { icon } from "./core/icons.js";
import { applyAccent } from "./core/accent.js";
import { closeAllSheets } from "./core/ui.js";
import { eligibility } from "./core/progress.js";
import { closeViewer } from "./components/viewer.js";
import { closeArtwork } from "./components/artview.js";
import { dueReminders } from "./core/reminders.js";
import { toast } from "./core/ui.js";

/* ------------------------------------------------------------------ Rutas */
route("/bienvenida", () => import("./screens/welcome.js"), { chrome: false, public: true });
route("/inicio", () => import("./screens/home.js"), { tab: "inicio" });
route("/mapa", () => import("./screens/map.js"), { tab: "mapa", flush: true });
route("/zona/:id", () => import("./screens/zone.js"), { tab: "mapa" });
route("/atraccion/:id", () => import("./screens/attraction.js"), { tab: "mapa" });
route("/turnos", () => import("./screens/turns.js"), { tab: "inicio" });
route("/atracciones", () => import("./screens/attractions.js"), { tab: "inicio" });
route("/gastronomia", () => import("./screens/food.js"), { tab: "inicio" });
route("/gastronomia/ramen", () => import("./screens/ramen.js"), { tab: "inicio", view: "home" });
route("/gastronomia/ramen/menu", () => import("./screens/ramen.js"), { tab: "inicio", view: "menu" });
route("/gastronomia/ramen/pedido", () => import("./screens/ramen.js"), { tab: "inicio", view: "cart" });
route("/gastronomia/:id", () => import("./screens/food.js"), { tab: "inicio" });
route("/pedido/:id", () => import("./screens/ramen.js"), { tab: "inicio", view: "order" });
route("/cache", () => import("./screens/cache.js"), { tab: "inicio" });
route("/espectaculos", () => import("./screens/shows.js"), { tab: "inicio" });
route("/servicios", () => import("./screens/services.js"), { tab: "inicio" });
route("/servicios/:id", () => import("./screens/services.js"), { tab: "inicio" });
route("/nucleo", () => import("./screens/nucleo.js"), { tab: "nucleo" });
route("/eco", () => import("./screens/eco.js"), { tab: "eco" });
route("/perfil", () => import("./screens/profile.js"), { tab: "perfil" });
route("/nodo", () => import("./screens/nodo.js"), { chrome: false });
route("/huella", () => import("./screens/huella.js"), { chrome: false });
route("/decides", () => import("./screens/decides.js"), { chrome: false });

setGuard((path, meta = {}) => {
  const s = store.get();
  if (!s.onboarded && !meta.public) return "/bienvenida";
  if (path === "/" || path === "") return s.onboarded ? "/inicio" : "/bienvenida";
  return null;
});

/* ------------------------------------------------------- Barra de pestañas */
const TABS = [
  { id: "inicio", label: "Inicio", href: "#/inicio", ico: icon.home },
  { id: "mapa", label: "Mapa", href: "#/mapa", ico: icon.map },
  { id: "nucleo", label: "El Núcleo", href: "#/nucleo", core: true },
  { id: "eco", label: "ECO", href: "#/eco", ico: icon.eco },
  { id: "perfil", label: "Perfil", href: "#/perfil", ico: icon.user },
];

function renderTabbar() {
  const open = eligibility().eligible;
  $("#tabbar").innerHTML = TABS.map((t) => t.core
    ? `<a class="tab tab--core ${open ? "is-open" : ""}" href="${t.href}" data-tab="${t.id}" aria-label="El Núcleo, ${open ? "disponible" : "bloqueado"}">
        <span class="tab__core">${icon.core}<span class="tab__lock">${icon.lock}</span></span><span>${t.label}</span></a>`
    : `<a class="tab" href="${t.href}" data-tab="${t.id}">${t.ico}<span>${t.label}</span></a>`).join("");
  markTab(current.tab);
}
const current = { tab: null };
function markTab(id) {
  document.querySelectorAll(".tab").forEach((a) => (a.dataset.tab === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
}

onNavigate(({ meta }) => {
  const app = $("#app");
  app.dataset.chrome = meta.chrome === false ? "off" : "on";
  app.dataset.tab = meta.tab || "";
  $("#view").classList.toggle("view--flush", !!meta.flush);
  current.tab = meta.tab; markTab(meta.tab);
});

// Una hoja o un visor abiertos nunca deben quedar sobre la pantalla siguiente.
onBeforeNavigate(() => { closeAllSheets(); closeViewer(); closeArtwork(); });

// El estado del Núcleo en la barra cambia en cuanto se cumplen los requisitos.
let lastOpen = null;
store.subscribe(() => { const o = eligibility().eligible; if (o !== lastOpen) { lastOpen = o; renderTabbar(); } });

/* ------------------------------------------- Modalidad del presentador */
// Explícita y local: index.html?presentador=1 la activa en ESTE dispositivo; ?presentador=0 la desactiva.
// Solo muestra atajos de demostración. No es un mecanismo de seguridad.
try {
  const q = new URLSearchParams(location.search);
  if (q.has("presentador")) {
    const on = q.get("presentador") !== "0";
    if (store.get().demo.presenter !== on) store.update((s) => { s.demo.presenter = on; });
  }
} catch (_) { /* sin URL */ }

/* ------------------------------------- Recordatorios internos (espectáculos) */
setInterval(() => { dueReminders().forEach((r) => toast(`${r.name} empieza a las ${r.time}`, { ms: 5000 })); }, 30000);

applyAccent();
lastOpen = eligibility().eligible;
renderTabbar();
start();
