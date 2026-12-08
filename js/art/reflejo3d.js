// TU REFLEJO · nebulosa generativa (Three.js / GLSL).
// Composición principal de tejidos de luz (cintas translúcidas) + núcleo luminoso + nubes,
// complementada con redes, órbitas y partículas. Cada zona autorizada aporta su lenguaje:
// EXPLORA ramificaciones · CREA cintas constructivas · HUMANA ondas · NATURA crecimiento biomórfico · TÚ caminos personales.
// Secuencia: 0 Convergencia → 1 Transformación → 2 Revelación → 3 Contemplación.
import { THREE, createStage, disposeObject } from "./stage.js";
import { ribbonGeometry, ribbonMaterial, pearlMaterial } from "./materials.js";
import { softCloud } from "./textures.js";
import { seeded } from "../core/dom.js";
import { soften } from "./huella-params.js";

export const PHASES = [
  { id: "convergencia", label: "Convergencia", at: 0 },
  { id: "transformacion", label: "Transformación", at: 2.3 },
  { id: "revelacion", label: "Revelación", at: 4.8 },
  { id: "contemplacion", label: "Contemplación", at: 6.6 },
];
const END = 6.6;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

const PARTICLE_VERT = /* glsl */ `
attribute vec3 aStart; attribute vec3 aColor; attribute float aSize;
uniform float uConv, uTime, uPx;
varying vec3 vC; varying float vA;
void main(){
  float k = clamp(uConv * 1.15 - aSize * 0.05, 0.0, 1.0);
  vec3 p = mix(aStart, position, k);
  p += 0.05 * vec3(sin(uTime * 0.6 + position.y * 3.0), cos(uTime * 0.5 + position.x * 3.0), sin(uTime * 0.4 + position.z * 3.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * uPx * (7.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
  vC = aColor; vA = 0.25 + 0.75 * k;
}`;
const PARTICLE_FRAG = /* glsl */ `
varying vec3 vC; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.25, 0.0, d) * 0.6), a * vA);
  #include <colorspace_fragment>
}`;

function sprite(color, scale, opacity, z = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: new THREE.Color(color), transparent: true, opacity, depthWrite: false }));
  s.scale.set(scale, scale, 1); s.position.z = z; return s;
}

/** Paleta de la obra: zonas autorizadas + colores de Tu Huella; neutra si es abstracta. */
function paletteFor(interp) {
  const base = interp.params.palette.length ? interp.params.palette : ["#C9CCD6"];
  const pal = base.map((c) => soften(c, interp.abstract ? 0.1 : 0.04));
  while (pal.length < 4) pal.push(soften(pal[pal.length % base.length], 0.35 + pal.length * 0.08));
  return pal;
}

function build(interp, profile) {
  const P = interp.params, z = P.zoneW || {};
  const rnd = seeded(String(P.seed) + "reflejo");
  const pal = paletteFor(interp);
  const pick = (i) => pal[i % pal.length];
  const group = new THREE.Group();
  const A = { ribbons: [], pulses: [], clouds: [], lines: [], pearls: [], spin: [], core: null, coreHalo: null, particles: null };
  const energy = P.energy ?? 0.45;

  // Nubes (gradientes volumétricos simulados)
  for (let i = 0; i < profile.clouds; i++) {
    const a = rnd() * 6.28, r = 0.6 + rnd() * 1.6;
    const s = sprite(pick(i), 1.8 + rnd() * 1.8, 0, -0.8 - rnd() * 1.2);
    s.position.x = Math.cos(a) * r; s.position.y = Math.sin(a) * r * 0.7;
    s.userData.op = 0.18 + rnd() * 0.14; s.renderOrder = -5;
    group.add(s); A.clouds.push(s);
  }

  // Núcleo luminoso
  A.coreHalo = sprite(interp.abstract ? "#CFC8E6" : pick(0), 3.0, 0, 0.1); A.coreHalo.renderOrder = 40; group.add(A.coreHalo);
  A.coreHalo2 = sprite(interp.abstract ? "#E6DDF0" : "#F6B6DA", 1.7, 0, 0.15); A.coreHalo2.renderOrder = 40.5; group.add(A.coreHalo2);
  A.core = sprite("#ffffff", 1.2, 0, 0.2); A.core.renderOrder = 41; group.add(A.core);

  // Tejidos de luz: cintas principales que dan la silueta
  const crea = z.crea || 0, humana = z.humana || 0, natura = z.natura || 0, explora = z.explora || 0, tu = z.tu || 0;
  const mainCount = 3 + Math.min(3, crea) + (interp.abstract ? 1 : 0);
  for (let i = 0; i < mainCount; i++) {
    const pts = [];
    const turns = 5 + Math.floor(rnd() * 2), start = rnd() * 6.28, dir = rnd() > 0.5 ? 1 : -1;
    for (let k = 0; k < turns; k++) {
      const a = start + dir * k * (1.25 + rnd() * 0.5);
      const r = 0.7 + rnd() * 1.55;
      pts.push(new THREE.Vector3(Math.cos(a) * r * 1.05, (rnd() - 0.5) * 1.8, Math.sin(a) * r * 0.75));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const W = (crea ? 0.7 : 0.95) + rnd() * 0.7, tw = (rnd() - 0.5) * (crea ? 9 : 5);
    const geo = ribbonGeometry((u) => curve.getPoint(u), { seg: profile.ribbonSeg, cross: profile.ribbonCross,
      width: (u) => W * Math.pow(Math.sin(Math.PI * u), 0.8), twist: (u) => u * tw });
    const mat = ribbonMaterial({ c1: pick(i), c2: pick(i + 1), c3: pick(i + 2), opacity: 0.26 + rnd() * 0.12, stripes: crea ? 22 : 34 + Math.round(rnd() * 20),
      lineAlpha: 0.55, wave: 0.03 + energy * 0.05, waveFreq: 9 + rnd() * 8, iri: 0.45, grow: 0 });
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 10 + i;
    group.add(m); A.ribbons.push(mat);
  }

  // HUMANA · ondas: lámina ondulante amplia con pulsación
  if (humana) {
    const n = Math.min(2, humana);
    for (let i = 0; i < n; i++) {
      const tilt = (rnd() - 0.5) * 0.8, y0 = -0.4 + i * 0.6;
      const geo = ribbonGeometry((u) => new THREE.Vector3((u - 0.5) * 4.4, y0 + Math.sin(u * 6.28 + i) * 0.35, Math.cos(u * 3.14) * 0.6 - 0.2),
        { seg: profile.ribbonSeg, cross: profile.ribbonCross * 2, width: (u) => 1.3 * Math.pow(Math.sin(Math.PI * u), 0.6), twist: () => 1.2 + tilt });
      const mat = ribbonMaterial({ c1: pick(2), c2: pick(0), c3: pick(1), opacity: 0.12, stripes: 46, lineAlpha: 0.3, wave: 0.12 + energy * 0.12, waveFreq: 16, iri: 0.5, grow: 0 });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 5; m.rotation.z = tilt; group.add(m); A.ribbons.push(mat); A.pulses.push(mat);
    }
  }

  // NATURA · crecimiento biomórfico: pétalos en ángulo áureo
  if (natura) {
    const n = 4 + natura * 2, golden = 2.39996;
    for (let i = 0; i < n; i++) {
      const a = i * golden, len = 1.1 + (i / n) * 0.9, lift = (rnd() - 0.5) * 0.8;
      const geo = ribbonGeometry((u) => new THREE.Vector3(Math.cos(a) * u * len, lift * u + Math.sin(u * 3) * 0.15, Math.sin(a) * u * len * 0.7),
        { seg: Math.round(profile.ribbonSeg * 0.4), cross: profile.ribbonCross, width: (u) => 0.42 * Math.pow(Math.sin(Math.PI * u), 0.7) * (1 - u * 0.3), twist: (u) => u * 1.2 + a });
      const mat = ribbonMaterial({ c1: pick(i + 1), c2: pick(i + 2), c3: pick(i), opacity: 0.26, stripes: 22, lineAlpha: 0.4, wave: 0.03, waveFreq: 6, iri: 0.3, grow: 0 });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 20 + i; group.add(m); A.ribbons.push(mat);
    }
  }

  // Red neuronal sutil (EXPLORA la vuelve ramificada y expansiva; TÚ añade caminos personales)
  {
    const nodes = [], segs = [];
    const branches = 2 + explora * 2 + tu;
    const grow = (from, dir, depth, len) => {
      const to = from.clone().addScaledVector(dir, len);
      nodes.push(to); segs.push(from, to);
      if (depth <= 0) return;
      const kids = explora ? 2 : 1 + (rnd() > 0.6 ? 1 : 0);
      for (let k = 0; k < kids; k++) {
        const d = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 0.8)).normalize();
        grow(to, d, depth - 1, len * (0.62 + rnd() * 0.2));
      }
    };
    for (let b = 0; b < branches; b++) {
      const d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, (rnd() - 0.5) * 0.6).normalize();
      grow(d.clone().multiplyScalar(0.35), d, explora ? 3 : 2, 0.55 + rnd() * 0.35);
    }
    const g = new THREE.BufferGeometry().setFromPoints(segs);
    const lm = new THREE.LineBasicMaterial({ color: new THREE.Color(pick(0)).lerp(new THREE.Color("#ffffff"), 0.45), transparent: true, opacity: 0, depthWrite: false });
    const lines = new THREE.LineSegments(g, lm); lines.renderOrder = 30; group.add(lines); A.lines.push(lm);
    const ng = new THREE.SphereGeometry(1, 12, 8);
    nodes.forEach((v, i) => {
      if (i % (explora ? 1 : 2)) return;
      if (rnd() > 0.45) return;
      const m = new THREE.Mesh(ng, pearlMaterial(pick(i)));
      m.scale.setScalar(0.012 + rnd() * 0.014); m.position.copy(v); group.add(m); A.pearls.push(m);
    });
  }

  // Órbitas con nodos de color
  const orbitN = 2 + (tu ? 1 : 0) + (explora ? 1 : 0);
  for (let i = 0; i < orbitN; i++) {
    const rx = 1.8 + rnd() * 0.5, ry = 1.0 + rnd() * 0.5;
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, k) => new THREE.Vector3(Math.cos((k / 64) * 6.283) * rx, 0, Math.sin((k / 64) * 6.283) * ry)), true);
    const o = new THREE.Group();
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(pick(i)).lerp(new THREE.Color("#ffffff"), 0.2), transparent: true, opacity: 0, depthWrite: false });
    o.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 220, 0.008, 5, true), lm)); A.lines.push(lm);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), pearlMaterial(pick(i + 1)));
    node.position.copy(curve.getPoint(rnd())); o.add(node); A.pearls.push(node);
    o.rotation.set(1.1 + rnd() * 0.7, rnd() * 3, (rnd() - 0.5) * 0.9);
    o.userData = { curve, t: rnd(), sp: (0.008 + rnd() * 0.012) * (rnd() > 0.5 ? 1 : -1), node };
    group.add(o); A.spin.push(o);
  }

  // Partículas: convergen desde fuera hacia la composición
  {
    const n = Math.round(profile.particles * (interp.abstract ? 0.6 : 0.8 + Math.min(1, (P.total || 0) / 8) * 0.4));
    const pos = new Float32Array(n * 3), start = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    const cols = pal.map((c) => new THREE.Color(c)).concat([new THREE.Color("#ffffff")]);
    const golden = 2.39996;
    for (let i = 0; i < n; i++) {
      let x, y, zz;
      if (natura && i % 3 === 0) { const r = Math.sqrt(i / n) * 2.4, a = i * golden; x = Math.cos(a) * r; y = (rnd() - 0.5) * 0.5; zz = Math.sin(a) * r * 0.6; }
      else { const r = Math.pow(rnd(), 0.6) * 2.6, a = rnd() * 6.28, b = Math.acos(2 * rnd() - 1); x = r * Math.sin(b) * Math.cos(a) * 1.25; y = r * Math.cos(b) * 0.75; zz = r * Math.sin(b) * Math.sin(a) * 0.7; }
      pos.set([x, y, zz], i * 3);
      const sa = rnd() * 6.28, sr = 6 + rnd() * 4;
      start.set([Math.cos(sa) * sr, (rnd() - 0.5) * 6, Math.sin(sa) * sr - 2], i * 3);
      const c = cols[i % cols.length]; col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.7 + Math.pow(rnd(), 3) * 4.2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3)); g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uConv: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } }, vertexShader: PARTICLE_VERT, fragmentShader: PARTICLE_FRAG, transparent: true, depthWrite: false });
    const pts = new THREE.Points(g, m); pts.renderOrder = 35; group.add(pts); A.particles = m;
  }

  group.rotation.set(-0.15, 0, (rnd() - 0.5) * 0.3);
  return { group, A, pal };
}

/**
 * Monta Tu Reflejo con secuencia cinematográfica.
 * @param {(phase:number)=>void} onPhase  avisa del cambio de fase (sincroniza texto y sonido)
 */
export function mountReflejo3D(host, interp, { profile, onPhase } = {}) {
  host.innerHTML = `<canvas class="art-canvas" aria-label="Tu Reflejo"></canvas>`;
  const canvas = host.querySelector("canvas");
  const stage = createStage(canvas, { profile, touch: "none", distance: 9.5, fov: 32, autoRotate: 0.05, manualCamera: true });
  const { group, A } = build(interp, profile);
  stage.root.add(group);
  let phase = -1, skipped = false;

  stage.setUpdate((t) => {
    const conv = ease(t / 2.3), grow = ease((t - 1.6) / 3.0), reveal = ease((t - 4.2) / 2.0);
    const p = t >= PHASES[3].at ? 3 : t >= PHASES[2].at ? 2 : t >= PHASES[1].at ? 1 : 0;
    if (p !== phase) { phase = p; onPhase && onPhase(p); }
    A.particles.uniforms.uConv.value = conv; A.particles.uniforms.uTime.value = t;
    A.particles.uniforms.uPx.value = stage.renderer.getPixelRatio();
    A.ribbons.forEach((m) => { m.uniforms.uGrow.value = grow * 1.02; m.uniforms.uTime.value = t; });
    A.pulses.forEach((m) => { m.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 1.6); });
    A.clouds.forEach((c, i) => { if (c.userData.y0 == null) c.userData.y0 = c.position.y; c.material.opacity = c.userData.op * ease((t - 0.3) / 2.5); c.position.y = c.userData.y0 + Math.sin(t * 0.3 + i) * 0.08; });
    A.lines.forEach((m) => { m.opacity = 0.6 * conv * (0.6 + 0.4 * reveal); });
    A.pearls.forEach((m) => { m.visible = conv > 0.3; });
    A.spin.forEach((o) => { if (o.userData.t0 == null) o.userData.t0 = o.userData.t; o.userData.node.position.copy(o.userData.curve.getPoint((((o.userData.t0 + o.userData.sp * t) % 1) + 1) % 1)); });
    A.core.material.opacity = Math.min(1, conv * 0.6 + reveal * 0.4) * (0.9 + Math.sin(t * 1.4) * 0.08);
    A.coreHalo.material.opacity = 0.4 * conv + 0.45 * reveal;
    A.coreHalo2.material.opacity = 0.5 * conv + 0.4 * reveal; A.coreHalo2.scale.setScalar(1.4 + reveal * 0.8);
    A.core.scale.setScalar(0.9 + reveal * 0.5 + Math.sin(t * 1.4) * 0.05);
    A.coreHalo.scale.setScalar(2.2 + reveal * 1.4);
    // Cámara: acercamiento cinematográfico
    stage.camera.position.z = (10.4 - 2.9 * ease((t - 0.2) / 5.5)) * stage.fit;
    group.rotation.y = (1 - reveal) * 0.8 - 0.4;
  });
  stage.start();

  return {
    kind: "webgl", stage, PHASES,
    get phase() { return phase; },
    skip() { if (stage.time < END) { stage.time = END; skipped = true; } },
    get skipped() { return skipped; },
    snapshot: () => stage.snapshot(),
    renderSquare: (size) => stage.renderAt(size),
    togglePause: () => stage.togglePause(),
    reset: () => stage.reset(),
    dispose() { stage.dispose(); host.innerHTML = ""; },
  };
}
