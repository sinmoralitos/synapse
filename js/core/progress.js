// Progreso del visitante y elegibilidad de El Núcleo (fuente única de verdad).
import { store } from "./store.js";
import { NUCLEO_UNLOCK } from "../config.js";
import { ATTRACTIONS, ZONES } from "../data/park.js";
import { recordColor } from "./accent.js";

/** Conjunto de atracciones completadas (ids distintos). */
export function completedSet() { return new Set(Object.keys(store.get().completions)); }
export const isCompleted = (id) => !!store.get().completions[id];

/** Evalúa los requisitos sin efectos secundarios. Repetir una experiencia no suma. */
export function eligibility(s = store.get()) {
  const ids = Object.keys(s.completions).filter((id) => ATTRACTIONS[id]);
  const zones = new Set(ids.map((id) => ATTRACTIONS[id].zone));
  const exp = ids.length, zn = zones.size;
  const { minExperiences, minZones } = NUCLEO_UNLOCK;
  return {
    eligible: exp >= minExperiences && zn >= minZones,
    experiences: exp, zones: zn, zoneIds: [...zones],
    needExperiences: Math.max(0, minExperiences - exp),
    needZones: Math.max(0, minZones - zn),
    minExperiences, minZones,
  };
}

/**
 * Marca una experiencia como completada. Abrir una ficha o reservar un turno NO llama a esta función.
 * @returns {{first:boolean, newlyUnlocked:boolean, eligibility:object}}
 */
export function completeExperience(id, via = "experiencia") {
  const a = ATTRACTIONS[id];
  if (!a) return { first: false, newlyUnlocked: false, eligibility: eligibility() };
  const before = eligibility();
  let first = false;
  store.update((s) => {
    const c = s.completions[id];
    if (c) { c.count += 1; c.lastAt = Date.now(); }
    else { first = true; s.completions[id] = { zone: a.zone, firstAt: Date.now(), lastAt: Date.now(), count: 1, via }; }
  });
  if (first) recordColor(ZONES[a.zone].color, `experiencia:${id}`);
  const after = eligibility();
  let newlyUnlocked = false;
  if (!before.eligible && after.eligible && !store.get().progress.unlockedAt) {
    newlyUnlocked = true;
    store.update((s) => { s.progress.unlockedAt = Date.now(); s.progress.celebrated = false; });
  }
  return { first, newlyUnlocked, eligibility: after };
}

/** Texto breve del estado de desbloqueo. */
export function unlockHint(e = eligibility()) {
  if (e.eligible) return "El Núcleo te espera";
  if (e.needExperiences && e.needZones) return `${e.needExperiences} experiencia${e.needExperiences > 1 ? "s" : ""} más, en otra zona`;
  if (e.needExperiences) return `${e.needExperiences} experiencia${e.needExperiences > 1 ? "s" : ""} más`;
  return "Vive una experiencia en otra zona";
}
