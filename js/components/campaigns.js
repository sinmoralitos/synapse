// «Descubre SYNAPSE»: carrusel horizontal de las siete campañas oficiales.
// Gestos nativos (scroll-snap), carga diferida, indicadores discretos y vista de poster completo
// con acceso contextual al contenido relacionado. Los posters se muestran enteros (sin recortes).
import { store } from "../core/store.js";
import { esc, on } from "../core/dom.js";
import { CAMPAIGNS } from "../data/commerce.js";
import { openViewer } from "./viewer.js";

const ctaFor = (c, s = store.get()) => ({ label: c.ctaDone && c.dest === "/huella" && s.huella ? c.ctaDone : c.cta, href: c.dest });

export function campaignsSection() {
  return `<section class="section discover" aria-labelledby="discover-t">
    <div class="section__head"><h2 class="h4" id="discover-t">Descubre SYNAPSE</h2><span class="tiny data" data-disc-count>1/${CAMPAIGNS.length}</span></div>
    <div class="discover__track" role="list" tabindex="0" aria-label="Campañas">
      ${CAMPAIGNS.map((c, i) => `<button class="discover__card" role="listitem" data-campaign="${c.id}" aria-label="${esc(c.title)}">
        <img src="${c.src}" width="${c.w}" height="${c.h}" alt="${esc(c.title)}" loading="lazy" decoding="async" ${i > 1 ? 'fetchpriority="low"' : ""} />
      </button>`).join("")}
    </div>
    <div class="dots" aria-hidden="true">${CAMPAIGNS.map((_, i) => `<i data-disc-dot="${i}" class="${i === 0 ? "is-on" : ""}"></i>`).join("")}</div>
  </section>`;
}

export function openCampaign(id) {
  const start = Math.max(0, CAMPAIGNS.findIndex((c) => c.id === id));
  return openViewer(CAMPAIGNS.map((c) => ({ src: c.src, w: c.w, h: c.h, alt: c.title, cta: ctaFor(c) })), { start, label: "Descubre SYNAPSE" });
}

/** Activa el carrusel dentro de root. Devuelve una función de limpieza. */
export function bindCampaigns(root) {
  const track = root.querySelector(".discover__track");
  if (!track) return () => {};
  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const cards = [...track.children];
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      root.querySelectorAll("[data-disc-dot]").forEach((d) => d.classList.toggle("is-on", +d.dataset.discDot === best));
      const cnt = root.querySelector("[data-disc-count]"); if (cnt) cnt.textContent = `${best + 1}/${CAMPAIGNS.length}`;
    });
  };
  track.addEventListener("scroll", onScroll, { passive: true });
  const off = on(root, "click", "[data-campaign]", (e, t) => openCampaign(t.dataset.campaign));
  return () => { track.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); off(); };
}
