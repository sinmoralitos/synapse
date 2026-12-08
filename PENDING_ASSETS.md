# Inventario de recursos pendientes — SYNAPSE APP V0.4

En la V0.4 se integraron todos los recursos del paquete **SYNAPSE_RECURSOS_V04** (16 fuentes visuales y `contenido.json`), salvo la fachada alternativa, que sigue pendiente de confirmar.

Los recursos se cambian en dos lugares, sin tocar las pantallas:
- **`js/data/commerce.js`**: gastronomía, CACHÉ, campañas, espectáculos y servicios del mapa.
- **`js/data/assets.js`**: marcadores generales.

## Recursos integrados en la V0.4

| Recurso | Ruta en la app | Uso |
|---|---|---|
| Exterior de RAMEN \| 縁 | `assets/img/restaurante/exterior-principal.webp` | Imagen protagonista del restaurante y tarjeta de Gastronomía |
| Barra y comedor | `assets/img/restaurante/barra.webp`, `comedor.webp` | Galería «El espacio» |
| Menú original | `assets/img/restaurante/menu-original.webp` | Visor a pantalla completa, ampliable (en pantallas anchas) |
| Recortes verticales del menú | `assets/img/restaurante/menu-carta-movil.webp`, `menu-tonkotsu-movil.webp` | Visor en móvil, Tonkotsu destacado en el menú interactivo |
| Carrito RUIDO | `assets/img/gastronomia/carrito.webp` | Ficha de RUIDO y Gastronomía |
| Renders de CACHÉ | `assets/img/cache/exterior.webp`, `colecciones.webp`, `exhibicion.webp` | Pantalla CACHÉ STORE. Cada colección muestra su estantería del render interior, encuadrada por CSS sin crear archivos nuevos |
| Siete posters | `assets/img/publicidad/01…07-*.webp` | «Descubre SYNAPSE», fichas de RUIDO y EL HUECO, presentación de ECO |
| Avatar de ECO (derivado) | `assets/img/eco/eco-personaje.webp` | Ver el procedimiento más abajo |

Los 17 archivos del paquete se copiaron **sin recodificar**: la prueba V01 confirma que su SHA-1 coincide con el original. No se cambió su iluminación, saturación, color ni composición.

### Procedimiento del avatar de ECO

1. Fuente: `publicidad/04-eco.webp` (1114 × 1440).
2. Se tomó un recorte cuadrado de 810 × 810 px, en el rectángulo (155, 245) – (965, 1055), centrado en el personaje: los dos cuerpos negros orgánicos y la esfera violeta central.
3. Se escaló de forma **proporcional** a 512 × 512 (Lanczos) y se guardó como WebP con calidad 90.
4. No se deformó ni retocó el personaje. Se conserva el fondo del poster.

En la pantalla de ECO, al tocar el avatar o «Conoce a ECO» se abre el poster completo como presentación del personaje.

## Pendientes

| Recurso o dato | Dónde se integra | Estado en la V0.4 |
|---|---|---|
| **Fachada alternativa del restaurante** | `recursos-pendientes/fachada-alternativa-por-confirmar.webp` (solo en el paquete completo, fuera de `assets/`) | **No se publica** hasta confirmar si pertenece a RAMEN \| 縁 o a otro edificio. Para añadirla, cópiala a `assets/img/restaurante/` y agrega su clave a `RAMEN.gallery`. |
| Avatar aislado oficial de ECO (PNG o WebP transparente) | `js/data/assets.js` → `eco.avatar` | Se usa el recorte derivado del poster. |
| Precios y variantes de RUIDO | `js/data/commerce.js` → `RUIDO.offer` | Solo se muestran las categorías visibles en la campaña (snacks, bebidas frías y helado), sin nombres ni precios. |
| Precio, ingredientes y variantes de EL HUECO | `js/data/commerce.js` → `EL_HUECO` | La ficha muestra solo el poster, el nombre y la frase oficial. |
| Fotos, nombres y precios de souvenirs físicos | `js/data/commerce.js` → `CACHE.products` (el esquema está en el archivo) | Catálogo vacío. Cada producto que se añada aparece automáticamente en su colección. |
| Cartelera, horarios e imagen de los espectáculos | `js/data/commerce.js` → `SHOWS` (esquema en el archivo) | Hoy se ve una presentación discreta. Con datos, se muestran imagen, descripción, ubicación, horarios y recordatorios internos. |
| Ubicaciones de restaurante, puntos de comida, CACHÉ y sanitarios | `js/data/commerce.js` → `MAP_SERVICES[].map` + `confirmed: true` | Marcadores desactivados. El filtro «Servicios» del mapa los lista como «Ubicación por confirmar». |
| Render oficial del Nodo en alta resolución | `js/data/assets.js` → `nodo.product` | Recorte provisional de la V0.1. |
| Renders de Tu Huella, Tú Decides, zona TÚ e interior de El Núcleo | `js/data/assets.js` | Se usan composiciones generativas de la app. |
| Duración, público, accesibilidad y esperas reales de las atracciones | `js/data/park.js` y `js/config.js` → `TURNS.baseWait` | Las esperas siguen **simuladas** y marcadas como tales. |
| Horarios del parque, boletos y precios de entrada | — | Si se le pregunta, ECO responde que se publicarán. |

## Nombres resueltos

- Acceso a HUMANA: ahora es **«El Túnel»**, como pide la Orden 003B. La imagen sigue en `assets/img/zones/acceso-puerta.webp`; solo cambió el nombre del archivo de datos.
- Acceso a NATURA: la app usa «Umbral», como en V0.3. En la lámina dice «Sin puerta».
