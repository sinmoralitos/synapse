// TU HUELLA · escultura digital (Three.js / GLSL).
// Familias: orgánica (superficies fluidas), geométrica (facetas y cristales), orbital (cintas y torsiones)
// y experimental (combinación). Cada parámetro proviene de huellaParams() (relación solo artística).
import { THREE, createStage, disposeObject } from "./stage.js";
import { glassUniforms, glassMaterial, ribbonGeometry, ribbonMaterial, pearlMaterial, pointsMaterial } from "./materials.js";
import { softCloud, shadowTex, softDot } from "./textures.js";
import { huellaParams } from "./huella-params.js";
import { seeded } from "../core/dom.js";

const sig = (p) => [p.family, p.layers, p.satellites, p.orbits, p.shards, p.ribbons, p.knot.join()].join("|");

function shell(uniforms, geo, faceted, order) {
  const g = new THREE.Group();
  const back = new THREE.Mesh(geo, glassMaterial(uniforms, { side: THREE.BackSide, faceted }));
  const front = new THREE.Mesh(geo, glassMaterial(uniforms, { side: THREE.FrontSide, faceted }));
  back.renderOrder = order; front.renderOrder = order + 0.5;
  g.add(back, front);
  return g;
}

function ellipsePoint(t, rx, ry) { return new THREE.Vector3(Math.cos(t) * rx, 0, Math.sin(t) * ry); }

/** Construye la escultura completa para unos parámetros. */
function buildSculpture(p, profile) {
  const group = new THREE.Group();
  const rnd = seeded(p.seedStr + "build");
  const anim = { shells: [], satellites: [], spinners: [], ribbons: [], float: group };
  const det = profile.sphereDetail;
  const [c1, c2, c3] = p.palette;

  // Aura de color y sombra ambiental (sobre blanco)
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: new THREE.Color(c1), transparent: true, opacity: 0.35, depthWrite: false }));
  aura.scale.set(5.2, 5.2, 1); aura.position.z = -1.6; aura.renderOrder = -10; group.add(aura);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), color: new THREE.Color(c1).multiplyScalar(0.5), transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.75; shadow.scale.set(2.7, 1.1, 1); shadow.renderOrder = -9;
  anim.shadow = shadow;

  const sculpt = new THREE.Group();
  sculpt.rotation.set(p.tilt[0], p.tilt[1], p.tilt[2]);
  group.add(sculpt);

  // Núcleo orgánico multicapa
  if (p.parts.organic) {
    const geo = new THREE.IcosahedronGeometry(1, det);
    const n = p.family === "experimental" || p.family === "orbital" ? Math.max(2, p.layers - 1) : p.layers;
    const scale = p.family === "orbital" ? 0.72 : p.family === "experimental" ? 0.95 : 1.22;
    for (let i = 0; i < n; i++) {
      const k = i / Math.max(1, n - 1);
      // Capas apiladas: del segundo tono (exterior) al principal (interior), como curvas de nivel.
      const outer = new THREE.Color(c2), inner = new THREE.Color(c1);
      const lc = outer.clone().lerp(inner, Math.min(1, k * 1.2)).getHexString();
      const u = glassUniforms({
        amp: p.amp * (1 + k * 0.1), freq: p.freq, sym: p.symmetry, speed: p.speed, seed: p.seed + i * 0.22, twist: p.twist,
        stretch: p.stretch, c1: "#" + lc, c2: i % 2 ? c3 : c2, c3: c1,
        opacity: p.opacity * (0.28 + k * 0.55), lines: p.lines * 0.55, fresnel: p.fresnel, iri: p.iridescence * (1 - k * 0.5),
        lineAlpha: 0.75 - k * 0.25, rim: 0.32,
      });
      const s = shell(u, geo, false, i * 2);
      s.scale.setScalar(scale * (1 - k * 0.6));
      sculpt.add(s); anim.shells.push(u);
    }
  }

  // Cristales facetados
  if (p.parts.crystal) {
    const big = p.family === "geometrica";
    const geo = new THREE.IcosahedronGeometry(1, big ? 1 : 0).toNonIndexed();
    const u = glassUniforms({ amp: p.amp * 0.6, freq: p.freq * 0.6, sym: p.symmetry, speed: p.speed * 0.5, seed: p.seed + 9, twist: p.twist * 0.5,
      stretch: big ? p.stretch : [0.6, 0.6, 0.6], c1, c2, c3, opacity: p.opacity * 0.9, lines: p.lines * 0.6, fresnel: 1.6, iri: p.iridescence + 0.2, lineAlpha: 0.35 });
    const main = shell(u, geo, true, 20);
    main.scale.setScalar(big ? 1.02 : 0.6);
    sculpt.add(main); anim.shells.push(u);
    if (big) {
      const u2 = glassUniforms({ amp: p.amp * 0.4, freq: p.freq, sym: 1, speed: p.speed * 0.4, seed: p.seed + 3, stretch: [1, 1, 1], c1: c3, c2: c1, c3: c2, opacity: p.opacity * 1.1, lines: p.lines, fresnel: 1.4, iri: p.iridescence, lineAlpha: 0.25 });
      const inner = shell(u2, new THREE.OctahedronGeometry(1, 0).toNonIndexed(), true, 18);
      inner.scale.setScalar(0.52); inner.rotation.set(0.4, 0.7, 0.2); sculpt.add(inner); anim.shells.push(u2); anim.spinners.push([inner, 0.25]);
    }
    // Esquirlas orbitando
    const shardGeo = new THREE.OctahedronGeometry(1, 0).toNonIndexed();
    const count = big ? p.shards : Math.max(3, Math.round(p.shards * 0.6));
    for (let i = 0; i < count; i++) {
      const us = glassUniforms({ amp: 0.05, freq: 1, speed: 0, seed: i, c1: [c1, c2, c3][i % 3], c2: c3, c3: c1, opacity: 0.6, lines: 6, fresnel: 1.4, iri: p.iridescence, lineAlpha: 0.2 });
      const sh = shell(us, shardGeo, true, 22 + i);
      const a = (i / count) * Math.PI * 2 + rnd() * 0.4, r = 1.35 + rnd() * 0.45;
      sh.position.set(Math.cos(a) * r, (rnd() - 0.5) * 1.4, Math.sin(a) * r * 0.6);
      sh.scale.set(0.06 + rnd() * 0.05, 0.16 + rnd() * 0.22, 0.06 + rnd() * 0.05);
      sh.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      sculpt.add(sh); anim.spinners.push([sh, 0.3 + rnd() * 0.6]);
    }
  }

  // Cintas orbitales (nudos tóricos y trayectorias entrelazadas)
  if (p.parts.ribbons) {
    const n = p.family === "orbital" ? p.ribbons + 1 : 2;
    for (let i = 0; i < n; i++) {
      const [kp, kq] = [p.knot[0] + (i % 2), p.knot[1]];
      const R = (p.family === "orbital" ? 1.05 : 1.2) + i * 0.1, r = 0.22 + rnd() * 0.18, ph = rnd() * 6.28;
      const fn = (u) => {
        const t = u * Math.PI * 2;
        const rr = R + r * Math.cos(kq * t + ph);
        return new THREE.Vector3(rr * Math.cos(kp * t) * p.stretch[0], r * Math.sin(kq * t + ph) * 1.6 * p.stretch[1], rr * Math.sin(kp * t) * 0.8);
      };
      const geo = ribbonGeometry(fn, { seg: profile.ribbonSeg * 2, cross: Math.round(profile.ribbonCross * 0.6), closed: true,
        width: (u) => 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(u * Math.PI * 2 * kq + ph)), twist: (u) => u * Math.PI * 2 * (1 + (i % 2)) + p.twist * 2 });
      const mat = ribbonMaterial({ c1: [c1, c2, c3][i % 3], c2: [c2, c3, c1][i % 3], c3: [c3, c1, c2][i % 3], opacity: 0.28, stripes: 22, lineAlpha: 0.5, wave: 0.02 + p.amp * 0.05, waveFreq: 14, iri: p.iridescence, closed: true });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 30 + i;
      m.rotation.set(rnd() * 0.8, rnd() * 3, rnd() * 0.6);
      sculpt.add(m); anim.ribbons.push(mat); anim.spinners.push([m, (0.08 + rnd() * 0.1) * (i % 2 ? -1 : 1)]);
    }
  }

  // Brillo interior
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }));
  core.scale.set(0.9, 0.9, 1); core.renderOrder = 15; sculpt.add(core); anim.core = core;
  const core2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: softCloud(), color: new THREE.Color(c1).multiplyScalar(0.85), transparent: true, opacity: 0.85, depthWrite: false }));
  core2.scale.set(1.6, 1.6, 1); core2.renderOrder = 14; sculpt.add(core2);

  // Órbitas, trayectoria punteada y satélites
  const orbits = new THREE.Group();
  for (let i = 0; i < p.orbits; i++) {
    const rx = 1.5 + i * 0.16 + rnd() * 0.12, ry = 0.95 + rnd() * 0.3;
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, k) => ellipsePoint((k / 64) * Math.PI * 2, rx, ry)), true);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.0055, 5, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? c2 : c1).lerp(new THREE.Color("#ffffff"), 0.15), transparent: true, opacity: 0.6, depthWrite: false }));
    const o = new THREE.Group(); o.add(tube);
    o.rotation.set(0.9 + rnd() * 0.9, rnd() * 3, (rnd() - 0.5) * 0.8);
    o.userData = { rx, ry };
    orbits.add(o);
  }
  // Trayectoria punteada
  {
    const pts = [], cols = [];
    const rx = 1.72, ry = 1.2, col = new THREE.Color(c2);
    for (let k = 0; k < 90; k++) { const v = ellipsePoint((k / 90) * Math.PI * 2, rx, ry); pts.push(v.x, v.y, v.z); cols.push(col.r, col.g, col.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const dots = new THREE.Points(g, pointsMaterial({ size: 0.035, opacity: 0.8, map: softDot() }));
    const o = new THREE.Group(); o.add(dots); o.rotation.set(-0.5 + rnd() * 0.3, rnd() * 3, 0.4); orbits.add(o);
  }
  group.add(orbits);
  for (let i = 0; i < p.satellites; i++) {
    const o = orbits.children[i % Math.max(1, p.orbits)];
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045 + rnd() * 0.05, 24, 16), pearlMaterial([c1, c2, c3][i % 3]));
    o.add(m);
    anim.satellites.push({ m, rx: o.userData.rx || 1.8, ry: o.userData.ry || 1.2, ph: rnd() * 6.28, sp: (0.15 + rnd() * 0.25) * (rnd() > 0.5 ? 1 : -1) });
  }
  // Polvo de estrellas
  {
    const n = Math.round(40 * profile.layers), pts = [], cols = [], cc = [new THREE.Color(c1), new THREE.Color(c2), new THREE.Color(c3)];
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, r = 1.6 + rnd() * 1.1, y = (rnd() - 0.5) * 2.6;
      pts.push(Math.cos(a) * r, y, Math.sin(a) * r * 0.7); const c = cc[i % 3]; cols.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    group.add(new THREE.Points(g, pointsMaterial({ size: 0.04, opacity: 0.7, map: softDot() })));
  }
  return { group, shadow, anim };
}

/**
 * Monta Tu Huella 3D dentro de host. Devuelve la misma interfaz que el modo 2D.
 */
export function mountHuella3D(host, data, { profile, interactive = true } = {}) {
  host.innerHTML = `<canvas class="art-canvas" aria-label="Escultura de Tu Huella"></canvas>`;
  const canvas = host.querySelector("canvas");
  const stage = createStage(canvas, { profile, interactive, distance: 8.2, fov: 30, autoRotate: 0.1 });
  let params = huellaParams(data), built = null, target = null, signature = "";

  function rebuild() {
    if (built) { stage.root.remove(built.group); stage.scene.remove(built.shadow); disposeObject(built.group); disposeObject(built.shadow); }
    built = buildSculpture(params, profile);
    stage.root.add(built.group); stage.scene.add(built.shadow);
    signature = sig(params); target = null;
  }
  rebuild();

  // Transición fluida de parámetros continuos (sin reconstruir la geometría)
  function lerpUniforms(k) {
    if (!target) return;
    const t = target, a = built.anim;
    built.anim.shells.forEach((u, i) => {
      u.uAmp.value += (t.amp * (1 - (i / 6) * 0.35) - u.uAmp.value) * k;
      u.uFreq.value += (t.freq - u.uFreq.value) * k;
      u.uSym.value += (t.symmetry - u.uSym.value) * k;
      u.uSpeed.value += (t.speed - u.uSpeed.value) * k;
      u.uTwist.value += (t.twist - u.uTwist.value) * k;
      u.uOpacity.value += (t.opacity * (0.28 + (i / 6) * 0.55) - u.uOpacity.value) * k;
      u.uFresnel.value += (t.fresnel - u.uFresnel.value) * k;
      const kk = Math.min(1, (i / Math.max(1, a.shells.length - 1)) * 1.2);
      const c1 = new THREE.Color(t.palette[1]).lerp(new THREE.Color(t.palette[0]), kk);
      u.uC1.value.lerp(c1, k); u.uC2.value.lerp(new THREE.Color(t.palette[i % 2 ? 2 : 1]), k); u.uC3.value.lerp(new THREE.Color(t.palette[0]), k);
    });
  }

  stage.setUpdate((t) => {
    const a = built.anim;
    lerpUniforms(0.08);
    a.shells.forEach((u) => { u.uTime.value = t; });
    a.ribbons.forEach((m) => { m.uniforms.uTime.value = t; });
    a.spinners.forEach(([o, s]) => {
      if (!o.userData.r0) o.userData.r0 = o.rotation.clone();
      o.rotation.y = o.userData.r0.y + s * t * 0.24; o.rotation.x = o.userData.r0.x + s * t * 0.12;
    });
    a.satellites.forEach((s) => { const ang = s.ph + t * s.sp; s.m.position.set(Math.cos(ang) * s.rx, 0, Math.sin(ang) * s.ry); });
    const fl = Math.sin(t * 0.7) * 0.07;
    built.group.position.y = fl;
    built.shadow.material.opacity = 0.3 - fl * 0.8;
    built.shadow.scale.set(2.7 - fl * 2, 1.1 - fl, 1);
    a.core.material.opacity = 0.85 + Math.sin(t * 1.3) * 0.1;
  });
  stage.start();

  return {
    kind: "webgl", stage, get params() { return params; },
    /** force: reconstruye con la semilla exacta (composición final reproducible). */
    update(next, { force = false } = {}) {
      const np = huellaParams(next);
      const changed = force || sig(np) !== signature;
      params = np;
      if (changed) rebuild(); else target = np;
    },
    snapshot: () => stage.snapshot(),
    renderSquare: (size) => stage.renderAt(size),
    togglePause: () => stage.togglePause(),
    reset: () => stage.reset(),
    dispose() { stage.dispose(); host.innerHTML = ""; },
  };
}
