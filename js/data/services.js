// Servicios del parque (V0.4): accesos centralizados. El contenido vive en js/data/commerce.js.
// «Souvenirs» se integró en CACHÉ STORE, la tienda oficial de recuerdos.
export const SERVICES = {
  gastronomia: { id: "gastronomia", name: "Gastronomía", short: "RAMEN | 縁 · RUIDO · EL HUECO", href: "#/gastronomia", ico: "food" },
  cache: { id: "cache", name: "CACHÉ STORE", short: "Recuerdos oficiales y digitales", href: "#/cache", ico: "bag" },
  espectaculos: { id: "espectaculos", name: "Espectáculos", short: "Experiencia audiovisual", href: "#/espectaculos", ico: "stage" },
  atracciones: { id: "atracciones", name: "Atracciones y turnos", short: "Recomendadas para ti", href: "#/atracciones", ico: "ticket" },
};
export const SERVICE_ORDER = ["gastronomia", "cache", "espectaculos", "atracciones"];

/** Rutas antiguas (V0.2–V0.3) → nuevas pantallas. */
export const LEGACY_SERVICE_ROUTES = { gastronomia: "/gastronomia", cache: "/cache", souvenirs: "/cache", espectaculos: "/espectaculos" };
