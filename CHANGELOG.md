# Changelog — SYNAPSE APP

## [0.4.0] — SYNAPSE APP V0.4 · Integración final del parque · 2026-12-08

Orden 003B. Completa el contenido del parque sin rediseñar la app. Se conservan SYNAPSE WHITE, la navegación de cinco pestañas, los logotipos, los colores de zona, el Nodo, el mapa, los turnos, la personalización, Tu Huella, Tú Decides, Tu Reflejo, Identidad viva y la privacidad. **Los motores de `js/art/` no se modificaron**: la prueba V19 lo confirma por SHA-1 contra la V0.3.

### Recursos
- Se integraron los 17 archivos del paquete V04 en `assets/img/` (restaurante, CACHÉ, gastronomía, publicidad). Se copiaron sin recodificar, con dimensiones reservadas en el HTML y carga diferida.
- La **fachada alternativa** queda fuera de la app hasta que se confirme, en `recursos-pendientes/` del paquete completo.
- **Avatar de ECO**: recorte cuadrado proporcional del poster oficial 04. Sustituye al avatar provisional dibujado con CSS y no deforma al personaje (procedimiento en PENDING_ASSETS.md).
- Contenido centralizado en **`js/data/commerce.js`**: imágenes, menú, RUIDO, EL HUECO, CACHÉ, campañas, espectáculos y servicios del mapa.

### Inicio
- Se mantiene la jerarquía: saludo, Nodo, recomendación protagonista, turnos y progreso de El Núcleo.
- Nueva sección «El parque»:
  - accesos a las cinco zonas;
  - accesos rápidos a Mapa, Atracciones, Comer y CACHÉ;
  - «Más del parque», plegado al inicio, con Mis turnos, Espectáculos y Todos los servicios.
- Nueva sección secundaria **«Descubre SYNAPSE»** con las siete campañas.

### Gastronomía
- `#/gastronomia` presenta solo los tres conceptos confirmados: **RAMEN | 縁**, **RUIDO** y **EL HUECO**.
- **RAMEN | 縁**:
  - render exterior como imagen protagonista y galería de barra y comedor;
  - identidad blanco, carbón y violeta (#564495, tomado del menú original);
  - frase oficial y accesos a «Explorar menú interactivo» y «Ver menú original».
- **Menú original**:
  - visor a pantalla completa con doble toque, pellizco, rueda y botones para ampliar;
  - en móvil empieza por los dos recortes verticales y después muestra el menú completo;
  - el «atrás» del teléfono lo cierra.
- **Menú interactivo**: nombres, notas, descripciones y precios exactos, en MXN. Tonkotsu aparece destacado como «De la casa» y «El más pedido», con su imagen promocional.
- **Carrito y pedidos simulados**:
  - permite añadir, cambiar cantidades, eliminar, y ver subtotal y total;
  - la confirmación genera un identificador local `EN-XXXX` y menciona el Nodo si está vinculado;
  - el aviso dice claramente que no se realizó ningún cobro ni pedido real;
  - todo persiste al recargar y se consulta en Perfil → Tus pedidos.
- **RUIDO**: carrito y campaña, con las categorías visibles en el poster (snacks, bebidas frías, helado). No muestra nombres comerciales, precios ni disponibilidad.
- **EL HUECO**: ficha con el poster como protagonista, sin precio, ingredientes ni mensajes de contenido pendiente.

### CACHÉ STORE
- Tres renders oficiales en una composición editorial.
- **«Las colecciones»**: EXPLORA, CREA, HUMANA, NATURA y TÚ, con sus colores oficiales. Cada una muestra su estantería del render interior, encuadrada por CSS sin duplicar el archivo, y abre una ficha.
- Catálogo `CACHE.products` listo y vacío: no hay fotos, precios ni inventario inventados.
- **«Tus recuerdos digitales»** (gratis):
  - **Tu Huella**: miniatura vectorial ligera, o acceso a la experiencia si aún no existe.
  - **Tu Reflejo**: miniatura estática de la obra real, o su progreso y la condición de desbloqueo si sigue bloqueado.
  - Las obras se abren y exportan en 1080 × 1350 con el motor existente, que solo corre mientras el visor está abierto.
  - No hay motores WebGL dentro de las tarjetas.

### Campañas
- Sistema modular con los **siete posters**, cada uno con un destino funcional:
  - 01 → Tu Huella
  - 02 → RAMEN
  - 03 → RUIDO
  - 04 → ECO
  - 05 → EL HUECO
  - 06 → Mapa
  - 07 → Atracciones y turnos
- Carrusel con gestos (scroll-snap), carga diferida e indicadores discretos.
- Vista del poster completo sin recortes ni deformación, abierta solo cuando el visitante la pide.

### ECO
- Avatar del personaje oficial y presentación con su poster («Conoce a ECO»).
- Nuevas respuestas, con accesos funcionales y solo con datos locales:
  - ¿Dónde puedo comer?
  - ¿Qué cuesta un ramen?
  - ¿Qué platillo me recomiendas?
  - ¿Dónde compro souvenirs?
  - ¿Qué es CACHÉ?
  - ¿Qué es EL HUECO?
  - ¿Qué puedo hacer mientras espero?
  - ¿Cómo consigo mi recuerdo digital?

### Espectáculos y mapa
- Espectáculos:
  - presentación discreta, sin funciones, horarios, imágenes ni botones inventados;
  - estructura lista para imagen, nombre, descripción, horarios, ubicación y recordatorios internos (`js/core/reminders.js`).
- Mapa:
  - nuevo filtro **«Servicios»** con restaurante, puntos de comida, CACHÉ y sanitarios;
  - todos aparecen como «Ubicación por confirmar» y sus marcadores siguen desactivados hasta tener coordenadas confirmadas;
  - las coordenadas canon de V0.3 no cambian.
- El acceso de HUMANA ahora se llama **«El Túnel»**.

### Exposición, privacidad y persistencia
- El atajo «3 experiencias en 2 zonas» **ya no es público**. Solo aparece en la modalidad del presentador (`?presentador=1`), que es una herramienta de demostración y no un mecanismo de seguridad.
- La ventana de los turnos acelerados pasó de 15 s a **10 minutos reales** (`EXPO.windowRealMinutes`).
- «Borrar mis datos» elimina **todas** las claves `synapse.*`, incluidas las de versiones anteriores, y no toca las de otras apps.
- Migración: los estados de V0.3 reciben los campos nuevos (`ramen`, `demo`, `reminders`, `nucleo.last`) sin perder datos.
- Tu Reflejo guarda su última interpretación (solo con datos autorizados) y una miniatura para CACHÉ. El Reflejo abstracto mantiene su paleta neutra.

### Limpieza
- Se retiraron `js/engine/nucleo-art.js` y `js/engine/living.js`: ya no se usaban desde V0.3 y se conservan en `versions/v0.3/`.
- El registro `services.*` de `assets.js` se sustituyó por los recursos oficiales. «Souvenirs» se integró en CACHÉ STORE y las rutas antiguas `/servicios/:id` redirigen.

## [0.3.0] — SYNAPSE APP V0.3 ART · 2026-12-06

Orden 003A: rediseño del motor de arte generativo. El resto de la interfaz no cambia.
La V0.2 queda como respaldo en `versions/v0.2/`; la V0.1 sigue en `versions/v0.1/`.

### Nueva tecnología
- **Three.js r170 local** (`assets/vendor/three/`, licencia MIT) con import map. No usa CDN. Se carga solo cuando una obra lo necesita.
- Nuevo módulo `js/art/`:
  - shaders GLSL propios: ruido simplex, cristal esmerilado con fresnel, iridiscencia, contornos topográficos y tejidos con líneas finas;
  - escenario WebGL compartido con perfiles gráficos y gestos táctiles;
  - alternativas Canvas 2D y SVG.
- **Perfiles gráficos** alto, medio, bajo y sin WebGL:
  - el perfil se detecta según núcleos, memoria, pantalla y movimiento reducido;
  - DPR limitado y teselación, cintas y partículas por perfil;
  - un monitor de fps baja la resolución de render si la fluidez cae de 28 fps.
  - Se puede forzar con `?gfx=high|medium|low|none` para pruebas.
- **Gestión de recursos:**
  - las animaciones se pausan fuera de pantalla y con la pestaña oculta;
  - geometrías, materiales y texturas se liberan y se fuerza la pérdida del contexto al salir;
  - se maneja la pérdida y restauración del contexto WebGL;
  - nunca hay dos motores WebGL activos: la esfera 2D de El Núcleo se detiene al abrir Tu Reflejo.

### Tu Huella — escultura digital
- Formas 3D de cristal esmerilado flotando sobre blanco, con:
  - capas topográficas apiladas que van del segundo tono (exterior) al principal (interior);
  - bordes iridiscentes, brillo interior, órbitas con perlas, trayectoria punteada y sombra ambiental.
- **Cuatro familias**, elegidas según las formas:
  - **orgánica** (círculo, onda): superficies fluidas;
  - **geométrica** (triángulo, cuadrado, rombo): facetas, cristal interior y esquirlas;
  - **orbital** (espiral): cintas en nudos tóricos;
  - **experimental**: combinación cuando se mezclan formas de familias distintas.
- Las elecciones controlan parámetros gráficos reales: geometría, simetría, número de capas, amplitud y frecuencia de deformación, velocidad, transparencia, reflectividad, distribución cromática, satélites y orientación. La relación es solo artística.
- **Semilla determinista:**
  - las mismas elecciones dan la misma obra después de recargar (diferencia 0,000);
  - la vista previa interpola los parámetros sin recrear el contexto WebGL;
  - la geometría se reconstruye solo si cambia la estructura.
- Nuevo identificador artístico (`N.º XXXX-XX`) y nombre de la familia bajo la obra. Controles para pausar y restablecer la vista. Se puede girar arrastrando con el dedo, con inercia.
- `huellaSVG()` fue reescrita con el mismo lenguaje (capas, curvas de nivel, órbitas). Sirve como alternativa sin WebGL y para las miniaturas de Inicio, Zona y Comparar.

### Tu Reflejo — nebulosa generativa
- La obra se construye con:
  - tejidos de luz: cintas translúcidas con líneas finas y bordes nítidos;
  - un núcleo luminoso de dos tonos y nubes de color que simulan volumen;
  - una red neuronal sutil, órbitas con nodos y partículas que convergen.
- Cada zona autorizada aporta su lenguaje:
  - EXPLORA: ramificaciones;
  - CREA: más cintas y más torsión;
  - HUMANA: láminas ondulantes con pulsación;
  - NATURA: pétalos en ángulo áureo y partículas en filotaxis;
  - TÚ: colores de Tu Huella y caminos.
- **Secuencia cinematográfica** de unos 6,6 s: 01 Convergencia → 02 Transformación → 03 Revelación → 04 Contemplación. Tiene indicador de fases y botón «Omitir», y con movimiento reducido se salta sola. En contemplación la obra se recoloca sobre el panel y se puede girar.
- **Sonido sincronizado** por fase (filtro y volumen). Empieza desactivado.
- **Reflejo abstracto:** paleta neutra fija (`NEUTRAL_PALETTE`) y semilla aleatoria. No usa el acento, el historial ni ninguna decisión privada.
- Los textos de la interpretación ahora describen los lenguajes gráficos de cada zona.

### Identidad viva — esfera personal de cristal
- Esfera de cristal translúcido con borde de luz, reflejo especular, núcleo luminoso y sombra ambiental.
- **Una estructura interior por cada experiencia distinta**, con el lenguaje de su zona:
  - EXPLORA: red;
  - CREA: cinta;
  - HUMANA: anillo de onda;
  - NATURA: forma orgánica;
  - TÚ: cristal.
- Con la visita crecen:
  - capas interiores de color (una cada 3 experiencias);
  - partículas por cada decisión guardada;
  - una órbita por zona visitada;
  - el tamaño del núcleo y la variación del movimiento.
- Cambia visiblemente con cada experiencia aunque el acento no cambie. Tiene botón para restablecer la vista.

### Exportación
- Nueva pieza coleccionable de **1080 × 1350**:
  - fondo blanco ligeramente iridiscente;
  - la obra renderizada en el **estado exacto** del momento, a 1080 px;
  - nombre de la experiencia, subtítulo, `N.º` y logotipo discreto.
- No incluye botones ni ninguna parte de la interfaz.

### Sin cambios funcionales
- Navegación, turnos, mapa, Nodo, ECO, personalización, privacidad, desbloqueo y persistencia se mantienen. La regresión de la V0.2 pasa 20/20.
- `js/engine/nucleo-art.js` y `js/engine/living.js` quedan como referencia. Ya no se usan: los sustituyen `js/art/reflejo3d.js` e `js/art/identity3d.js`.

## [0.2.0] — SYNAPSE WHITE · 2026-12-06

Orden Correctiva 002 + Anexo técnico (auditoría de V0.1), aplicados como una sola orden.
La V0.1 completa se conserva como respaldo en `versions/v0.1/`.

### Dirección visual
- Estética oscura sustituida por **SYNAPSE WHITE**: fondos #F5F5F7/#FFFFFF, superficies #E8E8ED, texto #1D1D1F/#6E6E73, cristal blanco esmerilado, sombras suaves.
- Reescritos **todos** los estilos (`tokens`, `base`, `components`, `screens`, `experiences`): se eliminaron los colores oscuros escritos directamente en hojas de estilo y en los motores generativos.
- `theme-color`, `color-scheme`, barra de estado de iOS y `manifest.webmanifest` actualizados a claro.
- Nuevos logotipos para fondo blanco (`logo-synapse.webp`, `wordmark.webp`, `isotipo.webp`) generados a partir de los originales negros **conservando el punto violeta original** (sin invertir la imagen). Iconos de app regenerados.
- JetBrains Mono reservada para datos, horas e identificadores. Eliminados los rótulos en mayúsculas monoespaciadas y las palabras en cápsulas inclinadas.
- Iconografía unificada (trazo 1,7) con iconos nuevos: candado, turno, gastronomía, tienda, escenario, CACHÉ, paleta, presentación, favorito.

### UX
- Divulgación progresiva: detalles en hojas inferiores; textos reducidos; una acción protagonista por pantalla.
- **Onboarding en 2 pantallas**: bienvenida (un solo logotipo, animación y botón) → Nodo opcional. Sin nombre ni preferencias obligatorias (el nombre ahora es opcional, en Perfil).
- **Nodo** rediseñado como producto: imagen protagonista sin recortes circulares, estados *Presentación · «Conectando contigo…» · «Ya estás conectado»*, código de demostración, omitir, desvincular y aviso discreto «Vinculación simulada». No solicita permisos reales.
- **Inicio** reconstruido: marca discreta, saludo, estado del Nodo, recomendación protagonista con tiempo de espera, turnos activos, accesos rápidos (Mapa, Turnos, Gastronomía) y progreso hacia El Núcleo (ya no es la primera acción).
- **Barra inferior** flotante de cristal blanco, más baja (60 px), safe areas respetadas y espacio reservado para que nada quede oculto. El Núcleo muestra estado bloqueado (candado) o disponible.
- **Mapa** a pantalla completa con la misma vista cenital canon y la misma distribución; filtros flotantes, zoom/paneo conservados, marcadores con área táctil mínima de 44 px, fichas en hojas de cristal blanco (con «Apartar turno»).
- Al navegar se cierran las hojas abiertas (antes podían quedar sobre la pantalla siguiente).

### Funcionalidad nueva
- **Turnos virtuales** (`js/core/turns.js`): esperas simuladas, apartar, hora asignada, cuenta regresiva, cancelar, simular la experiencia, recomendaciones «Mientras esperas», máximo 3 activos, persistencia con timestamps absolutos. Visibles en Inicio, Perfil y en la nueva pantalla `#/turnos`. Reservar no cuenta como experiencia.
- **Bloqueo narrativo de El Núcleo** (`js/core/progress.js` + `js/config.js`): requiere 3 experiencias distintas en al menos 2 zonas. Validado en la interfaz y dentro de `generate()`. Estado aplicado en Inicio, Mapa, barra inferior y ECO. Transición especial de desbloqueo. Información del edificio siempre disponible.
- **Identidad cromática** (`js/core/accent.js`): modos Adaptativa / Manual / Original; variables CSS globales animadas (`@property`) para botones, iconos activos, progreso, avatar, Nodo, luz ambiental y controles; solo colores oficiales; contraste AA garantizado (texto blanco u oscuro según el color).
- **Identidad viva** (`js/engine/living.js`): la esfera geodésica de Perfil se ilumina con el color de zona de cada experiencia y con las decisiones guardadas.
- **ECO como personaje**: avatar animado con estados (reposo, escucha, pensando, contento), su última frase como voz principal, tarjetas de contexto (turno, sugerencia, Núcleo) y máximo 3 sugerencias. Motor reescrito con clasificación por puntuación: tiempo disponible, comida, turnos, desbloqueo, servicios, privacidad, Nodo, etc.
- **Módulos comerciales** (`js/data/services.js`, `#/servicios`): Gastronomía (restaurantes y menús), CACHÉ, Souvenirs y Espectáculos, con esquema documentado y estados «Muy pronto».
- **Favoritos**, **experiencias vividas** y **modo exposición** (turnos ×60, «vivir 3 experiencias en 2 zonas», reiniciar visita).
- **Registro de recursos pendientes** (`js/data/assets.js`) con marcadores reemplazables.

### Privacidad
- La autorización para Tu Reflejo **empieza desactivada** (antes empezaba activada).
- Separados: completar una experiencia · guardar una decisión localmente · autorizarla para Tu Reflejo.
- Sin autorización, El Núcleo genera un **reflejo abstracto** no personalizado. El desbloqueo no depende del consentimiento.
- Textos de `nucleo-interpret.js` reescritos: describen cómo cada dato se tradujo en color, forma y movimiento; sin atribuir rasgos psicológicos.

### Correcciones
- El Nodo ya no bloquea el registro de experiencias (`requireNodo()` eliminado).
- ECO: «Dónde puedo comer» ya no responde con el mapa; «Tengo 20 minutos libres» ahora se entiende.
- Eliminados datos operativos inventados (duración, público, accesibilidad): ahora figuran como «Por confirmar».

### Datos
- Nuevo esquema de almacenamiento `synapse.app.v02` con migración automática desde `synapse.app.v01` (nombre, Nodo, registros, Tu Huella, Tú Decides). La autorización se reinicia a desactivada.

## [0.1.0] — 2026-12-06
- Primera versión funcional (estética oscura). Conservada en `versions/v0.1/`.
