// Escenario WebGL compartido por las obras 3D (Three.js local).
// Gestiona: tamaño y DPR limitado, bucle con pausa fuera de pantalla, gestos táctiles con inercia,
// monitor de rendimiento adaptativo, pérdida de contexto, exportación del estado exacto y liberación.
import * as THREE from "three";
import { reducedMotion } from "./quality.js";

export { THREE };

export function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    mats.forEach((m) => {
      for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); }
      if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture) v.dispose(); }
      m.dispose();
    });
  });
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} o  profile, fov, distance, interactive, touch ("pan-y" | "none"), autoRotate
 */
export function createStage(canvas, o = {}) {
  const profile = o.profile;
  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true, antialias: profile.name !== "low", premultipliedAlpha: true,
    powerPreference: "high-performance", preserveDrawingBuffer: false,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(o.fov || 30, 1, 0.1, 100);
  const baseDist = o.distance || 6.5;
  camera.position.set(0, 0, baseDist);
  const root = new THREE.Group();
  scene.add(root);

  let ratio = Math.min(window.devicePixelRatio || 1, profile.dpr);
  let w = 1, h = 1, raf = 0, running = true, visible = true, lost = false, paused = false;
  let update = null, last = performance.now(), t = 0;
  const reduce = reducedMotion();

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // En pantallas verticales la cámara se aleja para que la obra quepa a lo ancho.
    stage.fit = camera.aspect < 1 ? Math.min(2.2, 1 / Math.pow(camera.aspect, 0.85)) : 1;
    if (!o.manualCamera) camera.position.z = baseDist * stage.fit;
    renderOnce();
  }

  // ---------------------------------------------------------- Gestos
  const ctl = { yaw: 0, pitch: 0, vy: 0, vp: 0, dragging: false, axis: null, x: 0, y: 0, id: null, lastTap: 0 };
  canvas.style.touchAction = o.touch || "pan-y";
  const onDown = (e) => {
    if (o.interactive === false) return;
    ctl.id = e.pointerId; ctl.x = e.clientX; ctl.y = e.clientY; ctl.axis = e.pointerType === "mouse" ? "both" : null; ctl.dragging = true;
    const now = performance.now();
    if (now - ctl.lastTap < 300) reset();
    ctl.lastTap = now;
  };
  const onMove = (e) => {
    if (!ctl.dragging || e.pointerId !== ctl.id) return;
    const dx = e.clientX - ctl.x, dy = e.clientY - ctl.y;
    if (!ctl.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      // En pantallas con scroll, un gesto vertical se deja al navegador.
      ctl.axis = Math.abs(dx) > Math.abs(dy) || o.touch === "none" ? "both" : "scroll";
      if (ctl.axis === "scroll") { ctl.dragging = false; return; }
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    ctl.x = e.clientX; ctl.y = e.clientY;
    ctl.vy = dx * 0.006; ctl.vp = (o.touch === "none" || e.pointerType === "mouse") ? dy * 0.004 : 0;
    ctl.yaw += ctl.vy; ctl.pitch = Math.max(-0.9, Math.min(0.9, ctl.pitch + ctl.vp));
  };
  const onUp = () => { ctl.dragging = false; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  function reset() { ctl.yaw = 0; ctl.pitch = 0; ctl.vy = 0; ctl.vp = 0; }

  // ---------------------------------------------------------- Rendimiento
  const perf = { frames: 0, acc: 0, checks: 0 };
  function monitor(dt) {
    perf.frames++; perf.acc += dt;
    if (perf.acc < 2000) return;
    const fps = (perf.frames * 1000) / perf.acc;
    perf.frames = 0; perf.acc = 0; perf.checks++;
    stage.fps = Math.round(fps);
    if (fps < 28 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.8); resize();
      o.onDegrade && o.onDegrade(fps, ratio);
    }
  }

  // ---------------------------------------------------------- Bucle
  function renderOnce() { if (!lost) renderer.render(scene, camera); }
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - last); last = now;
    if (!visible || document.hidden || lost) return;
    if (!ctl.dragging) {
      ctl.yaw += ctl.vy; ctl.pitch = Math.max(-0.9, Math.min(0.9, ctl.pitch + ctl.vp));
      ctl.vy *= 0.94; ctl.vp *= 0.9;
      if (!paused && !reduce) ctl.yaw += (o.autoRotate ?? 0.08) * dt * 0.001;
    }
    root.rotation.y = ctl.yaw; root.rotation.x = ctl.pitch;
    if (!paused) t += dt * 0.001 * (reduce ? 0.25 : 1);
    update && update(t, dt);
    renderOnce();
    monitor(dt);
  }

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);
  const onLost = (e) => { e.preventDefault(); lost = true; };
  const onRestored = () => { lost = false; resize(); o.onRestore && o.onRestore(); };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  const stage = {
    THREE, scene, camera, root, renderer, profile, fps: null, canvas, fit: 1,
    get time() { return t; }, set time(v) { t = v; },
    get paused() { return paused; },
    setUpdate(fn) { update = fn; },
    start() { resize(); last = performance.now(); raf = requestAnimationFrame(frame); },
    reset, renderOnce,
    togglePause() { paused = !paused; return paused; },
    setDistance(d) { camera.position.z = d; },
    baseDist,
    /** Renderiza el estado exacto en un lienzo cuadrado de `size` px (para exportar). */
    renderAt(size = 1080) {
      const prev = { w, h, ratio };
      renderer.setPixelRatio(1); renderer.setSize(size, size, false);
      const z0 = camera.position.z;
      root.rotation.y = ctl.yaw; root.rotation.x = ctl.pitch;
      update && update(t, 0);           // estado exacto del instante actual
      camera.aspect = 1; camera.updateProjectionMatrix();
      if (!o.manualCamera) camera.position.z = baseDist; else camera.position.z = z0 / (stage.fit || 1);
      renderer.render(scene, camera);
      camera.position.z = z0;
      const out = document.createElement("canvas"); out.width = size; out.height = size;
      out.getContext("2d").drawImage(renderer.domElement, 0, 0);
      renderer.setPixelRatio(prev.ratio); renderer.setSize(prev.w, prev.h, false);
      camera.aspect = prev.w / prev.h; camera.updateProjectionMatrix(); renderOnce();
      return out;
    },
    snapshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL("image/png"); },
    dispose() {
      running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      disposeObject(scene);
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch (_) {}
      stage.disposed = true;
    },
    disposed: false,
  };
  return stage;
}
