# SYNAPSE APP V0.4 — Informe de pruebas

Todas las pruebas de este informe **se ejecutaron** el 2026-12-08 06:44 con Playwright y Chromium, en una pantalla de iPhone de 390 × 844 a 2× y en una de 320 × 568. La app se sirvió desde una **subcarpeta** (`http://localhost:8768/app/`), igual que en GitHub Pages. El WebGL corrió por software (SwiftShader), porque el servidor de pruebas no tiene GPU.

| Suite | Resultado |
|---|---|
| Integración del parque V0.4 (`tests/v04.py`) | **22/22** |
| Regresión funcional de V0.2/V0.3 (`tests/acceptance.py`) | **20/20** |
| Regresión del motor generativo V0.3 ART (`tests/art.py`) | **15/15** |

## 1. Integración del parque (V0.4)

| ID | Prueba | Resultado | Evidencia |
|---|---|---|---|
| V01 | Integridad de los recursos nuevos (existencia, decodificación, dimensiones, archivos originales sin recodificar) | ✅ | 19 imágenes verificadas, defectuosas=[], idénticas al paquete=True, fachada por confirmar publicada=False |
| V02 | Navegación a cada establecimiento y a CACHÉ desde Inicio | ✅ | {'gastronomia': True, 'ramen': True, 'ruido': True, 'el-hueco': True, 'cache': True} |
| V03 | Menú original a pantalla completa y ampliable (recortes verticales en móvil) | ✅ | móvil=['menu-carta-movil.webp', 'menu-tonkotsu-movil.webp', 'menu-original.webp'], doble toque ×2.50, botón ×1.60, «atrás» cierra=True, ancho=['menu-original.webp'] |
| V04 | Exactitud de nombres, precios y textos del menú (MXN) | ✅ | en pantalla=9 platillos, coinciden=True, datos=True, textos=True, Tonkotsu=['De la casa', 'El más pedido'] |
| V05 | Cálculo del pedido: añadir, modificar cantidades, eliminar, subtotal y total | ✅ | 2×Tonkotsu+1×Gyozas+3×Agua=$677 (esperado 677) → agua 3→2 = $647 (647) → sin gyozas = $558 (558), líneas=2 |
| V06 | Persistencia del carrito y del pedido al recargar | ✅ | carrito tras recarga=$558, pedido EN-Y6P6 guardado=True, visible tras recarga=True, carrito vaciado=True |
| V07 | Confirmación simulada: aviso de que no hubo cobro, identificador local, Nodo opcional, sin datos bancarios | ✅ | aviso sin cobro=True, id=EN-Y6P6 válido=True, campos de pago/datos=0, sin Nodo confirma=True, con Nodo menciona SYN-TEST-42=True |
| V08 | El pedido se consulta desde Perfil | ✅ | pedido EN-544C en la lista=True, abre su detalle=True |
| V09 | CACHÉ STORE: tres renders oficiales, «Las colecciones» con sus colores y catálogo listo sin inventario inventado | ✅ | colecciones=[['EXPLORA', '#4DD9E6'], ['CREA', '#F2A65A'], ['HUMANA', '#E8607A'], ['NATURA', '#7FD69B'], ['TÚ', '#7B6BFF']], renders=['colecciones.webp', 'exhibicion.webp', 'exterior.webp'], ficha HUMANA abre=True, productos inventados=0 |
| V10 | Recuerdos digitales: acceso a Tu Huella, progreso de Tu Reflejo bloqueado y consulta/exportación de obras existentes | ✅ | sin obras: crear Huella + progreso=True; desbloqueado sin reflejo → «Ir a El Núcleo»=True; reflejo guardado con miniatura=True; motores WebGL en tarjetas=0; visor abre obra=True; descarga=tu-reflejo-1AO9-WW.png; recursos liberados=True; Huella abre=True; «atrás» cierra=True |
| V11 | Siete campañas: carrusel con gestos, carga diferida, indicadores, poster completo sin recortes y destino funcional | ✅ | tarjetas=7, diferidas=True, indicador tras deslizar=3.º (True), proporción conservada=True, destinos={'01': True, '02': True, '03': True, '04': True, '05': True, '06': True, '07': True}, CTA 01 con Huella=«Ver Tu Huella» |
| V12 | ECO responde las ocho preguntas nuevas con accesos funcionales (datos y reglas locales) y usa el personaje oficial | ✅ | 8/8 correctas [], precios en la respuesta=True, acceso desde la interfaz=True, avatar=assets/img/eco/eco-personaje.webp, poster=assets/img/publicidad/04-eco.webp |
| V13 | Mapa canon conservado; categoría de servicios sin ubicaciones inventadas; acceso de HUMANA = «El Túnel» | ✅ | coordenadas idénticas a V0.3=True, accesos=['Pórtico', 'Arco', 'Grieta', 'El Túnel', 'Umbral'], marcadores de servicio activos=0, servicios=['ramen', 'ruido', 'el-hueco', 'cache', 'sanitarios'], abre RAMEN=True |
| V14 | El Núcleo se desbloquea con 3 experiencias en 2 zonas vividas desde las fichas | ✅ | experiencias=3, zonas=3, elegible=True, botón generar=1 |
| V15 | El atajo de 3 experiencias no aparece en la experiencia pública; solo en la modalidad explícita del presentador | ✅ | público=0, en otras pantallas=0, con ?presentador=1=1 (funciona=True), con ?presentador=0=0 |
| V16 | Modo exposición: la espera se acelera pero la ventana para presentarse dura 10 minutos reales | ✅ | espera 5 min → 5 s; +1 min=ahora, +9 min=ahora, +11 min=vencido (antes vencía a los 15 s) |
| V17 | «Borrar mis datos» elimina todas las claves de SYNAPSE (incluidas versiones anteriores) y conserva las de otras apps | ✅ | localStorage=['otra-app.datos', 'synapse.app.v02'], sessionStorage=['otra-app.sesion'], tras recargar: nombre='', registros=0, pedidos=0, pantalla=/bienvenida |
| V18 | Migración: un estado de V0.3 se conserva y recibe los campos nuevos | ✅ | nombre=Luis, Huella conservada=libre, ramen={'cart': {}, 'orders': []}, generaciones=2 |
| V19 | Los motores de js/art/ son idénticos a los aprobados en V0.3 | ✅ | 13 archivos comparados, modificados=[] |
| V20 | Navegación desde pantallas pequeñas (320 × 568) sin desbordes y con las acciones alcanzables | ✅ | ancho máximo=320 px [], confirmar alcanzable sobre la barra=True, pedido confirmado=True |
| V21 | Inicio conserva su jerarquía, amplía accesos con divulgación progresiva y mantiene 5 pestañas; Espectáculos sin botones vacíos | ✅ | orden vertical=[80, 20, 157, 530, 717, 775, 951], «Más» oculto al inicio=True, se despliega=True, accesos (zonas, mapa, atracciones, comer, CACHÉ, espectáculos)=True, pestañas=5, botones en Espectáculos=0 |
| V22 | Funciona desde una subcarpeta, sin 404 ni errores en consola | ✅ | base=http://localhost:8768/app/, 404=[], errores=[] |

### Cómo se verificó
- **V01:** los 17 archivos del paquete se compararon por SHA-1 con el original: no hay recodificación. Las 19 imágenes registradas se descargaron y decodificaron, y se comprobaron sus dimensiones reales.
- **V04:** los nombres y precios se leen de la pantalla y de los datos, y se comparan con la transcripción de la Orden 003B.
- **V05:** cuentas comprobadas:
  - 2 × 249 + 89 + 3 × 30 = **677**;
  - con 2 aguas = **647**;
  - sin gyozas = **558**.
- **V11:** en el visor, la proporción de cada poster coincide con la del archivo original (tolerancia del 1 %).
- **V13:** las coordenadas de zonas, atracciones, accesos y El Núcleo se importan de `versions/v0.3/` y se comparan con las actuales.
- **V19:** los 13 archivos de `js/art/` son idénticos byte a byte a los de V0.3.

## 2. Regresión funcional (V0.2/V0.3)

| ID | Prueba | Resultado | Evidencia |
|---|---|---|---|
| T01 | El Núcleo permanece bloqueado con cero registros | ✅ | botón generar=0, generate()=False, overlay=0, pestaña bloqueada=1 |
| T02 | Tres experiencias en una sola zona no desbloquean | ✅ | experiencias=2, zonas=1, elegible=False |
| T03 | Tres experiencias en al menos dos zonas desbloquean | ✅ | experiencias=3, zonas=2, transición=1, pestaña abierta=1 |
| T04 | Repetir una experiencia no incrementa el progreso | ✅ | antes=3, después=3, repeticiones registradas=5 |
| T05 | El consentimiento no condiciona el desbloqueo | ✅ | autorizaciones={'enabled': False, 'explora': False, 'crea': False, 'humana': False, 'natura': False, 'tu': False}, generó=True, título='Reflejo abstracto' |
| T05b | Tu Reflejo usa solo datos autorizados y describe la traducción (sin rasgos psicológicos) | ✅ | título='Reflejo ámbar', líneas=2 |
| T06 | El visitante puede avanzar sin vincular el Nodo | ✅ | nodo vinculado=False, experiencia registrada=True |
| T07 | Los turnos persisten después de recargar | ✅ | activos=1, slotAt conservado=True, tarjeta visible=1 |
| T07b | Apartar un turno no cuenta como experiencia completada | ✅ | experiencias completadas=0 |
| T07c | Cancelar un turno | ✅ | activos tras cancelar=0 |
| T08 | El acento cromático cambia y se conserva | ✅ | inicial=rgb(123, 107, 255), tras 1 experiencia=#7B6BFF, tras 2=#F2A65A, tras recargar=#F2A65A, manual=#4DD9E6, original=#7B6BFF |
| T08b | El cambio adaptativo es progresivo (una sola experiencia no basta) | ✅ | tras 1 experiencia en CREA el acento sigue en #7B6BFF |
| T09 | Contraste suficiente de botones y textos con cualquier acento | ✅ | [color, botón, texto] = [['#7B6BFF', 4.54, 4.85], ['#4DD9E6', 9.92, 4.72], ['#F2A65A', 8.32, 4.75], ['#E8607A', 5.12, 4.63], ['#7FD69B', 9.61, 4.82]] |
| T10 | ECO reconoce solicitudes de tiempo, comida, turnos y desbloqueo | ✅ | 9 consultas correctas |
| T11 | No hay botones inaccesibles detrás de la barra inferior | ✅ | 10 pantallas revisadas al final del desplazamiento |
| T12 | Se conservan Tu Huella, Tú Decides, exportación PNG y Tu Reflejo | ✅ | huella=True, png=data:image/png;base64,, recorridos=1, colores en lienzo=658 |
| T13 | Migración desde V0.1 sin pérdida de datos | ✅ | nombre=Ana, completadas=['mariposa'], registros=1, autorización reiniciada=True |
| T14 | Modo exposición acelera los turnos (×60) | ✅ | espera 5 min → 5 s |
| T15 | Onboarding de dos pantallas, sin nombre ni preferencias obligatorias | ✅ | campos en bienvenida=0, 2.ª pantalla Nodo=True, destino=/inicio |
| T16 | La aplicación funciona desde una subcarpeta (sin 404 ni errores JS) | ✅ | base=http://localhost:8768/app/, 404=[], errores=[] |

## 3. Regresión del motor generativo (V0.3 ART)

| ID | Prueba | Resultado | Evidencia |
|---|---|---|---|
| A01 | Seis configuraciones de Tu Huella generadas con WebGL | ✅ | motor=webgl, familias=['experimental', 'geometrica', 'orbital', 'organica'] |
| A02 | Diferencias geométricas/visuales entre composiciones de Tu Huella | ✅ | diferencia mínima entre pares=21.6 (0–255), familias distintas=4 |
| A03 | Diferencias cromáticas entre composiciones | ✅ | color medio por obra={'organica-violeta': (125, 120, 187), 'geometrica-calida': (183, 134, 82), 'orbital-verde': (119, 167, 135), 'experimental-coral': (172, 107, 132), 'organica-calma': (95, 133, 188), 'geometrica-noche': (120, 117, 125)} |
| A04 | Reproducibilidad de la semilla tras recargar | ✅ | diferencia entre renders idénticos=0.000 |
| A05 | Persistencia de elecciones | ✅ | palabra guardada='forma' |
| A06 | La vista previa reacciona sin recrear el contexto WebGL | ✅ | mismo lienzo tras cambiar color=True, un único lienzo tras mover un control=True |
| A07 | Exportación PNG 1080 × 1350 con la obra | ✅ | tamaño=(1080, 1350), obra presente=True |
| A08 | Seis configuraciones de Tu Reflejo con diferencias reales | ✅ | diferencia mínima entre pares=41.0 |
| A09 | Sin autorización: reflejo abstracto con paleta neutra (ignora acento e historial) | ✅ | abstracto=True, paleta=['#C9CCD6', '#DCD6EA', '#BFD0DC', '#E8E4EE'] |
| A10 | El Núcleo sigue bloqueado sin experiencias | ✅ | generate()=False |
| A11 | Liberación de recursos gráficos al salir de la pantalla | ✅ | escenario liberado=True, lienzos restantes=0 |
| A12 | Identidad viva cambia con cada experiencia distinta | ✅ | cambio entre etapas 0→1→3→6 = [13.8, 17.7, 27.8] |
| A13 | Alternativa Canvas 2D / SVG cuando no hay WebGL | ✅ | motores=['svg', 'canvas', 'canvas'] |
| A14 | Rendimiento medido (WebGL por software en servidor, sin GPU) | ✅ | Tu Huella≈16 fps, Tu Reflejo≈39 fps, perfil=low |
| A15 | Funciona desde subcarpeta sin 404 ni errores JS | ✅ | base=http://localhost:8768/app/, 404=[], errores=[] |

**Comparación píxel a píxel con las capturas de V0.3** (`tests/art-regression-v04.json`, diferencia media en escala de 0 a 255):
- Tu Huella (6 configuraciones) e Identidad viva (4 etapas): **0,000**, es decir, idénticas.
- Tu Reflejo: diferencias entre 0,5 y 1,7, debidas al instante en que se toma la captura.
- Reflejo abstracto: 33. Es lo esperado, porque usa una semilla aleatoria en cada generación.

## 4. Capturas

Están en `tests/v04-captures/`:
- **Inicio:** `inicio`, `inicio-mas`, `inicio-descubre`.
- **Gastronomía y restaurante:**
  - `gastronomia`, `restaurante`, `menu-interactivo`, `menu-con-pedido`, `menu-original`, `menu-original-ampliado`;
  - `carrito`, `confirmacion-pedido`, `confirmacion-con-nodo`, `perfil-pedidos`;
  - `ruido`, `el-hueco`.
- **CACHÉ:** `cache`, `cache-coleccion`, `cache-recuerdos-bloqueados`, `cache-recuerdos`, `recuerdo-reflejo`, `recuerdo-huella`.
- **Campañas:** `campana-poster`.
- **Otras pantallas:** `eco-ramen`, `mapa-servicios`, `espectaculos`, `desbloqueo-nucleo`, `perfil-exposicion-publico`, `perfil-exposicion-presentador`.
- **Pantalla pequeña (320 × 568):** `320-*`.
- **Hoja resumen:** `00-v04-pantallas.png`.

## 5. Pruebas pendientes (no ejecutadas)

- **Teléfonos reales (iPhone con Safari y Android con Chrome)** desde el código QR. Falta comprobar:
  - gestos táctiles reales: pellizco en el visor y deslizamiento del carrusel (aquí se probaron con doble clic, botones y desplazamiento programático);
  - safe areas;
  - el «atrás» del sistema.
- **Sesión simultánea con unas 30 personas.** Cada dispositivo es independiente por diseño, pues no hay servidor. Falta medir la carga real del hosting estático: el paquete de publicación pesa 3,5 MB en total, pero las imágenes se cargan de forma diferida y cada visitante descarga solo lo que abre.
- **Rendimiento WebGL con GPU real:** los fps de A14 son por software.
- **Lectores de pantalla** (VoiceOver y TalkBack): solo se verificaron las etiquetas `aria-*`.
- **Recordatorios de espectáculos:** la lógica existe, pero no hay cartelera confirmada con la que probarla de extremo a extremo.

## Cómo repetir

```bash
python3 -m http.server 8768                       # desde la carpeta que contiene la app
pip install playwright pillow && playwright install chromium
python3 <app>/tests/v04.py http://localhost:8768/<app>/ - <app>/tests/v04-captures [carpeta SYNAPSE_RECURSOS_V04]
python3 <app>/tests/acceptance.py http://localhost:8768/<app>/
python3 <app>/tests/art.py http://localhost:8768/<app>/
```
