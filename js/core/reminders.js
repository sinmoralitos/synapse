// Recordatorios internos de espectáculos (dentro de la app; sin notificaciones del sistema ni servidores).
// Estructura lista para cuando exista una cartelera confirmada en js/data/commerce.js → SHOWS.
import { store } from "./store.js";
import { SHOWS } from "../data/commerce.js";

const LEAD_MIN = 10; // aviso 10 minutos antes

/** Hora "HH:MM" de hoy → timestamp. */
export function todayAt(hhmm, now = new Date()) {
  const [h, m] = String(hhmm).split(":").map(Number);
  const d = new Date(now); d.setHours(h || 0, m || 0, 0, 0); return d.getTime();
}
export const hasReminder = (show, time) => store.get().reminders.some((r) => r.show === show && r.time === time);
export function toggleReminder(show, time) {
  let on = false;
  store.update((s) => {
    on = !s.reminders.some((r) => r.show === show && r.time === time);
    s.reminders = on ? [...s.reminders, { show, time, at: todayAt(time), fired: false }] : s.reminders.filter((r) => !(r.show === show && r.time === time));
  });
  return on;
}
/** Recordatorios que deben avisarse ahora (y se marcan como avisados). */
export function dueReminders(now = Date.now()) {
  const due = [];
  const list = store.get().reminders;
  if (!list.some((r) => !r.fired && now >= r.at - LEAD_MIN * 60000 && now < r.at + 5 * 60000)) return due;
  store.update((s) => {
    s.reminders.forEach((r) => {
      if (!r.fired && now >= r.at - LEAD_MIN * 60000 && now < r.at + 5 * 60000) {
        r.fired = true;
        const show = SHOWS.find((x) => x.id === r.show);
        if (show) due.push({ ...r, name: show.name, location: show.location });
      }
    });
  });
  return due;
}
