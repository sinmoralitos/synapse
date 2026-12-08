// Turnos virtuales — módulo centralizado. Esperas SIMULADAS (no son datos operativos).
// Persistencia con timestamps absolutos: los turnos sobreviven a recargas.
import { store, uid } from "./store.js";
import { TURNS, EXPO } from "../config.js";
import { ATTRACTIONS } from "../data/park.js";
import { completeExperience, isCompleted } from "./progress.js";

const MIN = 60000;

/** Factor de tiempo (modo exposición acelera las esperas). */
export const timeScale = () => (store.get().expo.enabled ? EXPO.timeScale : 1);

export const hasQueue = (id) => TURNS.baseWait[id] != null;

/** Espera simulada en minutos: varía con la hora del día y en bloques de 10 min (determinista). */
export function waitMinutes(id, now = Date.now()) {
  const base = TURNS.baseWait[id];
  if (base == null) return 0;
  const d = new Date(now);
  const hour = d.getHours() + d.getMinutes() / 60;
  const curve = 0.55 + 0.6 * Math.max(0, Math.sin(((hour - 9) / 12) * Math.PI)); // pico a media tarde
  const bucket = Math.floor(now / (10 * MIN));
  let h = 0; for (const ch of id + bucket) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const jitter = 0.85 + (h % 30) / 100;
  return Math.max(5, Math.round((base * curve * jitter) / 5) * 5);
}

/**
 * Margen para presentarse. En modo exposición la espera se acelera, pero la ventana NO:
 * se mantiene en minutos reales (EXPO.windowRealMinutes) para que el espectador pueda seguir la presentación.
 */
export const windowMs = (t) => ((t.scale || 1) > 1 ? EXPO.windowRealMinutes : TURNS.windowMinutes) * MIN;

export function turnState(t, now = Date.now()) {
  if (t.status === "cancelado" || t.status === "realizado") return t.status;
  if (now < t.slotAt) return "espera";
  if (now < t.slotAt + windowMs(t)) return "ahora";
  return "vencido";
}

export function activeTurns(now = Date.now()) {
  return store.get().turns
    .filter((t) => ["espera", "ahora"].includes(turnState(t, now)))
    .sort((a, b) => a.slotAt - b.slotAt);
}
export const turnFor = (id) => activeTurns().find((t) => t.attraction === id) || null;

/** Aparta un turno. Reservar NO cuenta como experiencia completada. */
export function reserve(id) {
  const a = ATTRACTIONS[id];
  if (!a || !hasQueue(id)) return { ok: false, reason: "Esta experiencia no necesita turno." };
  if (turnFor(id)) return { ok: false, reason: "Ya tienes un turno para esta atracción." };
  if (activeTurns().length >= TURNS.maxActive) return { ok: false, reason: `Puedes tener hasta ${TURNS.maxActive} turnos activos.` };
  const now = Date.now(), scale = timeScale();
  const wait = Math.ceil(waitMinutes(id, now) / TURNS.slotRoundMinutes) * TURNS.slotRoundMinutes;
  const turn = { id: uid("t"), attraction: id, zone: a.zone, reservedAt: now, slotAt: now + (wait * MIN) / scale, status: "reservado", scale, waitMinutes: wait };
  store.update((s) => { s.turns.push(turn); s.turns = s.turns.slice(-40); });
  return { ok: true, turn };
}

export function cancelTurn(turnId) {
  store.update((s) => { const t = s.turns.find((x) => x.id === turnId); if (t) { t.status = "cancelado"; t.closedAt = Date.now(); } });
}

/** Simula haber vivido la atracción: cierra su turno (si existe) y la marca como completada. */
export function simulateExperience(id) {
  store.update((s) => {
    const t = s.turns.find((x) => x.attraction === id && ["espera", "ahora"].includes(turnState(x)));
    if (t) { t.status = "realizado"; t.closedAt = Date.now(); }
  });
  return completeExperience(id, "simulada");
}

/** Texto de tiempo restante. */
export function formatRemaining(ms) {
  if (ms <= 0) return "Es tu turno";
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.ceil(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
export function formatClock(ts) {
  try { return new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ts)); }
  catch (_) { return ""; }
}

/** Recomendaciones para aprovechar la espera (consulta el estado real). */
export function suggestionsWhile(turn, now = Date.now()) {
  const left = Math.max(0, (turn.slotAt - now) / MIN * (turn.scale || 1));
  const out = [];
  for (const id of ["tu-huella", "tu-decides"]) if (!isCompleted(id)) out.push({ id, reason: "Disponible ahora en la app" });
  const busy = new Set(activeTurns().map((t) => t.attraction));
  Object.keys(ATTRACTIONS)
    .filter((id) => hasQueue(id) && !busy.has(id) && !isCompleted(id) && waitMinutes(id, now) + 5 < left)
    .sort((a, b) => waitMinutes(a, now) - waitMinutes(b, now))
    .slice(0, 2)
    .forEach((id) => out.push({ id, reason: `Espera de ${waitMinutes(id, now)} min` }));
  return out.slice(0, 3);
}
