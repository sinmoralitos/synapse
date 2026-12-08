// SYNAPSE APP · Configuración central
// Ajusta aquí las reglas de la experiencia sin tocar las pantallas.

export const APP_VERSION = "0.4.0";

/** Requisitos para desbloquear El Núcleo (generación de Tu Reflejo). */
export const NUCLEO_UNLOCK = {
  minExperiences: 3, // experiencias diferentes completadas
  minZones: 2,       // zonas distintas en las que participó
};

/** Color de acento inicial (violeta oficial SYNAPSE). */
export const ACCENT_ORIGINAL = "#7B6BFF";

/** Personalización cromática adaptativa. */
export const ACCENT_ADAPTIVE = {
  historyLimit: 24,     // interacciones cromáticas recordadas
  recencyDecay: 0.82,   // cada interacción anterior pesa un 18 % menos
  originWeight: 1.5,    // peso inicial del violeta SYNAPSE
  originDecay: 0.7,     // el violeta pierde un 30 % de peso con cada interacción
};

/**
 * Turnos virtuales — TODOS LOS DATOS SON SIMULADOS.
 * baseWait: minutos de espera de referencia por atracción. No son datos operativos oficiales.
 */
export const TURNS = {
  maxActive: 3,            // turnos activos simultáneos
  windowMinutes: 15,       // margen para presentarse después de la hora asignada
  slotRoundMinutes: 5,     // la hora asignada se redondea a múltiplos de 5 min
  baseWait: {
    "jardin-de-ideas": 15, mariposa: 8, vector: 35, sinapsis: 25,
    "el-descenso": 20, "sala-de-espera": 12, "jardin-vivo": 10, raices: 14,
  },
};

/** Modo exposición: pensado para presentar la app en vivo. */
export const EXPO = {
  timeScale: 60,          // con el modo activo, 1 minuto de espera dura 1 segundo
  windowRealMinutes: 10,  // la ventana para presentarse NO se acelera: 10 minutos reales (antes eran 15 s)
};

/** Identificador de la clave de almacenamiento (y la de la versión anterior para migrar). */
export const STORAGE_KEY = "synapse.app.v02";
export const LEGACY_KEYS = ["synapse.app.v01"];
