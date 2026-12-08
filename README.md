# SYNAPSE APP · V0.4 — Integración final del parque

Aplicación web móvil del parque temático de inteligencia artificial **SYNAPSE**.
HTML, CSS y JavaScript nativos (módulos ES), sin dependencias ni compilación. Lista para GitHub Pages (raíz o subcarpeta).

> «No vengas a ver el futuro. Ven a que te vea a ti.» · «Entras como dato. Sales como persona.»

- Cambios de esta versión: **[CHANGELOG.md](CHANGELOG.md)**
- Recursos y datos pendientes: **[PENDING_ASSETS.md](PENDING_ASSETS.md)**
- Pruebas ejecutadas y resultados: **[TEST_REPORT.md](TEST_REPORT.md)**
- Respaldos (solo en el paquete completo): **`versions/v0.3/`**, **`versions/v0.2/`** y **`versions/v0.1/`**

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a un repositorio (raíz o `/docs`).
2. **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)` o `/docs`.
3. Abre `https://<usuario>.github.io/<repositorio>/`.

Todas las rutas son relativas y la navegación usa hash (`#/mapa`), así que funciona en subcarpetas sin configuración. `.nojekyll` incluido.

**Probar en local** (los módulos ES no funcionan con doble clic):

```bash
python3 -m http.server 8000   # y abre http://localhost:8000
```

## Pantallas

| Ruta | Pantalla |
|---|---|
| `#/bienvenida` | Bienvenida (1 de 2) |
| `#/nodo` | Tu Nodo: presentación, conexión y confirmación (2 de 2; opcional) |
| `#/inicio` | Saludo, Nodo, recomendación con espera, turnos, progreso de El Núcleo, zonas y accesos («Más del parque»), «Descubre SYNAPSE» |
| `#/mapa` | Mapa cenital a pantalla completa (`?foco=<zona/atracción/acceso>`) |
| `#/zona/:id` · `#/atraccion/:id` | Zona y atracción (turno, simular experiencia, favorito, detalles) |
| `#/turnos` | Turnos activos, esperas actuales, «mientras esperas» |
| `#/atracciones` | Atracciones y turnos ordenados por recomendación |
| `#/gastronomia` | Dónde comer: RAMEN \| 縁, RUIDO, EL HUECO |
| `#/gastronomia/ramen` · `/menu` · `/pedido` | Restaurante, menú interactivo, carrito y pedido simulado |
| `#/pedido/:id` | Confirmación y detalle de un pedido simulado |
| `#/gastronomia/ruido` · `#/gastronomia/el-hueco` | Fichas de RUIDO y EL HUECO |
| `#/cache` | CACHÉ STORE: colecciones y «Tus recuerdos digitales» (`?ver=recuerdos`) |
| `#/espectaculos` | Espectáculos (cartelera pendiente) |
| `#/servicios` | Índice de servicios (las rutas antiguas `/servicios/:id` redirigen) |
| `#/nucleo` | El Núcleo: esfera, progreso, desbloqueo y Tu Reflejo |
| `#/eco` | ECO, el personaje guía |
| `#/perfil` | Identidad viva, color personal, turnos, favoritos, experiencias, privacidad, Nodo, modo exposición (`?panel=privacidad` · `?panel=pedidos`) |
| `#/huella` · `#/decides` | Experiencias de la zona TÚ |

## Reglas de la experiencia (canon)

**En TÚ, tú decides quién eres. En El Núcleo, descubres cómo la inteligencia artificial te interpreta.**

- **Completar** una experiencia (vivirla o simularla) ≠ **guardar** una decisión (respuesta, Huella, recorrido) ≠ **autorizarla** para Tu Reflejo.
- El Núcleo se desbloquea con **3 experiencias distintas en al menos 2 zonas** (`js/config.js → NUCLEO_UNLOCK`). Abrir fichas o apartar turnos no cuenta; repetir tampoco.
- La autorización empieza **desactivada**. Sin datos autorizados, Tu Reflejo es abstracto. El desbloqueo no depende del consentimiento.
- El Nodo es **opcional** y su vinculación es **simulada**.
- Tiempos de espera **simulados**; no hay datos operativos oficiales.

## Arquitectura

```
index.html · manifest.webmanifest · .nojekyll
css/       tokens · base · components · screens · experiences · art · park   (SYNAPSE WHITE)
js/
  config.js              Reglas ajustables: desbloqueo, acento, turnos, modo exposición, almacenamiento
  main.js                Rutas, barra inferior (estado del Núcleo), cierre de hojas al navegar
  core/
    store.js             Estado v2 + migración desde V0.1/V0.3 · borrado completo de las claves synapse.*
    progress.js          Experiencias completadas y elegibilidad de El Núcleo (fuente única)
    turns.js             Turnos virtuales (esperas simuladas, reservas, cuentas regresivas)
    orders.js            Carrito y pedidos SIMULADOS de RAMEN | 縁
    reminders.js         Recordatorios internos de espectáculos (listos para la cartelera)
    accent.js            Identidad cromática (modos, contraste AA, variables CSS)
    router.js · ui.js · dom.js · icons.js
  components/
    unlock.js            Retroalimentación al completar y transición de desbloqueo
    viewer.js            Visor a pantalla completa (menú original, posters): deslizar, pellizcar, doble toque
    campaigns.js         «Descubre SYNAPSE»: carrusel de campañas
    artview.js           Recuerdos digitales: abre y exporta obras ya generadas con el motor existente
  data/
    park.js              Zonas, atracciones, accesos, El Núcleo (contenido canónico)
    decides-story.js     Grafo narrativo de Tú Decides
    commerce.js          Contenido comercial CENTRALIZADO: imágenes, RAMEN (menú), RUIDO, EL HUECO, CACHÉ, campañas, espectáculos, servicios del mapa
    services.js          Índice de servicios y redirecciones de rutas antiguas
    assets.js            Registro de recursos pendientes y marcadores reemplazables
  engine/
    art.js · sphere.js · nucleo-interpret.js · nucleo-sound.js · eco-engine.js
  screens/               Una pantalla por archivo: mount(root, ctx) → cleanup
tests/                   v04.py (integración V0.4) · acceptance.py (regresión funcional) · art.py (motor generativo) · capturas
js/art/                  Motor de arte generativo (V0.3)
assets/vendor/three/     Three.js r170 local
versions/v0.3/ · v0.2/ · v0.1/   Respaldos íntegros (no se incluyen en el paquete de publicación)
```

### Ajustes frecuentes

- Requisitos de desbloqueo: `js/config.js → NUCLEO_UNLOCK`.
- Velocidad del cambio de color adaptativo: `js/config.js → ACCENT_ADAPTIVE`.
- Esperas simuladas y máximo de turnos: `js/config.js → TURNS`.
- Integrar un recurso pendiente: `js/data/assets.js` (ver `PENDING_ASSETS.md`).
- Menú, precios, campañas, colecciones, productos de CACHÉ, cartelera y servicios del mapa: `js/data/commerce.js` (esquemas en el propio archivo).
- Ventana para presentarse a un turno en modo exposición: `js/config.js → EXPO.windowRealMinutes`.

## Motor de arte generativo (V0.3 ART)

| Obra | WebGL (Three.js) | Sin WebGL |
|---|---|---|
| Tu Huella | `js/art/huella3d.js`: escultura de cristal en 4 familias | `js/art/huella-svg.js` (SVG) |
| Tu Reflejo | `js/art/reflejo3d.js`: nebulosa con secuencia de 4 fases | `js/art/fallback2d.js` (Canvas 2D) |
| Identidad viva | `js/art/identity3d.js`: esfera de cristal evolutiva | `js/art/fallback2d.js` (Canvas 2D) |

- Las pantallas usan solo la fachada `js/art/index.js`: `mountHuellaArt`, `mountReflejoArt` y `mountIdentityArt`. La fachada elige el motor.
- Parámetros de Tu Huella: `js/art/huella-params.js`. La semilla es determinista y la relación con las elecciones es solo artística.
- Shaders: `js/art/materials.js` y `js/art/glsl.js`. Escenario, gestos y recursos: `js/art/stage.js`. Perfiles: `js/art/quality.js`.
- Exportación coleccionable: `js/art/export.js`, a 1080 × 1350.
- Para forzar un perfil, añade `?gfx=high`, `medium`, `low` o `none` antes del `#` (por ejemplo `index.html?gfx=none#/huella`).
- Three.js r170 está en `assets/vendor/three/` (MIT) y se declara con un import map en `index.html`. Hace falta Safari 16.4 o posterior y WebGL 2; sin ellos se usa la versión 2D.

## Modo exposición

Pensado para la exposición universitaria: unos 30 espectadores abren la app con un código QR en su propio teléfono. Cada dispositivo guarda su visita de forma **independiente** en su navegador; no hay servidor ni datos compartidos.

- **Perfil → Modo exposición** (público): los turnos llegan 60 veces más rápido (10 min de espera = 10 s). La **ventana para presentarse no se acelera**: son 10 minutos reales (`EXPO.windowRealMinutes`), así el espectador puede seguir la presentación sin perder su turno.
- **Modalidad del presentador** (explícita): abre `index.html?presentador=1` en el teléfono del presentador. En Modo exposición aparece el atajo «Registrar 3 experiencias en 2 zonas», que desbloquea El Núcleo con la lógica real. `?presentador=0` lo desactiva. Es un atajo de demostración, **no** un mecanismo de seguridad: los espectadores no lo ven en la experiencia normal.
- «Reiniciar la visita» borra experiencias, turnos, decisiones, obras y pedidos, y conserva el color y los modos.

## Privacidad

Todo se guarda en el navegador (`localStorage`, clave `synapse.app.v02`). No hay servidor.

- Desde Perfil se puede exportar todo en JSON.
- **«Borrar mis datos»** elimina **todas** las claves que empiezan por `synapse.` en `localStorage` y en `sessionStorage`. Eso incluye `synapse.app.v01` de versiones anteriores, que de otro modo podría volver a importarse, y `synapse.gfx`. Las claves de otras aplicaciones del mismo dominio no se tocan.
- Tu Reflejo guarda la interpretación de la última obra (solo con los datos autorizados) y una miniatura JPEG de 320 px, para poder consultarla en CACHÉ.

## Pedidos simulados

El menú interactivo de RAMEN | 縁 usa exactamente los nombres y precios del menú original, en MXN.

- El carrito permite añadir, cambiar cantidades (máximo 20 por platillo) y eliminar.
- El total es la suma de la carta: no se añaden impuestos, propinas ni descuentos inventados.
- Al confirmar se genera un identificador local `EN-XXXX`. Si el Nodo está vinculado, su identificador enriquece la narrativa de la confirmación.
- La confirmación dice que **no se realizó ningún cobro ni pedido real**. No se piden tarjetas, dinero ni datos bancarios.
- Carrito y pedidos se conservan al recargar y se consultan en Perfil → Tus pedidos.

## Compatibilidad

Safari iOS 16.4+, Chrome/Edge 111+, Firefox 128+ (por `color-mix()` y `@property`; en navegadores sin `@property` el color cambia sin animación). Respeta `prefers-reduced-motion` y las safe areas de iOS.
