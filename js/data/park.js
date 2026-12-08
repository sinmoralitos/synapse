// Contenido canónico del parque SYNAPSE.
// Los datos operativos (duración, público, accesibilidad, horarios) están pendientes de confirmación oficial
// y NO se incluyen aquí. Ver PENDING_ASSETS.md.
// Fuente: «Redefinición de la zona TÚ y El Núcleo» + láminas de zonas y accesos.
// Las posiciones del mapa (x, y) son porcentajes sobre la vista cenital canon.

const IMG = "assets/img/";

export const SLOGANS = {
  primary: "No vengas a ver el futuro. Ven a que te vea a ti.",
  secondary: "Entras como dato. Sales como persona.",
  principle: "En TÚ, tú decides quién eres. En El Núcleo, descubres cómo la inteligencia artificial te interpreta.",
};

export const ACCESSES = {
  portico: {
    id: "portico", name: "Pórtico", role: "Acceso principal",
    text: "La entrada principal de SYNAPSE. Punto de bienvenida y antesala al recorrido que conecta con El Núcleo y el resto del parque.",
    img: IMG + "zones/acceso-portico.webp", map: { x: 50, y: 88 },
  },
  arco: {
    id: "arco", name: "Arco", role: "Transición hacia EXPLORA", zone: "explora",
    text: "Su forma abierta invita a descubrir. Despierta la curiosidad antes de cruzar.",
    img: IMG + "zones/acceso-arco.webp", map: { x: 31, y: 50 },
  },
  grieta: {
    id: "grieta", name: "Grieta", role: "Transición hacia CREA", zone: "crea",
    text: "Dos volúmenes separados representan la ruptura de los límites.",
    img: IMG + "zones/acceso-grieta.webp", map: { x: 44, y: 29 },
  },
  tunel: {
    id: "tunel", name: "El Túnel", role: "Transición hacia HUMANA", zone: "humana",
    text: "Un acceso profundo que invita a mirar hacia nuestro interior.",
    img: IMG + "zones/acceso-puerta.webp", map: { x: 65, y: 36 },
  },
  umbral: {
    id: "umbral", name: "Umbral", role: "Transición hacia NATURA", zone: "natura",
    text: "Un acceso abierto donde el agua y las formas orgánicas anticipan la conexión entre naturaleza, tecnología y equilibrio.",
    img: IMG + "zones/acceso-umbral.webp", map: { x: 65, y: 63 },
  },
};

export const ZONES = {
  explora: {
    id: "explora", name: "EXPLORA", color: "#4DD9E6", verb: "Descubre",
    concept: "Curiosidad, percepción y aprendizaje",
    intro: "Una zona para mirar el mundo con ojos nuevos: espacios que reaccionan a ti y te enseñan cómo percibe una inteligencia artificial.",
    access: "arco", attractions: ["jardin-de-ideas", "mariposa"], map: { x: 20, y: 43 },
  },
  crea: {
    id: "crea", name: "CREA", color: "#F2A65A", verb: "Imagina",
    concept: "Creatividad, innovación y poder de crear",
    intro: "Donde la imaginación se vuelve movimiento: máquinas, coreografías y energía creativa en estado puro.",
    access: "grieta", attractions: ["vector", "sinapsis"], map: { x: 54, y: 15 },
  },
  humana: {
    id: "humana", name: "HUMANA", color: "#E8607A", verb: "Siente",
    concept: "Emociones, conciencia e incertidumbre",
    intro: "Un recorrido hacia dentro. Aquí la tecnología no te muestra el futuro: te muestra lo que sientes.",
    access: "tunel", attractions: ["el-descenso", "sala-de-espera"], map: { x: 80, y: 37 },
  },
  natura: {
    id: "natura", name: "NATURA", color: "#7FD69B", verb: "Conecta",
    concept: "Vida, equilibrio y evolución",
    intro: "Naturaleza y tecnología en equilibrio: paisajes vivos que responden a tu presencia.",
    access: "umbral", attractions: ["jardin-vivo", "raices"], map: { x: 78, y: 70 },
  },
  tu: {
    id: "tu", name: "TÚ", color: "#7B6BFF", verb: "Defínete",
    concept: "Identidad, libertad y autoconocimiento",
    intro: "Aquí la inteligencia artificial es una herramienta, no un juez. Tú eliges cómo expresarte y qué camino tomar.",
    access: "portico", attractions: ["tu-huella", "tu-decides"], map: { x: 29, y: 80 },
  },
};

export const ZONE_ORDER = ["explora", "crea", "humana", "natura", "tu"];

// Cada pregunta de registro alimenta la interpretación de El Núcleo:
// energy (0 = calma, 1 = intensidad) y word (palabra clave).
const q = (question, opts) => ({
  question,
  options: opts.map(([label, energy, word]) => ({ label, energy, word })),
});

export const ATTRACTIONS = {
  "jardin-de-ideas": {
    id: "jardin-de-ideas", zone: "explora", name: "Jardín de Ideas", kind: "Recorrido interactivo",
    what: "Recorrido interactivo donde el espacio responde a tus movimientos.",
    pitch: "Explora, toca y descubre cómo la IA despierta el entorno a tu paso.",
    img: IMG + "attractions/jardin-de-ideas.webp", map: { x: 13, y: 30 },
    checkin: q("¿Qué despertó más tu curiosidad?", [
      ["La luz que me seguía", 0.45, "percepción"],
      ["Los sonidos al tocar", 0.55, "sentidos"],
      ["Entender cómo funciona", 0.4, "análisis"],
      ["Perderme sin rumbo", 0.6, "libertad"],
    ]),
  },
  mariposa: {
    id: "mariposa", zone: "explora", name: "Mariposa", kind: "Carrusel familiar",
    what: "Carrusel futurista familiar de movimiento suave y accesible.",
    pitch: "La puerta perfecta para entrar al parque con asombro, calma y diversión.",
    img: IMG + "attractions/mariposa.webp", map: { x: 14, y: 60 },
    checkin: q("¿Cómo te sentiste al girar?", [
      ["En calma", 0.15, "calma"],
      ["Divertido", 0.6, "alegría"],
      ["Con asombro", 0.45, "asombro"],
      ["Con ganas de más", 0.8, "impulso"],
    ]),
  },
  vector: {
    id: "vector", zone: "crea", name: "Vector", kind: "Atracción robótica",
    what: "Atracción robótica de ocho brazos con cápsulas para dos pasajeros.",
    pitch: "Vive una coreografía mecánica que convierte la innovación en adrenalina.",
    img: IMG + "attractions/vector.webp", map: { x: 45, y: 11 },
    checkin: q("¿Qué sentiste en la coreografía?", [
      ["Adrenalina pura", 0.95, "adrenalina"],
      ["Control", 0.5, "control"],
      ["Vértigo", 0.8, "vértigo"],
      ["Ganas de repetir", 0.85, "impulso"],
    ]),
  },
  sinapsis: {
    id: "sinapsis", zone: "crea", name: "Sinapsis", kind: "Torre dinámica",
    what: "Torre dinámica donde seis góndolas dibujan una onda alrededor del eje.",
    pitch: "Mira, sube y siente cómo la energía creativa se vuelve movimiento.",
    img: IMG + "attractions/sinapsis.webp", map: { x: 61, y: 18 },
    checkin: q("Desde lo alto, ¿qué imaginaste?", [
      ["Construir algo nuevo", 0.65, "creación"],
      ["Volar", 0.75, "vuelo"],
      ["Nada: solo sentí", 0.35, "presencia"],
      ["Un futuro posible", 0.5, "visión"],
    ]),
  },
  "el-descenso": {
    id: "el-descenso", zone: "humana", name: "El Descenso", kind: "Recorrido inmersivo",
    what: "Recorrido inmersivo por cámaras sensoriales que ponen a prueba tus emociones.",
    pitch: "Entra a un viaje íntimo donde cada espacio te hace sentir antes de pensar.",
    img: IMG + "attractions/el-descenso.webp", map: { x: 74, y: 27 },
    checkin: q("¿Qué cámara te movió más?", [
      ["La de la calma", 0.2, "calma"],
      ["La de la tensión", 0.8, "tensión"],
      ["La de la memoria", 0.4, "memoria"],
      ["La de la sorpresa", 0.7, "sorpresa"],
    ]),
  },
  "sala-de-espera": {
    id: "sala-de-espera", zone: "humana", name: "La Sala de Espera", kind: "Experiencia sensorial",
    what: "Experiencia de tensión y expectativa construida con silencio, tiempo y luz.",
    pitch: "Descubre cómo la incertidumbre puede ser la atracción más poderosa del parque.",
    img: IMG + "attractions/sala-de-espera.webp", map: { x: 87, y: 46 },
    checkin: q("Mientras esperabas, ¿qué apareció?", [
      ["Impaciencia", 0.75, "impaciencia"],
      ["Curiosidad", 0.55, "curiosidad"],
      ["Calma", 0.15, "calma"],
      ["Inquietud", 0.65, "incertidumbre"],
    ]),
  },
  "jardin-vivo": {
    id: "jardin-vivo", zone: "natura", name: "Jardín Vivo", kind: "Jardín interactivo",
    what: "Jardín interactivo que mezcla naturaleza, sensores y respuesta ambiental.",
    pitch: "Camina entre vida y tecnología en un paisaje que reacciona contigo.",
    img: IMG + "attractions/jardin-vivo.webp", map: { x: 73, y: 58 },
    checkin: q("¿Cómo respondió el jardín contigo?", [
      ["Se volvió tranquilo", 0.15, "serenidad"],
      ["Se llenó de luz", 0.55, "luz"],
      ["Se movió conmigo", 0.6, "sintonía"],
      ["Me sorprendió", 0.7, "sorpresa"],
    ]),
  },
  raices: {
    id: "raices", zone: "natura", name: "Raíces", kind: "Sendero inmersivo",
    what: "Sendero inmersivo que revela las conexiones invisibles de un ecosistema.",
    pitch: "Sigue las raíces del mundo natural y entiende cómo todo está conectado.",
    img: IMG + "attractions/raices.webp", map: { x: 83, y: 74 },
    checkin: q("¿Qué conexión te quedó?", [
      ["Todo depende de todo", 0.4, "interdependencia"],
      ["Lo pequeño importa", 0.3, "detalle"],
      ["El tiempo de la naturaleza", 0.15, "paciencia"],
      ["Mi lugar en ella", 0.45, "pertenencia"],
    ]),
  },
  "tu-huella": {
    id: "tu-huella", zone: "tu", name: "Tu Huella", kind: "Instalación interactiva",
    what: "Construye una representación visual de tu identidad eligiendo colores, formas, intereses y preferencias.",
    pitch: "El resultado es una composición que muestra cómo decides expresarte.",
    concept: "Expresión personal", question: "¿Quién eres según tú?",
    art: "huella", route: "/huella", map: { x: 29, y: 80 },
  },
  "tu-decides": {
    id: "tu-decides", zone: "tu", name: "Tú Decides", kind: "Experiencia de elección",
    what: "Caminos, elecciones y escenarios que se transforman según tus decisiones.",
    pitch: "Cada elección modifica el recorrido: tus decisiones construyen posibilidades diferentes.",
    concept: "Libertad de elección", question: "¿Qué camino eliges?",
    art: "decides", route: "/decides", map: { x: 60, y: 80 },
  },
};

export const NUCLEO = {
  name: "El Núcleo",
  reflection: "Tu Reflejo",
  role: "Experiencia central del parque",
  question: "¿Cómo te interpreta la inteligencia artificial?",
  text: "El edificio emblemático y el desenlace narrativo de SYNAPSE. Reúne lo que decidiste compartir durante tu recorrido y lo convierte en una interpretación audiovisual: formas, colores, movimiento y sonido.",
  disclaimer: "No es un diagnóstico ni define tu personalidad. Es una interpretación artística de la información que compartiste.",
  architecture: [
    ["Esfera geodésica", "≈ 38 m de diámetro"],
    ["Podio circular", "Base y plaza central"],
    ["Soportes inclinados", "Estructura perimetral"],
    ["Recorrido ascendente", "Rampa hacia el interior"],
    ["Terraza", "Espacios de observación"],
    ["Interior inmersivo", "Proyección 360° y sonido"],
  ],
  map: { x: 50, y: 50 },
};

export const zoneOf = (attractionId) => ZONES[ATTRACTIONS[attractionId]?.zone];
export const TOTAL_ATTRACTIONS = Object.keys(ATTRACTIONS).length;
