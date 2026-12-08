// IDENTIDAD VIVA · esfera personal de cristal (Three.js).
// Representa la evolución de la visita: cada experiencia distinta añade una estructura interior con
// el lenguaje de su zona; las decisiones guardadas añaden partículas; las zonas visitadas, órbitas.
// No es un diagnóstico de personalidad.
import { THREE, createStage, disposeObject } from "./stage.js";
import { glassUniforms, glassMaterial, ribbonGeometry, ribbonMaterial, pearlMaterial, pointsMaterial } from "./materials.js";
import { softCloud, shadowTex, softDot } from "./textures.js";
import { seeded } from "../core/dom.js";
import { ZONES } from "../data/park.js";
import { soften } from "./huella-params.js";

function shell(uniforms, geo, order, faceted = false) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo, glassMaterial(uniforms, { side: THREE.BackSide, faceted }));
  const f = new THREE.Mesh(geo, glassMaterial(uniforms, { side: THREE.FrontSide, faceted }));
  b.renderOrder = order; f.renderOrder = order + 0.5; g.add(b, f); return g;
}

/** Firma del estado que afecta a la esfera (para reconstruir solo si cambia). */
export function identitySignature(s) {
  return JSON.stringify([Object.keys(s.completions).sort(), s.records.length, s.huella?.colors || [], s.decides.runs.length]);
}

function build(s, profile) {
  const ids = Object.keys(s.completions).filter((id) => s.completions[id] && ZONES[s.completions[id].zone]).sort((a, b) => s.completions[a].firstAt - s.completions[b].firstAt);
  const n = ids.length;
  const zones = [...new Set(ids.map((id) => s.completions[id].zone))];
  const rnd = seeded("identidad" + ids.join());
  const group = new THREE.Group();
  const anim = { shells: [], floaters: [], ribbons: [], spin: [] };
  const zc = (z) => soften(ZONES[z].color, 0.15);
  const tint = zones.length ? zc(zones[zones.length - 1]) : "#CFC8F2";

  // Sombra ambiental
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), color: new THREE.Color(tint).multiplyScalar(0.45), transparent: true, opacity: 0.3, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.45; shadow.scale.set(2.2, 0.8, 1);

  // Halo y núcleo luminoso (crece con la visita)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: new THREE.Color(tint), transparent: true, opacity: 0.25 + Math.min(0.35, n * 0.04), depthWrite: false }));
  halo.scale.set(3.2 + n * 0.08, 3.2 + n * 0.08, 1); halo.position.z = -1.2; halo.renderOrder = -5; group.add(halo);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }));
  core.scale.setScalar(0.5 + n * 0.05); core.renderOrder = 8; group.add(core); anim.core = core;
  const coreTint = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: new THREE.Color(tint).multiplyScalar(0.95), transparent: true, opacity: 0.75, depthWrite: false }));
  coreTint.scale.setScalar(0.9 + n * 0.07); coreTint.renderOrder = 7; group.add(coreTint);

  // Capas de color interiores (más capas con más experiencias)
  const layers = Math.min(3, Math.floor(n / 3));
  for (let i = 0; i < layers; i++) {
    const z = zones[i % zones.length];
    const u = glassUniforms({ amp: 0.22, freq: 1.4, speed: 0.12, seed: i * 3 + 1, c1: zc(z), c2: soften(zc(z), 0.3), c3: soften(zc(z), 0.5), opacity: 0.3, lines: 8, fresnel: 2, iri: 0.4, lineAlpha: 0.3, rim: 0.2 });
    const sh = shell(u, new THREE.IcosahedronGeometry(1, Math.round(profile.sphereDetail * 0.6)), 2 + i * 2);
    sh.scale.setScalar(0.66 - i * 0.13); group.add(sh); anim.shells.push(u);
  }

  // Estructuras flotantes: una por experiencia distinta, con el lenguaje de su zona
  ids.forEach((id, i) => {
    const z = s.completions[id].zone, col = zc(z);
    const a = i * 2.39996 + rnd(), r = 0.3 + rnd() * 0.26, y = (rnd() - 0.5) * 0.8;
    const holder = new THREE.Group(); holder.scale.setScalar(1.45);
    holder.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    let obj;
    if (z === "explora") {
      const segs = [], o = new THREE.Vector3();
      for (let k = 0; k < 5; k++) { const d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(0.12 + rnd() * 0.08); segs.push(o.clone(), d); const e = d.clone().add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.12)); segs.push(d, e); }
      obj = new THREE.Group();
      obj.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs), new THREE.LineBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: 0.85 })));
      segs.forEach((v, k) => { if (k % 2) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), pearlMaterial(col)); p.position.copy(v); obj.add(p); } });
    } else if (z === "crea") {
      const geo = ribbonGeometry((u) => { const t = u * 6.283; return new THREE.Vector3(Math.cos(2 * t) * (0.14 + 0.05 * Math.cos(3 * t)), Math.sin(3 * t) * 0.06, Math.sin(2 * t) * (0.14 + 0.05 * Math.cos(3 * t))); },
        { seg: 160, cross: 6, closed: true, width: () => 0.05, twist: (u) => u * 12 });
      const m = ribbonMaterial({ c1: col, c2: soften(col, 0.25), c3: col, opacity: 0.7, stripes: 5, lineAlpha: 0.3, wave: 0, closed: true });
      obj = new THREE.Mesh(geo, m); obj.renderOrder = 12; anim.ribbons.push(m);
    } else if (z === "humana") {
      const geo = ribbonGeometry((u) => { const t = u * 6.283; return new THREE.Vector3(Math.cos(t) * 0.16, Math.sin(t * 6) * 0.025, Math.sin(t) * 0.16); },
        { seg: 160, cross: 6, closed: true, width: () => 0.045, twist: () => 1.57 });
      const m = ribbonMaterial({ c1: col, c2: soften(col, 0.4), c3: col, opacity: 0.6, stripes: 4, lineAlpha: 0.45, wave: 0.02, waveFreq: 30, closed: true });
      obj = new THREE.Mesh(geo, m); obj.renderOrder = 12; anim.ribbons.push(m);
    } else if (z === "natura") {
      const u = glassUniforms({ amp: 0.45, freq: 2.2, speed: 0.25, seed: i + 2, c1: col, c2: soften(col, 0.35), c3: "#ffffff", opacity: 0.6, lines: 5, fresnel: 1.6, iri: 0.3, lineAlpha: 0.3 });
      obj = shell(u, new THREE.IcosahedronGeometry(1, 16), 12); obj.scale.setScalar(0.11); anim.shells.push(u);
    } else {
      const u = glassUniforms({ amp: 0.05, freq: 1, speed: 0, seed: i, c1: col, c2: "#ffffff", c3: soften(col, 0.4), opacity: 0.7, lines: 4, fresnel: 1.4, iri: 0.6, lineAlpha: 0.2 });
      obj = shell(u, new THREE.OctahedronGeometry(1, 0).toNonIndexed(), 12, true); obj.scale.set(0.08, 0.13, 0.08); anim.shells.push(u);
    }
    holder.add(obj); group.add(holder);
    anim.floaters.push({ o: holder, inner: obj, y, ph: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 });
  });

  // Partículas interiores: decisiones guardadas y colores de Tu Huella
  {
    const count = 24 + s.records.length * 14 + (s.huella ? 20 : 0) + n * 6;
    const pts = [], cols = [];
    const palette = [...zones.map(zc), ...(s.huella?.colors || []).map((c) => soften(c, 0.2)), "#ffffff"];
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rnd(), 0.5) * 0.82, a = rnd() * 6.28, b = Math.acos(2 * rnd() - 1);
      pts.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
      const c = new THREE.Color(palette[i % palette.length]); cols.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const p = new THREE.Points(g, pointsMaterial({ size: 0.035, opacity: 0.9, map: softDot() })); p.renderOrder = 9; group.add(p); anim.dust = p;
  }

  // Esfera de cristal exterior
  const su = glassUniforms({ amp: 0.012 + n * 0.002, freq: 1.2, speed: 0.15, seed: 5, c1: "#E8E4F8", c2: soften(tint, 0.35), c3: "#E9F5F8", opacity: 0.07, lines: 5 + n * 0.5, fresnel: 2.2, iri: 0.8, lineAlpha: 0.05 + Math.min(0.08, n * 0.008), rim: 0.5 });
  group.add(shell(su, new THREE.IcosahedronGeometry(1, profile.sphereDetail), 20)); anim.shells.push(su);
  // Reflejo especular del cristal
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }));
  glint.scale.set(0.55, 0.32, 1); glint.position.set(-0.42, 0.55, 0.9); glint.renderOrder = 25; group.add(glint); anim.glint = glint;

  // Órbitas delicadas: una por zona visitada
  const orbitZones = zones.length ? zones : [null];
  orbitZones.forEach((z, i) => {
    const rx = 1.28 + i * 0.07, ry = 1.28 + i * 0.07;
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, k) => new THREE.Vector3(Math.cos((k / 48) * 6.283) * rx, 0, Math.sin((k / 48) * 6.283) * ry)), true);
    const o = new THREE.Group();
    o.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0045, 4, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(z ? zc(z) : "#D6D2EA"), transparent: true, opacity: z ? 0.75 : 0.4, depthWrite: false })));
    if (z) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), pearlMaterial(zc(z))); p.position.copy(curve.getPoint(rnd())); o.add(p); o.userData.node = p; o.userData.curve = curve; o.userData.t = rnd(); }
    o.rotation.set(1.2 + rnd() * 0.6, rnd() * 3, (rnd() - 0.5) * 0.9);
    group.add(o); anim.spin.push(o);
  });
  return { group, shadow, anim, n };
}

export function mountIdentity3D(host, getState, { profile } = {}) {
  host.innerHTML = `<canvas class="art-canvas" aria-label="Identidad viva: esfera que evoluciona con tu visita"></canvas>`;
  const canvas = host.querySelector("canvas");
  const stage = createStage(canvas, { profile, distance: 7.3, fov: 30, autoRotate: 0.12 });
  let built = null, sigv = "";
  function rebuild() {
    const s = getState();
    if (built) { stage.root.remove(built.group); stage.scene.remove(built.shadow); disposeObject(built.group); disposeObject(built.shadow); }
    built = build(s, profile); sigv = identitySignature(s);
    stage.root.add(built.group); stage.scene.add(built.shadow);
  }
  rebuild();
  stage.setUpdate((t) => {
    const a = built.anim, vary = 0.4 + built.n * 0.08;
    a.shells.forEach((u) => { u.uTime.value = t; });
    a.ribbons.forEach((m) => { m.uniforms.uTime.value = t; });
    a.floaters.forEach((f, i) => { f.o.position.y = f.y + Math.sin(t * f.sp * vary + f.ph) * 0.06; f.inner.rotation.y = t * 0.24 * (1 + (i % 3)); f.inner.rotation.x = t * 0.12 * vary; });
    a.spin.forEach((o) => { if (o.userData.node) { if (o.userData.t0 == null) o.userData.t0 = o.userData.t; o.userData.node.position.copy(o.userData.curve.getPoint((o.userData.t0 + t * 0.07) % 1)); } });
    if (a.dust) a.dust.rotation.y = t * 0.05 * vary;
    a.core.material.opacity = 0.82 + Math.sin(t * 1.2) * 0.1;
    const fl = Math.sin(t * 0.6) * 0.05; built.group.position.y = fl; built.shadow.material.opacity = 0.3 - fl;
  });
  stage.start();
  return {
    kind: "webgl", stage,
    refresh() { if (identitySignature(getState()) !== sigv) rebuild(); },
    togglePause: () => stage.togglePause(), reset: () => stage.reset(),
    renderSquare: (size) => stage.renderAt(size),
    dispose() { stage.dispose(); host.innerHTML = ""; },
  };
}
