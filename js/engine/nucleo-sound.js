// El Núcleo · paisaje sonoro generativo (Web Audio). Solo se activa por acción del visitante.
import { seeded } from "../core/dom.js";

const ROOT_SEMITONE = { explora: 0, crea: 2, humana: -3, natura: 5, tu: 7 };

export function createSound(interp) {
  const { energy, seed } = interp.params;
  const rnd = seeded(seed + "audio");
  let ctx = null, master = null, timer = null, pads = [], lp = null;

  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.5);

    lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700 + energy * 1800; lp.Q.value = 0.6;
    lp.connect(master);

    const semi = ROOT_SEMITONE[interp.dominant] ?? 0;
    const base = 110 * Math.pow(2, semi / 12);
    const scale = energy > 0.5 ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];

    // Pad: fundamental, quinta y octava con respiración lenta
    [[1, "sine", 0.16], [1.5, "triangle", 0.06], [2, "sine", 0.07]].forEach(([mult, type, vol], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = base * mult; o.detune.value = (i - 1) * 6;
      const gn = ctx.createGain(); gn.gain.value = vol;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.03;
      const lg = ctx.createGain(); lg.gain.value = vol * 0.6;
      lfo.connect(lg); lg.connect(gn.gain);
      o.connect(gn); gn.connect(lp); o.start(); lfo.start();
      pads.push(o, lfo);
    });

    // Arpegio: notas suaves de la escala, más rápidas cuanto mayor es la energía
    const step = 950 - energy * 600;
    const note = () => {
      if (!ctx) return;
      const deg = scale[Math.floor(rnd() * scale.length)];
      const oct = rnd() < 0.5 ? 2 : 4;
      const f = base * oct * Math.pow(2, deg / 12);
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const gn = ctx.createGain(); const now = ctx.currentTime;
      gn.gain.setValueAtTime(0, now); gn.gain.linearRampToValueAtTime(0.07, now + 0.03); gn.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) { pan.pan.value = rnd() * 1.6 - 0.8; o.connect(gn); gn.connect(pan); pan.connect(lp); } else { o.connect(gn); gn.connect(lp); }
      o.start(now); o.stop(now + 2);
    };
    timer = setInterval(note, step);
    return true;
  }

  function stop() {
    if (!ctx) return;
    clearInterval(timer);
    const c = ctx; ctx = null;
    try { master.gain.cancelScheduledValues(c.currentTime); master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8); } catch (_) {}
    setTimeout(() => { pads.forEach((p) => { try { p.stop(); } catch (_) {} }); pads = []; c.close(); }, 900);
  }

  /** Sincroniza el timbre con la fase visual (0 convergencia … 3 contemplación). */
  function setPhase(ph) {
    if (!ctx || !lp) return;
    const base = 500 + energy * 1400;
    const f = [base * 0.45, base * 0.8, base * 1.4, base][ph] ?? base;
    const now = ctx.currentTime;
    lp.frequency.cancelScheduledValues(now); lp.frequency.linearRampToValueAtTime(f, now + 1.2);
    master.gain.cancelScheduledValues(now); master.gain.linearRampToValueAtTime([0.25, 0.4, 0.6, 0.45][ph] ?? 0.45, now + 1.2);
  }
  return { start, stop, setPhase, get on() { return !!ctx; } };
}

