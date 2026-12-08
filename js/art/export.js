// Exportación artística: pieza coleccionable 1080 × 1350 a partir del estado exacto de la obra.
// Solo incluye la obra, el nombre de la experiencia, un identificador y el logotipo discreto.
const rgba = (hex, a) => { const n = parseInt(hex.replace("#", ""), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

let logo = null;
function loadLogo() {
  if (logo) return logo;
  logo = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = "assets/img/brand/wordmark.webp"; });
  return logo;
}

/**
 * @param {{renderSquare:(size:number)=>HTMLCanvasElement|Promise<HTMLCanvasElement>}} art
 * @param {{title:string, subtitle?:string, id?:string, palette?:string[]}} meta
 * @returns {Promise<string>} data URL PNG
 */
export async function exportArtwork(art, { title, subtitle = "", id = "", palette = ["#B9A8FF", "#A9E6F0", "#F2D8F0"] } = {}) {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  // Fondo blanco ligeramente iridiscente
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
  [[0.15, 0.12, palette[0]], [0.9, 0.2, palette[1] || palette[0]], [0.5, 0.72, palette[2] || palette[0]]].forEach(([px, py, col]) => {
    const g = x.createRadialGradient(W * px, H * py, 0, W * px, H * py, W * 0.75);
    g.addColorStop(0, rgba(col, 0.14)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
  // Obra
  const art2 = await Promise.resolve(art.renderSquare(1080));
  x.drawImage(art2, 0, 40, 1080, 1080);
  // Textos
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (_) {} }
  x.textAlign = "center"; x.fillStyle = "#1D1D1F";
  x.font = "750 64px Archivo, -apple-system, system-ui, sans-serif";
  x.fillText(title, W / 2, 1148);
  if (subtitle) { x.fillStyle = "#6E6E73"; x.font = "500 30px Archivo, -apple-system, system-ui, sans-serif"; x.fillText(subtitle, W / 2, 1196); }
  if (id) { x.fillStyle = "#86868B"; x.font = "400 22px 'JetBrains Mono', ui-monospace, monospace"; x.fillText(`N.º ${id}`, W / 2, 1236); }
  const img = await loadLogo();
  if (img) { const lw = 200, lh = (img.height / img.width) * lw; x.globalAlpha = 0.85; x.drawImage(img, (W - lw) / 2, 1290 - lh / 2, lw, lh); x.globalAlpha = 1; }
  return c.toDataURL("image/png");
}
