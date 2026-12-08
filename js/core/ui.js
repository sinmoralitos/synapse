// Componentes efímeros y utilidades de interfaz (SYNAPSE WHITE).
import { el, esc, on } from "./dom.js";
import { icon } from "./icons.js";
import { formatRemaining, formatClock } from "./turns.js";
import { assetSrc } from "../data/assets.js";

/* ------------------------------------------------------------------ Toast */
export function toast(message, { color = "var(--accent-fill)", ico = icon.check, ms = 2400 } = {}) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const t = el(`<div class="toast" role="status" style="--c:${color}"><span class="toast__icon">${ico}</span><span>${esc(message)}</span></div>`);
  root.appendChild(t);
  setTimeout(() => { t.classList.add("is-out"); setTimeout(() => t.remove(), 260); }, ms);
}

/* ---------------------------------------------------------- Hoja inferior */
let openStack = [];
export function openSheet(content, { onMount, onClose, label = "Detalle", closeButton = true } = {}) {
  const backdrop = el(`<div class="sheet-backdrop"></div>`);
  const sheet = el(`<section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}"><div class="sheet__grab" aria-hidden="true"></div>${closeButton ? `<button class="icon-btn icon-btn--plain sheet__close" data-close aria-label="Cerrar">${icon.close}</button>` : ""}</section>`);
  if (typeof content === "string") sheet.insertAdjacentHTML("beforeend", content); else sheet.appendChild(content);
  document.body.append(backdrop, sheet);
  const prevFocus = document.activeElement;
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    sheet.classList.remove("is-open"); backdrop.classList.remove("is-open");
    document.removeEventListener("keydown", onKey);
    openStack = openStack.filter((c) => c !== close);
    setTimeout(() => { sheet.remove(); backdrop.remove(); }, 460);
    if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    onClose && onClose();
  };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  backdrop.addEventListener("click", close);
  on(sheet, "click", "[data-close]", close);
  let startY = null, dy = 0;
  sheet.addEventListener("touchstart", (e) => { if (sheet.scrollTop <= 0) { startY = e.touches[0].clientY; dy = 0; } }, { passive: true });
  sheet.addEventListener("touchmove", (e) => {
    if (startY == null) return; dy = Math.max(0, e.touches[0].clientY - startY);
    if (dy > 0) { sheet.style.transition = "none"; sheet.style.transform = `translate(-50%, ${dy}px)`; }
  }, { passive: true });
  sheet.addEventListener("touchend", () => { if (startY == null) return; sheet.style.transition = ""; sheet.style.transform = ""; if (dy > 110) close(); startY = null; });
  requestAnimationFrame(() => requestAnimationFrame(() => { sheet.classList.add("is-open"); backdrop.classList.add("is-open"); }));
  openStack.push(close);
  onMount && onMount(sheet, close);
  return close;
}
export function closeAllSheets() { [...openStack].forEach((c) => c()); }

/* -------------------------------------------------------------- Confirmar */
export function confirmModal({ title, text, confirm = "Confirmar", cancel = "Cancelar", danger = false }) {
  return new Promise((resolve) => {
    const backdrop = el(`<div class="sheet-backdrop modal-backdrop"></div>`);
    const modal = el(`<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="mdl-t">
      <h2 id="mdl-t" class="h3">${esc(title)}</h2>
      ${text ? `<p class="small" style="margin-top:8px">${esc(text)}</p>` : ""}
      <div class="stack" style="--gap:4px;margin-top:18px">
        <button class="btn btn--block ${danger ? "btn--danger" : "btn--primary"}" data-ok>${esc(confirm)}</button>
        <button class="btn btn--block btn--quiet" data-cancel>${esc(cancel)}</button>
      </div></div>`);
    document.body.append(backdrop, modal);
    const done = (v) => {
      modal.classList.remove("is-open"); backdrop.classList.remove("is-open");
      setTimeout(() => { modal.remove(); backdrop.remove(); }, 280);
      document.removeEventListener("keydown", onKey); resolve(v);
    };
    const onKey = (e) => { if (e.key === "Escape") done(false); };
    document.addEventListener("keydown", onKey);
    modal.querySelector("[data-ok]").onclick = () => done(true);
    modal.querySelector("[data-cancel]").onclick = () => done(false);
    backdrop.onclick = () => done(false);
    requestAnimationFrame(() => requestAnimationFrame(() => { modal.classList.add("is-open"); backdrop.classList.add("is-open"); modal.querySelector("[data-cancel]").focus(); }));
  });
}

/* ----------------------------------------------------------- Barra superior */
export function topbar({ back = true, right = "" } = {}) {
  return `<header class="topbar">
    ${back ? `<button class="icon-btn" data-back aria-label="Volver">${icon.back}</button>` : `<span class="topbar__spacer"></span>`}
    ${right || `<span class="topbar__spacer"></span>`}
  </header>`;
}

/** Pasos de un flujo (n de total) como segmentos. */
export function steps(n, total) {
  return `<div class="meter" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="Paso ${n} de ${total}">${Array.from({ length: total }, (_, i) => `<span class="${i < n ? "is-on" : ""}"></span>`).join("")}</div>`;
}

/** Medidor de desbloqueo de El Núcleo. */
export function unlockMeter(e) {
  const segs = [];
  for (let i = 0; i < e.minExperiences; i++) segs.push(`<span class="${i < e.experiences ? "is-on" : ""}"></span>`);
  return `<div class="unlock-meter">
    <div class="meter" aria-label="Experiencias ${Math.min(e.experiences, e.minExperiences)} de ${e.minExperiences}">${segs.join("")}</div>
    <div class="unlock-meter__legend"><span class="data">${Math.min(e.experiences, e.minExperiences)}/${e.minExperiences}</span> experiencias · <span class="data">${Math.min(e.zones, e.minZones)}/${e.minZones}</span> zonas</div>
  </div>`;
}

/* ------------------------------------------------------- Cuentas regresivas */
/** Actualiza cada segundo los elementos [data-until] dentro de root. Devuelve stop(). */
export function startTicker(root, onExpire) {
  const tick = () => {
    root.querySelectorAll("[data-until]").forEach((n) => {
      const ms = +n.dataset.until - Date.now();
      n.textContent = formatRemaining(ms);
      if (ms <= 0 && !n.dataset.fired) { n.dataset.fired = "1"; onExpire && onExpire(n); }
    });
  };
  tick();
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}
export { formatClock };

/* ------------------------------------------------------------- ECO avatar */
export function ecoAvatar(size = 56, mood = "idle") {
  const src = assetSrc("eco.avatar");
  return `<span class="eco-avatar" data-mood="${mood}" style="--s:${size}px" aria-hidden="true">${src
    ? `<span class="eco-avatar__ring"></span><img src="${src}" alt="" width="512" height="512" decoding="async" />`
    : `<span class="eco-avatar__ring"></span><span class="eco-avatar__body"></span><span class="eco-avatar__eyes"><i></i><i></i></span>`}</span>`;
}
