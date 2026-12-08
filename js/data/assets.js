// Registro de recursos gráficos pendientes (placeholders reemplazables).
// Para integrar un recurso: coloca el archivo en la ruta indicada y cambia `src: null` por esa ruta.
// Mientras `src` sea null, la app dibuja un marcador neutro con la etiqueta «Imagen pendiente».

export const PENDING = {
  "eco.avatar":            { src: "assets/img/eco/eco-personaje.webp", path: "assets/img/eco/eco-personaje.webp", label: "Personaje ECO (recorte derivado del poster oficial 04; avatar aislado oficial pendiente)" },
  "nodo.product":          { src: "assets/img/brand/nodo-producto.webp", path: "assets/img/brand/nodo-producto.webp", label: "Render oficial del Nodo en alta resolución (actual: recorte provisional)" },
  "attraction.tu-huella":  { src: null, path: "assets/img/attractions/tu-huella.webp", label: "Render de Tu Huella" },
  "attraction.tu-decides": { src: null, path: "assets/img/attractions/tu-decides.webp", label: "Render de Tú Decides" },
  "nucleo.interior":       { src: null, path: "assets/img/nucleo/interior.webp", label: "Interior de El Núcleo" },
  "zone.tu":               { src: null, path: "assets/img/zones/tu.webp", label: "Imagen de la zona TÚ" },
  // V0.4: gastronomía, CACHÉ y campañas usan los recursos oficiales registrados en js/data/commerce.js.
  "services.espectaculos": { src: null, path: "assets/img/espectaculos/*.webp", label: "Render o cartelera de espectáculos" },
};

export const assetSrc = (key) => PENDING[key]?.src || null;

/** HTML de imagen o marcador pendiente. */
export function assetImg(key, alt = "", cls = "") {
  const src = assetSrc(key);
  if (src) return `<img class="${cls}" src="${src}" alt="${alt}" loading="lazy" />`;
  const label = PENDING[key]?.label || "Recurso";
  return `<div class="pending ${cls}" role="img" aria-label="${alt || label}: imagen pendiente"><span>Imagen pendiente</span></div>`;
}
