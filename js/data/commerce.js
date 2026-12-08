// SYNAPSE APP V0.4 · Contenido comercial centralizado.
// Fuente: SYNAPSE_RECURSOS_V04 (contenido.json + renders + posters). Ningún dato de esta tabla es inventado:
// lo que no venía en el paquete se deja vacío (null / []) y la interfaz lo omite con elegancia.
// Todos los importes están en MXN y toda compra es SIMULADA (no hay pagos reales).

const IMG = "assets/img/";

/** Imágenes con dimensiones reales (se reservan en el HTML para evitar saltos de diseño). */
export const IMAGES = {
  "ramen.exterior": { src: IMG + "restaurante/exterior-principal.webp", w: 1920, h: 1080, alt: "Exterior del restaurante RAMEN | 縁" },
  "ramen.barra": { src: IMG + "restaurante/barra.webp", w: 1920, h: 1080, alt: "Barra del restaurante RAMEN | 縁" },
  "ramen.comedor": { src: IMG + "restaurante/comedor.webp", w: 1920, h: 1080, alt: "Comedor del restaurante RAMEN | 縁" },
  "ramen.menu": { src: IMG + "restaurante/menu-original.webp", w: 2048, h: 1323, alt: "Menú original de RAMEN | 縁" },
  "ramen.menu.carta": { src: IMG + "restaurante/menu-carta-movil.webp", w: 983, h: 1323, alt: "Menú de RAMEN | 縁, carta completa" },
  "ramen.menu.tonkotsu": { src: IMG + "restaurante/menu-tonkotsu-movil.webp", w: 1065, h: 1323, alt: "Menú de RAMEN | 縁, Tonkotsu, el más pedido" },
  "ruido.carrito": { src: IMG + "gastronomia/carrito.webp", w: 1448, h: 1086, alt: "Carrito gastronómico RUIDO" },
  "cache.exterior": { src: IMG + "cache/exterior.webp", w: 1920, h: 1080, alt: "Exterior de CACHÉ STORE" },
  "cache.colecciones": { src: IMG + "cache/colecciones.webp", w: 1920, h: 1080, alt: "Interior de CACHÉ con las cinco colecciones cromáticas" },
  "cache.exhibicion": { src: IMG + "cache/exhibicion.webp", w: 1920, h: 1080, alt: "Mesa de exhibición de CACHÉ" },
  "eco.poster": { src: IMG + "publicidad/04-eco.webp", w: 1114, h: 1440, alt: "ECO, el asistente de SYNAPSE" },
};

/** <img> con dimensiones reservadas y carga diferida. */
export function pic(key, { cls = "", eager = false, alt } = {}) {
  const im = IMAGES[key];
  if (!im) return "";
  return `<img class="${cls}" src="${im.src}" width="${im.w}" height="${im.h}" alt="${(alt ?? im.alt).replace(/"/g, "&quot;")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;
}

/* ------------------------------------------------------------ Gastronomía */
export const RAMEN = {
  id: "ramen",
  name: "RAMEN | 縁",
  wordmark: { latin: "RAMEN", kanji: "縁" },
  subtitle: "Japanese Ramen Bar",
  tagline: "Hay mundos que se comen. Descubre uno nuevo.",
  currency: "MXN",
  hero: "ramen.exterior",
  gallery: ["ramen.barra", "ramen.comedor"],
  // Nota: la fachada alternativa está POR CONFIRMAR y no se publica (ver recursos-pendientes/ y PENDING_ASSETS.md).
  menuOriginal: "ramen.menu",
  menuMobile: ["ramen.menu.carta", "ramen.menu.tonkotsu"],
  featured: "tonkotsu",         // «De la casa» y «El más pedido» en el menú original
  featuredImage: "ramen.menu.tonkotsu",
  menu: [
    {
      id: "ramen", section: "Ramen", items: [
        { id: "tonkotsu", name: "Tonkotsu", price: 249, note: "Cremoso e intenso", description: "Caldo de cerdo, chashu, huevo y cebollín.", badges: ["De la casa", "El más pedido"] },
        { id: "shoyu", name: "Shoyu", price: 219, note: "Clásico y equilibrado", description: "Caldo de soya, pollo, huevo y nori." },
        { id: "miso", name: "Miso", price: 239, note: "Ligeramente picante", description: "Miso, cerdo, maíz, huevo y cebollín." },
        { id: "shio-vegetal", name: "Shio vegetal", price: 199, note: "Ligero y delicado", description: "Caldo vegetal, tofu, hongos y verduras." },
      ],
    },
    {
      id: "acompanar", section: "Para acompañar", items: [
        { id: "gyozas", name: "Gyozas", price: 89, description: "5 piezas" },
        { id: "edamames", name: "Edamames", price: 59 },
      ],
    },
    {
      id: "beber", section: "Para beber", items: [
        { id: "ramune", name: "Ramune", price: 65 },
        { id: "te-verde-frio", name: "Té verde frío", price: 45 },
        { id: "agua-natural", name: "Agua natural", price: 30 },
      ],
    },
  ],
  orders: { maxQty: 20, prefix: "EN" },
};

export const MENU_ITEMS = Object.fromEntries(RAMEN.menu.flatMap((s) => s.items.map((it) => [it.id, { ...it, section: s.section }])));

export const RUIDO = {
  id: "ruido",
  name: "RUIDO",
  kind: "Carrito gastronómico",
  tagline: "Una pausa en el sistema.",
  summary: "Una parada rápida durante el recorrido.",
  hero: "ruido.carrito",
  poster: "03",
  // Lo que se ve en la campaña. Sin nombres comerciales, precios ni disponibilidad: no están confirmados.
  offer: [
    { id: "snack", label: "Snacks" },
    { id: "bebida", label: "Bebidas frías" },
    { id: "helado", label: "Helado" },
  ],
};

export const EL_HUECO = {
  id: "el-hueco",
  name: "EL HUECO",
  kind: "Postre oficial del parque",
  tagline: "Un hueco a otro mundo.",
  poster: "05",
};

/** Establecimientos confirmados por los recursos V0.4 (orden de presentación). */
export const FOOD_PLACES = [
  { id: "ramen", name: RAMEN.name, kind: "Restaurante", line: RAMEN.subtitle, tagline: RAMEN.tagline, image: "ramen.exterior", href: "#/gastronomia/ramen" },
  { id: "ruido", name: RUIDO.name, kind: RUIDO.kind, line: RUIDO.summary, tagline: RUIDO.tagline, image: "ruido.carrito", href: "#/gastronomia/ruido" },
  { id: "el-hueco", name: EL_HUECO.name, kind: EL_HUECO.kind, line: "", tagline: EL_HUECO.tagline, poster: "05", href: "#/gastronomia/el-hueco" },
];

/* ------------------------------------------------------------ CACHÉ STORE */
export const CACHE = {
  id: "cache",
  name: "CACHÉ",
  full: "CACHÉ STORE",
  role: "La tienda oficial de recuerdos de SYNAPSE.",
  hero: "cache.exterior",
  interior: "cache.colecciones",
  detail: "cache.exhibicion",
  // Cada colección es una estantería del render interior (posición horizontal en % del render, de 0 a 100).
  collections: [
    { id: "explora", name: "EXPLORA", color: "#4DD9E6", focus: 12.4 },
    { id: "crea", name: "CREA", color: "#F2A65A", focus: 31.0 },
    { id: "humana", name: "HUMANA", color: "#E8607A", focus: 50.0 },
    { id: "natura", name: "NATURA", color: "#7FD69B", focus: 69.0 },
    { id: "tu", name: "TÚ", color: "#7B6BFF", focus: 87.8 },
  ],
  /**
   * Catálogo de productos físicos — VACÍO hasta recibir fotografías y precios oficiales.
   * Esquema: { id, collection: "explora|crea|humana|natura|tu", name, image: {src,w,h}, price: number|null, description }
   * Al añadir elementos aquí aparecen automáticamente en la colección correspondiente sin tocar la pantalla.
   */
  products: [],
};

/* ---------------------------------------------------------------- Campañas */
/**
 * Sistema modular de campañas. Cada poster tiene un destino funcional.
 * dest: ruta interna (hash) · cta: texto del acceso.
 */
export const CAMPAIGNS = [
  { id: "01", asset: "publicidad/01-identidad.webp", title: "No existe solo una versión de ti", cta: "Crear Tu Huella", dest: "/huella", ctaDone: "Ver Tu Huella" },
  { id: "02", asset: "publicidad/02-ramen.webp", title: "Hay mundos que se comen. Descubre uno nuevo.", cta: "Ir a RAMEN | 縁", dest: "/gastronomia/ramen" },
  { id: "03", asset: "publicidad/03-ruido.webp", title: "Una pausa en el sistema.", cta: "Conocer RUIDO", dest: "/gastronomia/ruido" },
  { id: "04", asset: "publicidad/04-eco.webp", title: "ECO", cta: "Hablar con ECO", dest: "/eco" },
  { id: "05", asset: "publicidad/05-el-hueco.webp", title: "Un hueco a otro mundo.", cta: "Ver EL HUECO", dest: "/gastronomia/el-hueco" },
  { id: "06", asset: "publicidad/06-zonas.webp", title: "Cinco zonas. Infinitas perspectivas.", cta: "Abrir el mapa", dest: "/mapa" },
  { id: "07", asset: "publicidad/07-error-404.webp", title: "Error 404. Aburrimiento no encontrado.", cta: "Ver recomendaciones", dest: "/atracciones" },
].map((c) => ({ ...c, src: IMG + c.asset, w: 1114, h: 1440 }));

export const campaign = (id) => CAMPAIGNS.find((c) => c.id === id) || null;

/* ------------------------------------------------------------ Espectáculos */
/**
 * Cartelera — VACÍA: no hay funciones, horarios ni imágenes confirmadas en el paquete V0.4.
 * Esquema de una función:
 * { id, name, description, image: { src, w, h } | null, location: "texto" | null,
 *   times: ["HH:MM", ...] }   // horarios del día; cada uno admite un recordatorio interno
 */
export const SHOWS = [];

/* ----------------------------------------------------------- Servicios en el mapa */
/**
 * Puntos de servicio del mapa. Ninguna ubicación está confirmada: map = null deja el marcador desactivado.
 * Para activarlo: map: { x: %, y: % } sobre la vista cenital y confirmed: true.
 */
export const MAP_SERVICES = [
  { id: "ramen", kind: "restaurante", name: RAMEN.name, href: "#/gastronomia/ramen", map: null, confirmed: false },
  { id: "ruido", kind: "comida", name: "RUIDO", href: "#/gastronomia/ruido", map: null, confirmed: false },
  { id: "el-hueco", kind: "comida", name: "EL HUECO", href: "#/gastronomia/el-hueco", map: null, confirmed: false },
  { id: "cache", kind: "tienda", name: "CACHÉ STORE", href: "#/cache", map: null, confirmed: false },
  { id: "sanitarios", kind: "sanitarios", name: "Sanitarios", href: null, map: null, confirmed: false },
];
export const MAP_SERVICE_KINDS = { restaurante: "Restaurante", comida: "Puntos de comida", tienda: "CACHÉ", sanitarios: "Sanitarios", otros: "Otros servicios" };

export const money = (n) => `$${Number(n).toLocaleString("es-MX")}`;
