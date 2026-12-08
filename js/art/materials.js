// Materiales de cristal esmerilado (GLSL) compartidos por las obras.
import { THREE } from "./stage.js";
import { SIMPLEX, IRIDESCENT } from "./glsl.js";

/* --------------------------------------------------------------- Escultura (blob) */
const BLOB_VERT = /* glsl */ `
uniform float uTime, uAmp, uFreq, uSym, uSpeed, uSeed, uTwist, uPulse;
uniform vec3 uStretch;
varying vec3 vWorld; varying vec3 vNormalW; varying vec3 vLocal; varying float vField;
${SIMPLEX}
float field(vec3 p){
  vec3 q = mix(p, vec3(abs(p.x), p.y, p.z), uSym);
  float t = uTime * uSpeed;
  return snoise(q * uFreq + vec3(uSeed, uSeed * 0.37, t)) * 0.72
       + snoise(q * uFreq * 1.9 + vec3(-uSeed, t * 1.3, uSeed * 0.21)) * 0.18;
}
vec3 shape(vec3 p){
  float n = field(p);
  vec3 d = p * (1.0 + uAmp * n * (1.0 + uPulse));
  d *= uStretch;
  float a = d.y * uTwist; float c = cos(a), s = sin(a);
  d.xz = mat2(c, -s, s, c) * d.xz;
  return d;
}
void main(){
  vec3 p = normalize(position);
  #ifdef FACETED
    vec3 d0 = shape(p);
    vField = field(p);
    vNormalW = vec3(0.0);
  #else
    vec3 ref = abs(p.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 t = normalize(cross(p, ref)); vec3 b = normalize(cross(p, t));
    float e = 0.006;
    vec3 d0 = shape(p); vec3 d1 = shape(normalize(p + t * e)); vec3 d2 = shape(normalize(p + b * e));
    vec3 n = normalize(cross(d1 - d0, d2 - d0));
    if (dot(n, d0) < 0.0) n = -n;
    vField = field(p);
    vNormalW = normalize(mat3(modelMatrix) * n);
  #endif
  vLocal = d0;
  vec4 wp = modelMatrix * vec4(d0, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const GLASS_FRAG = /* glsl */ `
uniform vec3 uC1, uC2, uC3; uniform float uOpacity, uLines, uFresnel, uIri, uLineAlpha, uTime, uReveal, uRim;
uniform vec3 uLightDir;
varying vec3 vWorld; varying vec3 vNormalW; varying vec3 vLocal; varying float vField;
${IRIDESCENT}
void main(){
  vec3 V = normalize(cameraPosition - vWorld);
  #ifdef FACETED
    vec3 N = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (dot(N, V) < 0.0) N = -N;
  #else
    vec3 N = normalize(vNormalW); if (!gl_FrontFacing) N = -N;
  #endif
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fr = pow(1.0 - ndv, uFresnel);
  float g = clamp(0.5 + 0.42 * vLocal.y + 0.22 * vLocal.x, 0.0, 1.0);
  vec3 col = mix(uC1, uC2, smoothstep(0.05, 0.95, g));
  col = mix(col, uC3, smoothstep(-0.25, 0.85, vField) * 0.55);
  col = mix(col, col * 0.78 + uC1 * 0.18, ndv * 0.4);                 // profundidad interior
  col = mix(col, uC2, smoothstep(0.15, 0.9, fr) * 0.55);                     // bordes en el segundo tono
  col = mix(col, iridescent(fr * 0.9 + vLocal.y * 0.25 + uTime * 0.02), fr * uIri * 0.35);
  vec3 L = normalize(uLightDir);
  float dif = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 70.0);
  col += dif * 0.06 + spec * 0.55;
  col = mix(col, vec3(1.0), pow(fr, 2.5) * 0.45);                      // borde de cristal
  // Contornos topográficos
  // contornos topográficos: anillos ondulados alrededor del centro + flujo diagonal
  float rad = length(vLocal.xy * vec2(1.0, 0.82));
  float hgt = rad * uLines * 0.55 + (vLocal.y * 0.5 + vLocal.x * 0.2) * uLines * 0.25 + vField * 2.2;
  float dist = abs(fract(hgt) - 0.5);
  float wdt = max(fwidth(hgt), 0.0001);
  float line = smoothstep(0.5 - wdt * 1.1, 0.5, dist) * smoothstep(0.0, 0.25, 1.0 - wdt * 3.0);
  col = mix(col, vec3(1.0), line * uLineAlpha);
  float alpha = uOpacity * (0.42 + 0.58 * fr) + line * uLineAlpha * 0.55 + spec * 0.35 + pow(fr, 3.0) * uRim;
  alpha *= uReveal;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

export function glassUniforms(p = {}) {
  const c = (h) => new THREE.Color(h);
  return {
    uTime: { value: 0 }, uAmp: { value: p.amp ?? 0.3 }, uFreq: { value: p.freq ?? 1.2 }, uSym: { value: p.sym ?? 0 },
    uSpeed: { value: p.speed ?? 0.1 }, uSeed: { value: p.seed ?? 1 }, uTwist: { value: p.twist ?? 0 }, uPulse: { value: 0 },
    uStretch: { value: new THREE.Vector3(...(p.stretch || [1, 1, 1])) },
    uC1: { value: c(p.c1 || "#b9a8ff") }, uC2: { value: c(p.c2 || "#a9e6f0") }, uC3: { value: c(p.c3 || "#e8dcff") },
    uOpacity: { value: p.opacity ?? 0.5 }, uLines: { value: p.lines ?? 10 }, uFresnel: { value: p.fresnel ?? 2 },
    uIri: { value: p.iri ?? 0.5 }, uLineAlpha: { value: p.lineAlpha ?? 0.5 }, uReveal: { value: 1 }, uRim: { value: p.rim ?? 0 },
    uLightDir: { value: new THREE.Vector3(-0.5, 0.8, 0.6) },
  };
}

/** Material de cristal para la escultura. side: THREE.FrontSide | BackSide. */
export function glassMaterial(uniforms, { side = THREE.FrontSide, faceted = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms, vertexShader: BLOB_VERT, fragmentShader: GLASS_FRAG,
    transparent: true, depthWrite: false, side, defines: faceted ? { FACETED: 1 } : {},
  });
}

/* --------------------------------------------------------------- Cintas / tejidos */
const RIBBON_VERT = /* glsl */ `
uniform float uTime, uWave, uWaveFreq, uPulse;
attribute vec3 aNormal2;
varying vec2 vUv; varying vec3 vWorld; varying vec3 vN;
void main(){
  vUv = uv;
  vec3 p = position;
  float w = sin(uv.x * uWaveFreq + uTime * 1.3) * sin(3.14159 * uv.y) * uWave * (1.0 + uPulse);
  p += aNormal2 * w;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz; vN = normalize(mat3(modelMatrix) * aNormal2);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const RIBBON_FRAG = /* glsl */ `
uniform vec3 uC1, uC2, uC3; uniform float uOpacity, uStripes, uLineAlpha, uGrow, uIri, uTime, uClosed;
varying vec2 vUv; varying vec3 vWorld; varying vec3 vN;
${IRIDESCENT}
void main(){
  if (vUv.x > uGrow) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float fr = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 1.6);
  vec3 col = vUv.x < 0.5 ? mix(uC1, uC2, vUv.x * 2.0) : mix(uC2, uC3, vUv.x * 2.0 - 1.0);
  col = mix(col, iridescent(vUv.x * 1.3 + fr + uTime * 0.03), uIri * 0.35 + fr * 0.2);
  col = mix(col, vec3(1.0), fr * 0.35);
  float edge = pow(sin(3.14159 * vUv.y), 0.7);
  float ends = uClosed > 0.5 ? 1.0 : smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
  float tip = smoothstep(uGrow, uGrow - 0.05, vUv.x);
  float s = abs(fract(vUv.y * uStripes) - 0.5);
  float wdt = fwidth(vUv.y * uStripes);
  float line = smoothstep(0.5 - wdt * 1.2, 0.5, s);
  // bordes nítidos del tejido
  float ev = min(vUv.y, 1.0 - vUv.y);
  float ew = fwidth(vUv.y);
  float border = 1.0 - smoothstep(ew * 0.5, ew * 2.2, ev);
  vec3 lineCol = mix(col * 0.82, vec3(1.0), 0.55);
  col = mix(col, lineCol, line * 0.6);
  col = mix(col, vec3(1.0), border * 0.8);
  float alpha = (uOpacity * (0.35 + 0.65 * fr) * edge + line * uLineAlpha * (0.4 + 0.6 * edge) + border * 0.75) * ends * tip;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

export function ribbonMaterial(p = {}) {
  const c = (h) => new THREE.Color(h);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uWave: { value: p.wave ?? 0.04 }, uWaveFreq: { value: p.waveFreq ?? 12 }, uPulse: { value: 0 },
      uC1: { value: c(p.c1) }, uC2: { value: c(p.c2) }, uC3: { value: c(p.c3) },
      uOpacity: { value: p.opacity ?? 0.35 }, uStripes: { value: p.stripes ?? 40 }, uLineAlpha: { value: p.lineAlpha ?? 0.35 },
      uGrow: { value: p.grow ?? 1 }, uIri: { value: p.iri ?? 0.4 }, uClosed: { value: p.closed ? 1 : 0 },
    },
    vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
}

/**
 * Geometría de cinta a lo largo de una curva fn(u) → Vector3.
 * width(u) y twist(u) controlan el ancho y la torsión.
 */
export function ribbonGeometry(fn, { seg = 200, cross = 16, width = () => 0.2, twist = () => 0, closed = false } = {}) {
  const pos = [], nrm = [], uvs = [], idx = [];
  const P = new THREE.Vector3(), Pa = new THREE.Vector3(), Pb = new THREE.Vector3();
  const T = new THREE.Vector3(), R = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), NN = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, e = 1 / (seg * 2);
    P.copy(fn(u)); Pa.copy(fn(closed ? (u - e + 1) % 1 : Math.max(0, u - e))); Pb.copy(fn(closed ? (u + e) % 1 : Math.min(1, u + e)));
    T.subVectors(Pb, Pa).normalize();
    R.copy(P).lengthSq() < 1e-4 ? R.copy(up) : R.copy(P).normalize();
    N.crossVectors(T, R); if (N.lengthSq() < 1e-6) N.crossVectors(T, up); N.normalize();
    B.crossVectors(T, N).normalize();
    const a = twist(u), ca = Math.cos(a), sa = Math.sin(a);
    D.copy(N).multiplyScalar(ca).addScaledVector(B, sa);
    NN.copy(B).multiplyScalar(ca).addScaledVector(N, -sa);
    const wd = width(u);
    for (let j = 0; j <= cross; j++) {
      const v = j / cross;
      pos.push(P.x + D.x * (v - 0.5) * wd, P.y + D.y * (v - 0.5) * wd, P.z + D.z * (v - 0.5) * wd);
      nrm.push(NN.x, NN.y, NN.z);
      uvs.push(u, v);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < cross; j++) {
    const a = i * (cross + 1) + j, b = a + cross + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aNormal2", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return g;
}

/* --------------------------------------------------------------- Perla (satélites) */
export function pearlMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(color) } },
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uC; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 V = normalize(cameraPosition - vW); float ndv = clamp(dot(normalize(vN), V),0.,1.);
        vec3 L = normalize(vec3(-0.5,0.8,0.6)); float d = max(dot(normalize(vN),L),0.);
        vec3 col = mix(uC*0.8, mix(uC, vec3(1.0), 0.55), d); col = mix(col, vec3(1.0), pow(1.0-ndv,2.5)*0.6);
        col += pow(max(dot(normalize(vN), normalize(L+V)),0.),40.)*0.7;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/* --------------------------------------------------------------- Partículas suaves */
export function pointsMaterial({ size = 0.05, opacity = 0.9, map, sizeAttenuation = true } = {}) {
  return new THREE.PointsMaterial({ size, map, vertexColors: true, transparent: true, opacity, depthWrite: false, sizeAttenuation, alphaTest: 0.01 });
}
