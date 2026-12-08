// Estado global persistente (localStorage) — esquema v2 con migración desde V0.1.
// Tres conceptos separados:
//   1. completions → experiencias completadas (cuentan para El Núcleo)
//   2. records / huella / decides → decisiones guardadas localmente
//   3. sharing → autorización explícita para usarlas en Tu Reflejo (empieza desactivada)
import { STORAGE_KEY, LEGACY_KEYS, APP_VERSION } from "../config.js";

export const VERSION = APP_VERSION;
export const ZONE_IDS = ["explora", "crea", "humana", "natura", "tu"];

export const defaults = () => ({
  schema: 2,
  version: APP_VERSION,
  onboarded: false,
  visitor: { name: "" },
  nodo: { linked: false, id: null, linkedAt: null, simulated: true },
  sharing: { enabled: false, explora: false, crea: false, humana: false, natura: false, tu: false },
  completions: {},         // { [attractionId]: { zone, firstAt, lastAt, count, via } }
  records: [],             // { id, zone, attraction, answer: { label, energy, word }, ts }
  huella: null,
  decides: { runs: [], endings: [] },
  turns: [],               // { id, attraction, zone, reservedAt, slotAt, status, closedAt, scale }
  favorites: [],           // ids de atracciones
  prefs: { accentMode: "adaptive", manualAccent: "#7B6BFF" },
  accent: { current: "#7B6BFF", history: [] }, // history: { color, source, ts }
  progress: { unlockedAt: null, celebrated: false },
  nucleo: { generations: 0, lastAt: null, last: null }, // last: { interp, at, thumb } · obra más reciente (solo datos autorizados)
  expo: { enabled: false },
  demo: { presenter: false },   // modalidad explícita del presentador (atajos de demostración)
  eco: { history: [] },
  ramen: { cart: {}, orders: [] }, // pedidos SIMULADOS: { id, items:[{id,name,price,qty}], total, at, nodo }
  reminders: [],           // recordatorios internos de espectáculos: { show, time, at }
});

/* ------------------------------------------------------------- Migración */
function migrateFromV1(old) {
  const s = defaults();
  s.onboarded = !!old.onboarded;
  s.visitor = { name: old.visitor?.name || "" };
  if (old.nodo?.linked) s.nodo = { linked: true, id: old.nodo.id, linkedAt: old.nodo.linkedAt, simulated: true };
  s.records = Array.isArray(old.records) ? old.records : [];
  s.huella = old.huella || null;
  s.decides = { runs: old.decides?.runs || [], endings: old.decides?.endings || [] };
  // En V0.1 cada registro implicaba haber vivido la atracción.
  for (const r of s.records) {
    s.completions[r.attraction] = { zone: r.zone, firstAt: r.ts, lastAt: r.ts, count: 1, via: "migración" };
  }
  if (s.huella) s.completions["tu-huella"] = { zone: "tu", firstAt: s.huella.createdAt || Date.now(), lastAt: s.huella.createdAt || Date.now(), count: 1, via: "migración" };
  if (s.decides.runs.length) {
    const t = s.decides.runs[0].ts || Date.now();
    s.completions["tu-decides"] = { zone: "tu", firstAt: t, lastAt: t, count: s.decides.runs.length, via: "migración" };
  }
  // La autorización para El Núcleo debe darse de nuevo de forma explícita.
  s.sharing = defaults().sharing;
  s.nucleo = { generations: old.nucleo?.generations || 0, lastAt: old.nucleo?.lastAt || null };
  s.migratedFrom = "v0.1";
  return s;
}

function merge(base, saved) {
  const out = { ...base, ...saved };
  for (const k of ["visitor", "nodo", "sharing", "decides", "prefs", "accent", "progress", "nucleo", "expo", "demo", "eco", "ramen"]) {
    out[k] = { ...base[k], ...(saved?.[k] || {}) };
  }
  if (!out.completions || typeof out.completions !== "object") out.completions = {};
  for (const k of ["records", "turns", "favorites", "reminders"]) if (!Array.isArray(out[k])) out[k] = [];
  if (!out.ramen.cart || typeof out.ramen.cart !== "object" || Array.isArray(out.ramen.cart)) out.ramen.cart = {};
  if (!Array.isArray(out.ramen.orders)) out.ramen.orders = [];
  return out;
}

const OWN_KEY = /^synapse\./;   // prefijo de todas las claves de la app (estado, versiones anteriores y ajustes)
function safeArea(name) { try { return window[name] || null; } catch (_) { return null; } }
function safeGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }

function load() {
  const raw = safeGet(STORAGE_KEY);
  if (raw) { try { return merge(defaults(), JSON.parse(raw)); } catch (_) { /* dañado */ } }
  for (const k of LEGACY_KEYS) {
    const legacy = safeGet(k);
    if (legacy) { try { return migrateFromV1(JSON.parse(legacy)); } catch (_) { /* ignorar */ } }
  }
  return defaults();
}

let state = load();
const subs = new Set();
function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* sin almacenamiento */ } }
function emit() { subs.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } }); }
persist();

export const store = {
  get: () => state,
  update(fn) { fn(state); persist(); emit(); },
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  reset() { state = defaults(); persist(); emit(); },
  /** Reinicio completo: elimina TODAS las claves «synapse.*» (incluidas versiones anteriores) y solo esas. */
  wipeAll() {
    for (const area of [safeArea("localStorage"), safeArea("sessionStorage")]) {
      if (!area) continue;
      const keys = [];
      for (let i = 0; i < area.length; i++) { const k = area.key(i); if (k && OWN_KEY.test(k)) keys.push(k); }
      keys.forEach((k) => { try { area.removeItem(k); } catch (_) { /* nada */ } });
    }
    state = defaults(); persist(); emit();
  },
  export() { return JSON.stringify(state, null, 2); },
};

export const uid = (p = "r") => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* -------------------------------------------- Decisiones guardadas (local) */
export function getRecord(attractionId) { return state.records.find((r) => r.attraction === attractionId) || null; }

export function saveRecord(zone, attraction, answer) {
  store.update((s) => {
    s.records = s.records.filter((r) => r.attraction !== attraction);
    s.records.push({ id: uid(), zone, attraction, answer, ts: Date.now() });
  });
}
export function removeRecord(id) { store.update((s) => { s.records = s.records.filter((r) => r.id !== id); }); }

export function toggleFavorite(id) {
  let on = false;
  store.update((s) => {
    on = !s.favorites.includes(id);
    s.favorites = on ? [...s.favorites, id] : s.favorites.filter((f) => f !== id);
  });
  return on;
}

/** Datos que el visitante AUTORIZÓ para Tu Reflejo. */
export function sharedData() {
  const sh = state.sharing;
  if (!sh.enabled) return { records: [], huella: null, decides: null, zones: [], authorized: false };
  const records = state.records.filter((r) => sh[r.zone]);
  const huella = sh.tu ? state.huella : null;
  const decides = sh.tu ? state.decides.runs[state.decides.runs.length - 1] || null : null;
  const zones = new Set(records.map((r) => r.zone));
  if (huella || decides) zones.add("tu");
  return { records, huella, decides, zones: [...zones], authorized: records.length > 0 || !!huella || !!decides };
}

export function makeNodoId() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (n) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join("");
  return `SYN-${pick(4)}-${pick(2)}`;
}
