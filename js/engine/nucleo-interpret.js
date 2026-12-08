// El Núcleo · Tu Reflejo: traduce SOLO los datos autorizados en parámetros visuales y sonoros.
// No atribuye rasgos psicológicos: describe cómo cada elección se convirtió en color, forma o movimiento.
// Sin datos autorizados genera un reflejo abstracto no personalizado.
import { ZONES, ZONE_ORDER } from "../data/park.js";
import { ENDINGS } from "../data/decides-story.js";

const COLOR_NAME = { explora: "turquesa", crea: "ámbar", humana: "coral", natura: "verde", tu: "violeta" };
const TRAIT_ENERGY = { riesgo: 0.9, accion: 0.8, libertad: 0.65, social: 0.55, introspeccion: 0.3, calma: 0.2 };

// Paleta neutra predeterminada para el reflejo abstracto (no usa acento, historial ni decisiones).
export const NEUTRAL_PALETTE = ["#C9CCD6", "#DCD6EA", "#BFD0DC", "#E8E4EE"];

export function interpret(shared) {
  const { records = [], huella = null, decides = null } = shared || {};
  const zoneW = Object.fromEntries(ZONE_ORDER.map((z) => [z, 0]));
  records.forEach((r) => { zoneW[r.zone] += 1; });
  if (huella) zoneW.tu += 1;
  if (decides) zoneW.tu += 1;
  const total = Object.values(zoneW).reduce((a, b) => a + b, 0);
  const abstract = total === 0;

  const energies = records.map((r) => r.answer.energy);
  if (huella) energies.push(huella.prefs.energy);
  if (decides) Object.entries(decides.traits || {}).forEach(([t, n]) => { for (let i = 0; i < n; i++) energies.push(TRAIT_ENERGY[t] ?? 0.5); });
  const energy = energies.length ? energies.reduce((a, b) => a + b, 0) / energies.length : 0.4;

  const zonesUsed = ZONE_ORDER.filter((z) => zoneW[z] > 0);
  const ranked = [...zonesUsed].sort((a, b) => zoneW[b] - zoneW[a]);
  const palette = [...(huella?.colors || []), ...zonesUsed.map((z) => ZONES[z].color)];
  if (abstract) palette.splice(0, palette.length, ...NEUTRAL_PALETTE);

  const riskTraits = decides ? (decides.traits?.riesgo || 0) + (decides.traits?.libertad || 0) + (decides.traits?.accion || 0) : 0;
  const chaos = huella ? 1 - huella.prefs.order : decides ? Math.min(0.8, 0.3 + riskTraits * 0.18) : 0.35;
  const languages = zonesUsed.map((z) => ({ explora: "ramificaciones", crea: "cintas constructivas", humana: "ondas", natura: "crecimiento biomórfico", tu: "caminos personales" }[z]));
  const social = huella ? huella.prefs.social : 0.5;
  const trails = riskTraits >= 2 || (huella ? huella.prefs.pace > 0.6 : false);

  // Cómo se tradujo cada dato (descriptivo, sin juicios)
  const lines = [];
  if (abstract) {
    lines.push("Sin datos autorizados, El Núcleo compuso una obra abstracta con parámetros genéricos y una paleta neutra.");
    lines.push("Puedes autorizar zonas cuando quieras para que el reflejo use tus decisiones.");
  } else {
    if (zonesUsed.length) lines.push(`${zonesUsed.map((z) => ZONES[z].name).join(", ")} aportaron ${languages.join(", ")} en tonos ${zonesUsed.map((z) => COLOR_NAME[z]).join(", ")}.`);
    if (records.length) lines.push(`Tus ${records.length} respuesta${records.length === 1 ? "" : "s"} definieron la amplitud de las ondas: ${energy < 0.36 ? "suaves" : energy < 0.62 ? "medias" : "amplias"}.`);
    if (huella) lines.push(`De Tu Huella tomó tus colores y tus formas (${huella.shapes.length ? huella.shapes.join(", ") : "círculos"}).`);
    if (decides) lines.push(`Tu final en Tú Decides, «${ENDINGS[decides.ending]?.title || ""}», ${trails ? "dibuja las estelas largas" : "mantiene las órbitas cerca del centro"}.`);
  }

  return {
    abstract, languages,
    title: abstract ? "Reflejo abstracto" : `Reflejo ${ranked.slice(0, 2).map((z) => COLOR_NAME[z]).join(" y ")}`,
    dominant: ranked[0] || null,
    lines,
    basis: abstract ? "Sin datos autorizados." : `Con ${total} dato${total === 1 ? "" : "s"} autorizado${total === 1 ? "" : "s"} de ${zonesUsed.length} zona${zonesUsed.length === 1 ? "" : "s"}.`,
    params: {
      palette, zoneW, energy, chaos, social, trails,
      shapes: huella?.shapes?.length ? huella.shapes : ["circulo"],
      seed: abstract ? "abstracto-" + Math.floor(Math.random() * 1e6) : JSON.stringify([records.map((r) => r.attraction + r.answer.label), huella?.colors, decides?.ending]),
      total,
    },
  };
}
