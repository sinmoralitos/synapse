// ECO · motor conversacional local con clasificación de intenciones por puntuación.
// Interfaz: respond(texto) → { text, actions[], chips[], mood }. Sin servicios externos.
// Todas las respuestas consultan el estado real de la sesión.
import { normalize } from "../core/dom.js";
import { store, sharedData } from "../core/store.js";
import { completedSet, eligibility, unlockHint } from "../core/progress.js";
import { activeTurns, waitMinutes, hasQueue, formatRemaining, turnState, suggestionsWhile } from "../core/turns.js";
import { ZONES, ZONE_ORDER, ATTRACTIONS, ACCESSES, SLOGANS } from "../data/park.js";
import { RAMEN, RUIDO, EL_HUECO, CACHE, SHOWS, money } from "../data/commerce.js";

const has = (t, words) => words.some((w) => new RegExp(`(^|\\s)${w}`).test(t));

const ATTR_ALIASES = {
  "jardin-de-ideas": [["jardin de ideas", 14]],
  mariposa: [["mariposa", 14], ["carrusel", 10]],
  vector: [["vector", 14], ["brazos roboticos", 10]],
  sinapsis: [["sinapsis", 14], ["torre", 8], ["gondola", 8]],
  "el-descenso": [["descenso", 14], ["camaras sensoriales", 10]],
  "sala-de-espera": [["sala de espera", 14]],
  "jardin-vivo": [["jardin vivo", 14]],
  raices: [["raices", 14]],
  "tu-huella": [["tu huella", 14], ["huella", 12]],
  "tu-decides": [["tu decides", 14], ["decides", 12]],
};

/** Minutos disponibles mencionados en el texto (o null). */
export function parseMinutes(t) {
  let m = t.match(/(\d+)\s*(min|minutos|mins|m\b)/); if (m) return +m[1];
  m = t.match(/(\d+(?:[.,]\d+)?)\s*(h|hora|horas)\b/); if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 60);
  if (/media hora/.test(t)) return 30;
  if (/(una|1) hora y media/.test(t)) return 90;
  if (/(una|1) hora/.test(t)) return 60;
  if (/(un rato|poco tiempo|rapido|algo corto)/.test(t)) return 20;
  return null;
}

const attrAction = (id) => {
  const a = ATTRACTIONS[id];
  return { label: a.route ? `Abrir ${a.name}` : `Ver ${a.name}`, href: a.route ? `#${a.route}` : `#/atraccion/${id}` };
};

/** Mejor siguiente experiencia: prioriza zonas nuevas (acerca a El Núcleo) y esperas cortas. */
export function bestNext({ maxMinutes = Infinity } = {}) {
  const done = completedSet();
  const zonesDone = new Set([...done].map((id) => ATTRACTIONS[id]?.zone));
  const busy = new Set(activeTurns().map((t) => t.attraction));
  const cands = Object.keys(ATTRACTIONS).filter((id) => !done.has(id) && !busy.has(id)).map((id) => {
    const w = hasQueue(id) ? waitMinutes(id) : 0;
    const newZone = !zonesDone.has(ATTRACTIONS[id].zone);
    return { id, w, score: w - (newZone ? 15 : 0) };
  }).filter((c) => c.w <= maxMinutes);
  cands.sort((a, b) => a.score - b.score);
  return cands[0] || null;
}

function turnsSummary() {
  const turns = activeTurns();
  if (!turns.length) return null;
  return turns.map((t) => {
    const st = turnState(t);
    return `${ATTRACTIONS[t.attraction].name}: ${st === "ahora" ? "es tu turno" : `faltan ${formatRemaining(t.slotAt - Date.now())}`}`;
  }).join(" · ");
}

const INTENTS = [
  {
    id: "time", test: (t) => (parseMinutes(t) != null && has(t, ["tengo", "libre", "quedan", "dispongo", "en ", "solo", "unos", "cuento"]) ? 13 : parseMinutes(t) != null ? 9 : 0),
    run: (t) => {
      const mins = parseMinutes(t);
      const pick = bestNext({ maxMinutes: Math.max(0, mins - 5) });
      const digital = ["tu-huella", "tu-decides"].filter((id) => !completedSet().has(id));
      if (!pick && !digital.length) return { text: `Con ${mins} minutos no encuentro una espera que encaje ahora. Puedes explorar el mapa o pasar por gastronomía.`, actions: [{ label: "Abrir mapa", href: "#/mapa" }], mood: "thinking" };
      const a = pick ? ATTRACTIONS[pick.id] : ATTRACTIONS[digital[0]];
      const extra = pick && pick.w ? ` La espera simulada es de ${pick.w} min.` : " La vives directo en la app.";
      return { text: `Con ${mins} minutos te da tiempo de ${a.name}, en ${ZONES[a.zone].name}.${extra}`, actions: [attrAction(a.id)], mood: "happy" };
    },
  },
  // --- V0.4 · Gastronomía, CACHÉ y recuerdos digitales (solo con datos de js/data/commerce.js) ---
  {
    id: "ramenPrice", test: (t) => (has(t, ["ramen", "tonkotsu", "shoyu", "miso", "shio"]) && has(t, ["cuest", "cuanto", "precio", "vale", "cost", "sale"]) ? 15 : 0),
    run: () => {
      const r = RAMEN.menu[0].items;
      return { text: `En ${RAMEN.name}: ${r.map((i) => `${i.name} ${money(i.price)}`).join(", ")} (MXN). El pedido en la app es simulado: no se cobra nada.`, actions: [{ label: "Menú interactivo", href: "#/gastronomia/ramen/menu" }, { label: "Menú original", href: "#/gastronomia/ramen" }], mood: "happy" };
    },
  },
  {
    id: "dish", test: (t) => ((has(t, ["platillo", "plato", "ramen", "comida", "pido", "pedir"]) && has(t, ["recomi", "suger", "mejor", "cual", "que pido", "favorit", "popular", "pedido"])) || has(t, ["que pido"]) ? 14 : 0),
    run: () => {
      const f = RAMEN.menu[0].items.find((i) => i.id === RAMEN.featured);
      return { text: `${f.name}, de la casa y el más pedido en ${RAMEN.name}: ${f.note.toLowerCase()}. ${f.description} ${money(f.price)} MXN.`, actions: [{ label: `Ver ${f.name}`, href: "#/gastronomia/ramen/menu?foco=tonkotsu" }], mood: "happy" };
    },
  },
  {
    id: "hueco", test: (t) => (has(t, ["hueco", "postre", "dulce"]) ? 13 : 0),
    run: () => ({ text: `${EL_HUECO.name} es el ${EL_HUECO.kind.toLowerCase()}. «${EL_HUECO.tagline}»`, actions: [{ label: "Ver EL HUECO", href: "#/gastronomia/el-hueco" }], mood: "happy" }),
  },
  {
    id: "cache", test: (t) => (has(t, ["cache"]) ? 13 : has(t, ["souvenir", "tienda", "recuerdo fisico", "regalo", "compro", "comprar", "merch"]) && !has(t, ["digital"]) ? 12 : 0),
    run: (t) => ({ text: has(t, ["que es"]) || /^cache\b/.test(t)
      ? `${CACHE.full} es ${CACHE.role.charAt(0).toLowerCase() + CACHE.role.slice(1)} Tiene cinco colecciones, una por zona, y guarda tus recuerdos digitales.`
      : `Los souvenirs están en ${CACHE.full}, la tienda oficial de SYNAPSE: cinco colecciones con los colores de las zonas.`,
      actions: [{ label: "Abrir CACHÉ", href: "#/cache" }], mood: "happy" }),
  },
  {
    id: "digital", test: (t) => ((has(t, ["recuerdo", "souvenir", "obra", "imagen", "descarg"]) && has(t, ["digital", "consigo", "obtengo", "descarg", "mi recuerdo", "guardo"])) ? 14 : 0),
    run: () => {
      const s = store.get(), e = eligibility();
      const huella = s.huella ? "Tu Huella ya está lista" : "Crea Tu Huella en la zona TÚ";
      const reflejo = s.nucleo.last ? "y Tu Reflejo también" : e.eligible ? "y genera Tu Reflejo en El Núcleo" : `y Tu Reflejo se abre al completar ${e.minExperiences} experiencias en ${e.minZones} zonas`;
      return { text: `Tus recuerdos digitales son gratis y se descargan en CACHÉ. ${huella} ${reflejo}.`, actions: [{ label: "Tus recuerdos", href: "#/cache?ver=recuerdos" }, ...(s.huella ? [] : [{ label: "Crear Tu Huella", href: "#/huella" }])], mood: "happy" };
    },
  },
  {
    id: "wait", test: (t) => (/(mientras (espero|espera|llega)|esperando|en lo que espero|mientras tanto)/.test(t) ? 15 : 0),
    run: () => {
      const turn = activeTurns()[0];
      const sug = turn ? suggestionsWhile(turn) : [];
      const acts = sug.slice(0, 2).map((x) => attrAction(x.id));
      acts.push({ label: "Pausa en RUIDO", href: "#/gastronomia/ruido" });
      const lead = turn ? `Mientras llega tu turno en ${ATTRACTIONS[turn.attraction].name}` : "Mientras esperas";
      const what = sug.length ? `puedes vivir ${sug.map((x) => ATTRACTIONS[x.id].name).join(" o ")}` : "puedes explorar CACHÉ";
      return { text: `${lead}, ${what}, o hacer ${RUIDO.tagline.toLowerCase().replace(/\.$/, "")} en RUIDO.`, actions: acts.slice(0, 3), mood: "happy" };
    },
  },
  {
    id: "food", test: (t) => (has(t, ["comer", "comida", "hambre", "restaurant", "cafe", "cafeteria", "menu", "bebida", "beber", "snack", "almorz", "cenar", "desayun", "antojo", "gastronom", "botana", "ramen"]) ? 12 : 0),
    run: () => ({ text: `Hay tres opciones: ${RAMEN.name}, el restaurante de ramen japonés; RUIDO, un carrito para una pausa rápida; y ${EL_HUECO.name}, el postre oficial.`, actions: [{ label: RAMEN.name, href: "#/gastronomia/ramen" }, { label: "RUIDO", href: "#/gastronomia/ruido" }, { label: "EL HUECO", href: "#/gastronomia/el-hueco" }], mood: "happy" }),
  },
  {
    id: "shows", test: (t) => (has(t, ["espectaculo", "show", "funcion", "cartelera"]) ? 11 : 0),
    run: () => ({ text: SHOWS.length ? `Hay ${SHOWS.length} función${SHOWS.length === 1 ? "" : "es"} en cartelera.` : "La cartelera de espectáculos todavía no está publicada. Aparecerá en Espectáculos.", actions: [{ label: "Espectáculos", href: "#/espectaculos" }], mood: "neutral" }),
  },
  {
    id: "attraction", test: (t) => {
      let best = 0; for (const list of Object.values(ATTR_ALIASES)) for (const [a, sc] of list) if (t.includes(a)) best = Math.max(best, sc);
      return best;
    },
    run: (t) => {
      let id = null, best = 0;
      for (const [k, list] of Object.entries(ATTR_ALIASES)) for (const [a, sc] of list) if (t.includes(a) && sc > best) { best = sc; id = k; }
      const a = ATTRACTIONS[id], done = completedSet().has(id);
      const wait = hasQueue(id) ? ` Espera simulada: ${waitMinutes(id)} min.` : "";
      return { text: `${a.name}, en ${ZONES[a.zone].name}. ${a.pitch}${wait}${done ? " Ya la viviste." : ""}`, actions: [attrAction(id), { label: "En el mapa", href: `#/mapa?foco=${id}` }], mood: "happy" };
    },
  },
  {
    id: "turns", test: (t) => (has(t, ["turno", "reserv", "apart", "fila", "cola", "mis turnos", "cuanto falta"]) || (/(^|\s)esperas?(\s|$)/.test(t) && !t.includes("sala de espera")) ? 10 : 0),
    run: () => {
      const sum = turnsSummary();
      if (sum) return { text: `Tus turnos — ${sum}.`, actions: [{ label: "Ver turnos", href: "#/turnos" }], mood: "neutral" };
      const p = bestNext();
      return p && hasQueue(p.id)
        ? { text: `No tienes turnos activos. ${ATTRACTIONS[p.id].name} tiene ahora la espera más corta (${p.w} min, simulada).`, actions: [{ label: "Apartar turno", href: `#/atraccion/${p.id}` }], mood: "happy" }
        : { text: "No tienes turnos activos.", actions: [{ label: "Ver turnos", href: "#/turnos" }], mood: "neutral" };
    },
  },
  {
    id: "unlock", test: (t) => ((has(t, ["nucleo", "reflejo"]) && has(t, ["falta", "desbloq", "cuanto", "abrir", "abre", "bloque", "cuando", "puedo", "listo"])) || has(t, ["progreso", "cuanto llevo", "avance", "desbloq"]) ? 11 : 0),
    run: () => {
      const e = eligibility();
      return e.eligible
        ? { text: "El Núcleo ya está abierto para ti. Puedes generar Tu Reflejo cuando quieras.", actions: [{ label: "Ir a El Núcleo", href: "#/nucleo" }], mood: "happy" }
        : { text: `Llevas ${e.experiences} de ${e.minExperiences} experiencias en ${e.zones} de ${e.minZones} zonas. Te falta: ${unlockHint(e).toLowerCase()}.`, actions: bestNext() ? [attrAction(bestNext().id)] : [], mood: "thinking" };
    },
  },
  {
    id: "nucleo", test: (t) => (has(t, ["nucleo", "esfera", "reflejo"]) ? 8 : 0),
    run: () => ({ text: `El Núcleo es el corazón de SYNAPSE: reúne lo que decidas compartir y lo convierte en Tu Reflejo. ${eligibility().eligible ? "Ya está abierto para ti." : "Se abre cuando hayas vivido varias experiencias."}`, actions: [{ label: "El Núcleo", href: "#/nucleo" }], mood: "neutral" }),
  },
  {
    id: "privacy", test: (t) => (has(t, ["dato", "privacidad", "borrar", "eliminar", "compartir", "comparto", "segur", "autoriz"]) ? 9 : 0),
    run: () => {
      const s = store.get(), sh = sharedData();
      return { text: `Todo se guarda en este dispositivo. ${s.sharing.enabled && sh.authorized ? "Autorizaste algunos datos para Tu Reflejo." : "No has autorizado datos para Tu Reflejo: verías un reflejo abstracto."} Puedes cambiarlo cuando quieras.`, actions: [{ label: "Privacidad", href: "#/perfil?panel=privacidad" }], mood: "neutral" };
    },
  },
  {
    id: "nodo", test: (t) => (has(t, ["nodo", "pulsera", "vincul", "brazalete"]) ? 9 : 0),
    run: () => {
      const n = store.get().nodo;
      return n.linked
        ? { text: `Tu Nodo ${n.id} está conectado.`, actions: [{ label: "Tu Nodo", href: "#/nodo" }], mood: "happy" }
        : { text: "Tu Nodo es opcional: puedes recorrer todo sin él. Si lo conectas, tu visita se ve en la pulsera.", actions: [{ label: "Conectar Nodo", href: "#/nodo" }], mood: "neutral" };
    },
  },
  {
    id: "intense", test: (t) => (has(t, ["adrenalina", "intens", "rapido", "fuerte", "emocionante", "vertigo", "extremo"]) ? 8 : 0),
    run: () => ({ text: `Para algo intenso: Vector (espera simulada ${waitMinutes("vector")} min) o Sinapsis (${waitMinutes("sinapsis")} min), en CREA.`, actions: [attrAction("vector"), attrAction("sinapsis")], mood: "happy" }),
  },
  {
    id: "calm", test: (t) => (has(t, ["tranquil", "calma", "relaj", "familia", "nino", "suave", "descans"]) ? 8 : 0),
    run: () => ({ text: `Para algo sereno: Mariposa (${waitMinutes("mariposa")} min) o Jardín Vivo (${waitMinutes("jardin-vivo")} min).`, actions: [attrAction("mariposa"), attrAction("jardin-vivo")], mood: "happy" }),
  },
  {
    id: "zone", test: (t) => (ZONE_ORDER.some((z) => (z === "tu" ? /(^|\s)(zona tu|tu zona)(\s|$)/.test(t) : new RegExp(`(^|\\s)${z}(\\s|$)`).test(t))) ? 7 : 0),
    run: (t) => {
      const z = ZONE_ORDER.find((k) => (k === "tu" ? /(zona tu|tu zona)/.test(t) : new RegExp(`(^|\\s)${k}(\\s|$)`).test(t)));
      const zone = ZONES[z];
      return { text: `${zone.name}: ${zone.concept.toLowerCase()}. ${zone.attractions.map((a) => ATTRACTIONS[a].name).join(" y ")}.`, actions: [{ label: zone.name, href: `#/zona/${z}` }], mood: "neutral" };
    },
  },
  {
    id: "access", test: (t) => (Object.values(ACCESSES).some((a) => t.includes(normalize(a.name))) ? 6 : 0),
    run: (t) => { const a = Object.values(ACCESSES).find((x) => t.includes(normalize(x.name))); return { text: `${a.name}: ${a.role.toLowerCase()}.`, actions: [{ label: "En el mapa", href: `#/mapa?foco=${a.id}` }], mood: "neutral" }; },
  },
  {
    id: "recommend", test: (t) => (has(t, ["recomi", "que hago", "siguiente", "suger", "aburr", "que sigue", "a donde voy", "que me", "ahora que"]) ? 7 : 0),
    run: () => {
      const p = bestNext();
      if (!p) return { text: "Ya viviste todas las experiencias. El Núcleo te espera.", actions: [{ label: "El Núcleo", href: "#/nucleo" }], mood: "happy" };
      const a = ATTRACTIONS[p.id];
      const why = eligibility().eligible ? "" : " Te acerca a El Núcleo.";
      return { text: `Te sugiero ${a.name}, en ${ZONES[a.zone].name}${p.w ? ` (espera simulada de ${p.w} min)` : ""}.${why}`, actions: [attrAction(p.id)], mood: "happy" };
    },
  },
  {
    id: "map", test: (t) => (has(t, ["mapa", "donde", "llego", "ubic", "perdid", "entrada", "acceso", "salida", "bano", "sanitario"]) ? 4 : 0),
    run: (t) => has(t, ["bano", "sanitario"])
      ? { text: "La ubicación de los sanitarios aún no está confirmada en el mapa. El personal del parque puede orientarte.", actions: [{ label: "Servicios del mapa", href: "#/mapa" }], mood: "neutral" }
      : { text: "Las cinco zonas rodean El Núcleo. Entras por el Pórtico, junto a TÚ.", actions: [{ label: "Abrir mapa", href: "#/mapa" }], mood: "neutral" },
  },
  {
    id: "ops", test: (t) => (has(t, ["horario", "abre", "cierra", "precio", "boleto", "costo", "estacionamiento"]) ? 5 : 0),
    run: () => ({ text: "Horarios, precios y boletos se publicarán cuando haya información oficial.", mood: "neutral" }),
  },
  { id: "thanks", test: (t) => (has(t, ["gracias", "genial", "perfecto", "excelente"]) ? 3 : 0), run: () => ({ text: "Con gusto. Aquí sigo.", mood: "happy" }) },
  {
    id: "who", test: (t) => (has(t, ["quien eres", "que eres", "como te llamas"]) || t === "eco" ? 5 : 0),
    run: () => ({ text: "Soy ECO. Te acompaño por SYNAPSE: turnos, recomendaciones y el camino hacia El Núcleo.", mood: "happy" }),
  },
  {
    id: "hello", test: (t) => (has(t, ["hola", "buenas", "buen dia", "hey", "que tal", "saludos"]) ? 2 : 0),
    run: () => { const n = store.get().visitor.name; return { text: `Hola${n ? `, ${n.split(" ")[0]}` : ""}. ¿Qué te apetece hacer?`, chips: contextChips(), mood: "happy" }; },
  },
  {
    id: "about", test: (t) => (has(t, ["synapse", "parque", "que es esto"]) ? 3 : 0),
    run: () => ({ text: `${SLOGANS.primary}`, mood: "happy" }),
  },
];

/** Clasifica: devuelve la intención con mayor puntuación (empate: orden de la lista). */
export function classify(input) {
  const t = normalize(input);
  let best = null, score = 0;
  for (const it of INTENTS) { const s = it.test(t); if (s > score) { score = s; best = it; } }
  return { intent: best?.id || null, score, t };
}

export function respond(input) {
  const { intent, t } = classify(input);
  if (!t) return { text: "Te escucho.", chips: contextChips(), mood: "neutral" };
  if (!intent) return { text: "No te entendí del todo. Prueba con «tengo 20 minutos», «¿dónde puedo comer?» o «¿qué es CACHÉ?».", chips: contextChips(), mood: "thinking", intent: null };
  const r = INTENTS.find((i) => i.id === intent).run(t);
  return { ...r, intent };
}

/** Sugerencias breves según el estado (máximo 3). */
export function contextChips() {
  const chips = [];
  if (activeTurns().length) chips.push("¿Qué puedo hacer mientras espero?");
  if (!eligibility().eligible) chips.push("¿Qué me falta para El Núcleo?"); else chips.push("¿Cómo consigo mi recuerdo digital?");
  chips.push("¿Dónde puedo comer?");
  chips.push("Tengo 20 minutos libres");
  return chips.slice(0, 3);
}

/** Tarjetas de contexto para la pantalla de ECO (máximo 2). */
export function contextCards() {
  const cards = [];
  const turns = activeTurns();
  if (turns.length) {
    const t = turns[0];
    cards.push({ kind: "turn", title: ATTRACTIONS[t.attraction].name, until: t.slotAt, href: `#/atraccion/${t.attraction}`, zone: t.zone });
  }
  const e = eligibility();
  if (e.eligible) cards.push({ kind: "nucleo", title: "El Núcleo te espera", text: "Genera Tu Reflejo", href: "#/nucleo" });
  else {
    const p = bestNext();
    if (p) cards.push({ kind: "next", title: ATTRACTIONS[p.id].name, text: p.w ? `${p.w} min · ${unlockHint(e)}` : unlockHint(e), href: ATTRACTIONS[p.id].route ? `#${ATTRACTIONS[p.id].route}` : `#/atraccion/${p.id}`, zone: ATTRACTIONS[p.id].zone });
  }
  return cards.slice(0, 2);
}

