// Iconografía lineal (24px) y glifos de zona (48px) en SVG.

const s = (d, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const icon = {
  home: s('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>'),
  map: s('<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>'),
  core: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5 8 9l4 3.5L16 9zM8 9l-4.3 2M16 9l4.3 2M12 12.5V20.5M8 9l-1.5 9M16 9l1.5 9M12 12.5l-5.5 5.5M12 12.5l5.5 5.5"/>'),
  eco: s('<path d="M12 3.5 13.8 9 19.5 10.5 13.8 12.3 12 18l-1.8-5.7L4.5 10.5 10.2 9z"/><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
  user: s('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>'),
  back: s('<path d="M15 5l-7 7 7 7"/>'),
  close: s('<path d="M6 6l12 12M18 6 6 18"/>'),
  check: s('<path d="M5 12.5l4.2 4.2L19 7"/>', 'stroke-width="2.2"'),
  chev: s('<path d="M9 5l7 7-7 7"/>'),
  nodo: s('<ellipse cx="12" cy="12" rx="9" ry="5.5"/><path d="M3 12v1.5C3 16.5 7 19 12 19s9-2.5 9-5.5V12"/><path d="M12 9.6l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z" fill="currentColor"/>'),
  shield: s('<path d="M12 3.5 5 6v5.5c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'),
  download: s('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
  refresh: s('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>'),
  trash: s('<path d="M4.5 7h15M10 11v6M14 11v6M6 7l1 12.5h10L18 7M9 7V4.5h6V7"/>'),
  soundOn: s('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  soundOff: s('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
  send: s('<path d="M5 12h13M13 6l6 6-6 6"/>', 'stroke-width="2"'),
  pin: s('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  minus: s('<path d="M5 12h14"/>'),
  locate: s('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7"/>'),
  pause: s('<path d="M9 6v12M15 6v12" stroke-width="2.2"/>'),
  play: s('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
  info: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>'),
  spark: s('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  door: s('<path d="M6 20.5V4.5h12v16M3.5 20.5h17"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor"/>'),
  clock: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  people: s('<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M14.8 14.6c2.4-.3 4.7 1 5.7 4.4"/>'),
  access: s('<circle cx="12" cy="4.8" r="1.6"/><path d="M6 8.5l6 1.2 6-1.2M12 9.7v4.3l-3 6M12 14l3 6"/>'),
  export: s('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v5.5h14V14"/>'),
  edit: s('<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="M13 7l4 4"/>'),
  eye: s('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  lock: s('<rect x="5.5" y="10.5" width="13" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  unlock: s('<rect x="5.5" y="10.5" width="13" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2"/>'),
  heart: s('<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>'),
  heartFill: s('<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z" fill="currentColor"/>'),
  ticket: s('<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>'),
  food: s('<path d="M7 3.5v7.5M4.5 3.5V8a2.5 2.5 0 0 0 5 0V3.5M7 11v9.5M17 20.5V3.5c-2.2 1-3.5 3.6-3.5 7h3.5"/>'),
  shop: s('<path d="M5 8h14l-1 12.5H6z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>'),
  stage: s('<path d="M3.5 5.5h17M5 5.5v13M19 5.5v13M5 9c2.5 0 3.5-1.5 3.5-3.5M19 9c-2.5 0-3.5-1.5-3.5-3.5M8 18.5h8"/>'),
  cache: s('<rect x="4" y="4.5" width="16" height="15" rx="3"/><path d="M8 9h8M8 12h8M8 15h5"/>'),
  sliders: s('<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  palette: s('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.1-.9-1.4-.9-2.4 0-.9.7-1.6 1.6-1.6h2a4 4 0 0 0 4-4c0-4.1-3.8-7.3-8.5-7.3z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1" fill="currentColor"/>'),
  presentation: s('<rect x="3.5" y="4.5" width="17" height="11" rx="2"/><path d="M12 15.5v4M8.5 19.5h7"/>'),
  sparkles: s('<path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z"/><path d="M18 14.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>'),
  layers: s('<path d="M12 4 3 8.5l9 4.5 9-4.5z"/><path d="M3 12.5l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>'),
  bag: s('<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M9.5 12h5"/>'),
  snack: s('<path d="M6 9.5h12l-1.5 10h-9z"/><path d="M8.5 9.5c0-2.5 1.6-4.5 3.5-4.5s3.5 2 3.5 4.5M10 13.5h4"/>'),
  drink: s('<path d="M7 8h10l-1.3 12H8.3z"/><path d="M12.5 8 14 3.5h2.5M7.5 12h9"/>'),
  ice: s('<path d="M8 11h8l-4 9.5z"/><path d="M8 11a4 4 0 0 1 8 0"/><path d="M10 7.5a2.5 2.5 0 0 1 4 0"/>'),
  grid: s('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  receipt: s('<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>'),
  more: s('<circle cx="6" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18" cy="12" r="1.2" fill="currentColor"/>'),
  wc: s('<circle cx="7.5" cy="5" r="1.6"/><circle cx="16.5" cy="5" r="1.6"/><path d="M7.5 8v12M5.5 9h4l.5 6h-5zM16.5 8l-2.5 8h5zM15.5 16v4M17.5 16v4"/>'),
};

/* Glifos de las cinco zonas (aproximación vectorial de la lámina de identidad). */
const g = (d, dots = "") =>
  `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${dots}</svg>`;

export const glyph = {
  explora: g(
    '<path d="M15.5 13.5 23 24l4.5 14M14.5 27.5 24 31.5M34 16.5l-6.5 21.5"/>',
    '<circle cx="12.5" cy="10.5" r="4"/><circle cx="37" cy="13" r="4"/><circle cx="11" cy="26" r="4"/><circle cx="27.5" cy="38" r="3.2" fill="currentColor" stroke="none"/>'
  ),
  crea: g(
    '<path d="M8 31c0-7 11-8.5 14-2s-4 11-8.5 7.5S20 12 31 8.5c7-2.2 7 6 3 13.5S26 36 24 38.5c3 1 7 .5 10-1.5"/>',
    '<circle cx="35" cy="37" r="3" fill="currentColor" stroke="none"/>'
  ),
  humana: g(
    '<path d="M24 22.5 21 12.5M24 22.5l-11.5 6M24 22.5 36.5 21M24 22.5l3.5 13"/>',
    '<circle cx="20.5" cy="9" r="3.6"/><circle cx="10" cy="30" r="3.6"/><circle cx="39.5" cy="20.5" r="3.6"/><circle cx="28.5" cy="38.5" r="3.6"/><circle cx="24" cy="22.5" r="2.4" fill="currentColor" stroke="none"/>'
  ),
  natura: g(
    '<path d="M10 39C11 22 23 10 40 8.5 39 25 27 37 10 39z"/><path d="M10 39C17 30 24 23 33 16"/>',
    '<circle cx="10" cy="39" r="3" fill="currentColor" stroke="none"/>'
  ),
  tu: g(
    '<path d="M11 13.5C11 7 20 6.5 20.5 12.5c.4 5-6.5 7-6.5 13.5 0 5 4 8 6.5 11"/><path d="M37 13.5C37 7 28 6.5 27.5 12.5c-.4 5 6.5 7 6.5 13.5 0 5-4 8-6.5 11"/>',
    '<circle cx="11" cy="14" r="3.2" fill="currentColor" stroke="none"/><circle cx="37" cy="14" r="3.2" fill="currentColor" stroke="none"/><circle cx="20.5" cy="37.5" r="3.2" fill="currentColor" stroke="none"/><circle cx="27.5" cy="37.5" r="3.2" fill="currentColor" stroke="none"/>'
  ),
  nucleo: g(
    '<circle cx="24" cy="24" r="15"/><path d="M9 24h30M24 9c6 4 6 26 0 30M24 9c-6 4-6 26 0 30"/>'
  ),
};
