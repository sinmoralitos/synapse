// TÚ · Atracción 02 — TÚ DECIDES · grafo narrativo.
// Cada elección lleva un rasgo (trait) que El Núcleo puede usar si el visitante lo comparte.
// pos: coordenadas del nodo en el diagrama de caminos (viewBox 300×290).

export const START = "inicio";

export const SCENES = {
  inicio: {
    title: "El umbral", motif: "portal", pos: [150, 262],
    text: "Frente a ti se abren dos caminos de luz. Uno vibra con voces y movimiento. El otro guarda silencio.",
    choices: [
      { label: "Seguir la vibración", to: "ruido", trait: "social" },
      { label: "Elegir el silencio", to: "silencio", trait: "introspeccion" },
    ],
  },
  ruido: {
    title: "La plaza de las voces", motif: "voces", pos: [92, 196],
    text: "Cientos de voces proyectadas giran a tu alrededor. Alguien entre la multitud busca una salida. Arriba, una torre de luz te llama.",
    choices: [
      { label: "Ayudar a quien busca la salida", to: "grupo", trait: "social" },
      { label: "Subir a la torre", to: "torre", trait: "accion" },
    ],
  },
  silencio: {
    title: "El jardín quieto", motif: "jardin", pos: [208, 196],
    text: "Nada se mueve hasta que tú lo haces. Al fondo hay una puerta cerrada; a un lado, un terreno sin caminos.",
    choices: [
      { label: "Abrir la puerta", to: "espejos", trait: "introspeccion" },
      { label: "Trazar tu propio camino", to: "bosque", trait: "libertad" },
    ],
  },
  grupo: {
    title: "Juntos", motif: "grupo", pos: [45, 124],
    text: "Ya no caminas solo. El grupo encuentra dos salidas: una segura y conocida, otra que nadie ha cruzado.",
    choices: [
      { label: "Tomar la salida segura", to: "puente", trait: "calma" },
      { label: "Cruzar la desconocida", to: "horizonte", trait: "riesgo" },
    ],
  },
  torre: {
    title: "La torre", motif: "torre", pos: [118, 124],
    text: "Desde lo alto ves todo el parque latir. Puedes quedarte a observar o lanzarte por el riel de luz.",
    choices: [
      { label: "Quedarte a observar", to: "mirador", trait: "calma" },
      { label: "Lanzarte", to: "vertigo", trait: "riesgo" },
    ],
  },
  espejos: {
    title: "La sala de espejos", motif: "espejos", pos: [182, 124],
    text: "Cada espejo muestra una versión distinta de ti. Ninguna es falsa.",
    choices: [
      { label: "Mirarlas todas sin elegir", to: "mirador", trait: "calma" },
      { label: "Elegir una y avanzar con ella", to: "eleccion", trait: "introspeccion" },
    ],
  },
  bosque: {
    title: "El bosque abierto", motif: "bosque", pos: [255, 124],
    text: "Cada paso tuyo deja una huella de luz. Nadie ha trazado este camino antes que tú.",
    choices: [
      { label: "Detenerte a contemplarlo", to: "mirador", trait: "calma" },
      { label: "Seguir tu propio rastro hasta la cima", to: "eleccion", trait: "libertad" },
    ],
  },
};

export const ENDINGS = {
  puente: { title: "Construyes puentes", pos: [30, 40], text: "Elegiste avanzar con otros. Tu camino se volvió más ancho porque lo compartiste." },
  mirador: { title: "Miras antes de saltar", pos: [210, 40], text: "Te diste tiempo para observar. Para ti, entender también es una forma de avanzar." },
  vertigo: { title: "Te lanzas", pos: [150, 40], text: "Elegiste la intensidad del momento. Cuando algo te llama, respondes." },
  eleccion: { title: "Te eliges", pos: [270, 40], text: "Entre muchas versiones posibles escogiste una. No porque fuera la única, sino porque fue tuya." },
  horizonte: { title: "Hacia lo desconocido", pos: [90, 40], text: "Preferiste la puerta que nadie había abierto. Lo incierto no te detiene." },
};

export const TRAIT_LABEL = {
  social: "compañía", introspeccion: "introspección", accion: "acción",
  libertad: "libertad", riesgo: "riesgo", calma: "calma",
};

/** Lista de aristas [desde, hacia] para dibujar el grafo completo. */
export const EDGES = Object.entries(SCENES).flatMap(([id, s]) => s.choices.map((c) => [id, c.to]));
export const TOTAL_PATHS = 8;
