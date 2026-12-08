// Visor a pantalla completa: galería deslizable con ampliación (pellizco, doble toque, rueda y botones).
// Se usa para el menú original de RAMEN | 縁 y para los posters de campaña. Las imágenes se muestran
// completas (object-fit: contain) y nunca se recortan ni se deforman.
// El botón «atrás» del teléfono cierra el visor (se añade una entrada de historial al abrirlo).
import { el, esc, clamp, haptic } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { navigate } from "../core/router.js";

let active = null;
const MAXZ = 4;

/**
 * slides: [{ src, w, h, alt, caption?, cta?: { label, href } }]
 * opts: { start = 0, theme = "light" | "dark", label, onChange(i) }
 */
export function openViewer(slides, { start = 0, theme = "light", label = "Imagen", onChange } = {}) {
  if (active) active.close({ silent: true });
  const multi = slides.length > 1;
  const root = el(`<div class="viewer viewer--${theme}" role="dialog" aria-modal="true" aria-label="${esc(label)}">
    <div class="viewer__track" tabindex="-1">
      ${slides.map((s, i) => `<figure class="viewer__slide" data-i="${i}">
        <div class="viewer__zoom"><img src="${esc(s.src)}" width="${s.w}" height="${s.h}" alt="${esc(s.alt || "")}" ${Math.abs(i - start) > 1 ? 'loading="lazy"' : ""} decoding="async" draggable="false" /></div>
      </figure>`).join("")}
    </div>
    <header class="viewer__top">
      <span class="viewer__count data" aria-live="polite">${multi ? `${start + 1}/${slides.length}` : ""}</span>
      <div class="row" style="--gap:6px">
        <button class="icon-btn" data-vz="-1" aria-label="Alejar">${icon.minus}</button>
        <button class="icon-btn" data-vz="1" aria-label="Ampliar">${icon.plus}</button>
        <button class="icon-btn" data-vclose aria-label="Cerrar">${icon.close}</button>
      </div>
    </header>
    <footer class="viewer__bottom">
      <p class="viewer__caption small"></p>
      <div class="viewer__cta"></div>
      ${multi ? `<div class="dots" aria-hidden="true">${slides.map((_, i) => `<i data-dot="${i}"></i>`).join("")}</div>` : ""}
    </footer>
  </div>`);
  document.body.appendChild(root);
  document.documentElement.classList.add("is-locked");
  const track = root.querySelector(".viewer__track");
  const figs = [...root.querySelectorAll(".viewer__slide")];
  const z = figs.map(() => ({ s: 1, tx: 0, ty: 0 }));
  let idx = start;

  // Historial: «atrás» cierra el visor sin salir de la pantalla.
  let pushed = false;
  try { history.pushState({ synViewer: true }, ""); pushed = true; } catch (_) { /* sin historial */ }
  const onPop = () => { pushed = false; close({ fromHistory: true }); };
  window.addEventListener("popstate", onPop);

  function paintMeta() {
    const s = slides[idx];
    root.querySelector(".viewer__count").textContent = multi ? `${idx + 1}/${slides.length}` : "";
    root.querySelector(".viewer__caption").textContent = s.caption || "";
    root.querySelector(".viewer__cta").innerHTML = s.cta ? `<a class="btn btn--primary btn--sm" href="#${esc(s.cta.href)}" data-vcta="${esc(s.cta.href)}">${esc(s.cta.label)}${icon.chev.replace("<svg", '<svg class="chev"')}</a>` : "";
    root.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("is-on", +d.dataset.dot === idx));
    onChange && onChange(idx);
  }
  function apply(i, anim = false) {
    const f = figs[i], box = f.querySelector(".viewer__zoom"), st = z[i];
    const img = box.firstElementChild;
    const W = img.clientWidth, H = img.clientHeight, VW = f.clientWidth, VH = f.clientHeight;
    const mx = Math.max(0, (W * st.s - VW) / 2), my = Math.max(0, (H * st.s - VH) / 2);
    st.tx = clamp(st.tx, -mx, mx); st.ty = clamp(st.ty, -my, my);
    box.style.transition = anim ? "transform 320ms var(--ease)" : "none";
    box.style.transform = `translate3d(${st.tx}px, ${st.ty}px, 0) scale(${st.s})`;
    const zoomed = st.s > 1.01;
    root.classList.toggle("is-zoomed", zoomed);
    f.classList.toggle("is-zoomed", zoomed);
  }
  function zoomTo(i, ns, px = 0, py = 0, anim = true) {
    const st = z[i]; ns = clamp(ns, 1, MAXZ);
    st.tx = px - ((px - st.tx) * ns) / st.s; st.ty = py - ((py - st.ty) * ns) / st.s; st.s = ns;
    if (ns === 1) { st.tx = 0; st.ty = 0; }
    apply(i, anim);
  }
  const center = (f, x, y) => { const r = f.getBoundingClientRect(); return [x - r.left - r.width / 2, y - r.top - r.height / 2]; };

  // Gestos por diapositiva
  figs.forEach((f, i) => {
    const pts = new Map(); let pinch = null, lastTap = 0, moved = 0;
    f.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: z[i].s }; }
      if (z[i].s > 1.01 || pts.size === 2) { try { f.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } }
    });
    f.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId), cur = { x: e.clientX, y: e.clientY }; pts.set(e.pointerId, cur);
      moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        const [px, py] = center(f, (a.x + b.x) / 2, (a.y + b.y) / 2);
        zoomTo(i, pinch.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), px, py, false);
      } else if (pts.size === 1 && z[i].s > 1.01) {
        z[i].tx += cur.x - prev.x; z[i].ty += cur.y - prev.y; apply(i);
      }
    });
    const up = (e) => {
      const wasPinch = pts.size === 2;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (e.type === "pointerup" && !wasPinch && moved < 10) {
        const now = Date.now();
        if (now - lastTap < 320) {
          const [px, py] = center(f, e.clientX, e.clientY);
          zoomTo(i, z[i].s > 1.01 ? 1 : 2.5, px, py); haptic(5); lastTap = 0;
        } else lastTap = now;
      }
    };
    f.addEventListener("pointerup", up); f.addEventListener("pointercancel", up);
    f.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); const [px, py] = center(f, e.clientX, e.clientY);
      zoomTo(i, z[i].s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), px, py, false);
    }, { passive: false });
  });

  // Paginación por desplazamiento (scroll-snap)
  let raf = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i !== idx && i >= 0 && i < slides.length) { if (z[idx].s > 1) zoomTo(idx, 1, 0, 0, false); idx = i; paintMeta(); }
    });
  }, { passive: true });
  const go = (i) => { i = clamp(i, 0, slides.length - 1); track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }); };

  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") go(idx + 1);
    else if (e.key === "ArrowLeft") go(idx - 1);
  };
  document.addEventListener("keydown", onKey);
  const onResize = () => { track.scrollLeft = idx * track.clientWidth; z.forEach((_, i) => apply(i)); };
  window.addEventListener("resize", onResize);

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-vclose],[data-vz],[data-vcta]");
    if (!t) return;
    if (t.dataset.vclose != null) close();
    else if (t.dataset.vz) zoomTo(idx, z[idx].s * (t.dataset.vz === "1" ? 1.6 : 1 / 1.6));
    else if (t.dataset.vcta) { e.preventDefault(); const to = t.dataset.vcta; close({ silent: true, keepHistory: true }); navigate(to, { replace: true }); }
  });

  let closed = false;
  function close({ fromHistory = false, silent = false, keepHistory = false } = {}) {
    if (closed) return; closed = true;
    window.removeEventListener("popstate", onPop);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    document.documentElement.classList.remove("is-locked");
    if (pushed && !fromHistory && !keepHistory) { pushed = false; history.back(); }
    root.classList.remove("is-open");
    setTimeout(() => root.remove(), silent ? 0 : 300);
    if (active && active.root === root) active = null;
  }

  active = { root, close };
  requestAnimationFrame(() => {
    track.scrollLeft = start * track.clientWidth;
    paintMeta();
    root.classList.add("is-open");
    root.querySelector("[data-vclose]").focus({ preventScroll: true });
  });
  // Al cargar cada imagen se recalculan los límites del desplazamiento
  figs.forEach((f, i) => f.querySelector("img").addEventListener("load", () => apply(i), { once: true }));
  return { close, go, get index() { return idx; }, zoom: (s) => zoomTo(idx, s), get scale() { return z[idx].s; } };
}

export function closeViewer() { active && active.close({ silent: true }); }
export const viewerOpen = () => !!active;
