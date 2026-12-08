// RAMEN | 縁 · Japanese Ramen Bar. Restaurante, menú interactivo, carrito y pedidos SIMULADOS.
// Rutas: /gastronomia/ramen · /gastronomia/ramen/menu · /gastronomia/ramen/pedido · /pedido/:id
// Nombres y precios exactamente como en el menú original. MXN. Sin cobros, tarjetas ni datos bancarios.
import { store } from "../core/store.js";
import { esc, on, haptic, formatTime } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { topbar, toast } from "../core/ui.js";
import { back, navigate } from "../core/router.js";
import { RAMEN, IMAGES, pic, money } from "../data/commerce.js";
import { cartLines, cartCount, subtotal, total, qtyOf, addItem, setQty, removeItem, confirmOrder, orderById } from "../core/orders.js";
import { openViewer } from "../components/viewer.js";

const chev = icon.chev.replace("<svg", '<svg class="chev"');
const slide = (k, extra = {}) => ({ src: IMAGES[k].src, w: IMAGES[k].w, h: IMAGES[k].h, alt: IMAGES[k].alt, ...extra });
export const ramenMark = (cls = "") => `<span class="ramen-mark ${cls}" role="img" aria-label="${esc(RAMEN.name)}"><b>RAM<i>EN</i></b><span class="ramen-mark__bar"></span><i class="ramen-mark__kanji">縁</i></span>`;

/** Menú original a pantalla completa. En pantallas estrechas empieza por los dos recortes verticales. */
export function openMenuOriginal() {
  const narrow = matchMedia("(max-width: 699px)").matches;
  const slides = narrow
    ? [slide("ramen.menu.carta", { caption: "Carta" }), slide("ramen.menu.tonkotsu", { caption: "El más pedido" }), slide("ramen.menu", { caption: "Menú completo" })]
    : [slide("ramen.menu", { caption: "Menú completo" })];
  return openViewer(slides, { theme: "dark", label: "Menú original de RAMEN | 縁" });
}

const stepper = (id, q) => q
  ? `<div class="stepper" role="group" aria-label="Cantidad">
      <button class="stepper__btn" data-dec="${id}" aria-label="Quitar uno">${q === 1 ? icon.trash : icon.minus}</button>
      <span class="stepper__n data" aria-live="polite">${q}</span>
      <button class="stepper__btn" data-inc="${id}" aria-label="Añadir uno">${icon.plus}</button></div>`
  : `<button class="btn btn--sm ramen-add" data-inc="${id}" aria-label="Añadir">${icon.plus}<span>Añadir</span></button>`;

function cartBar() {
  const n = cartCount();
  if (!n) return `<div class="cart-bar" hidden></div>`;
  return `<div class="cart-bar"><a class="cart-bar__btn" href="#/gastronomia/ramen/pedido" data-cartbar>
    <span class="cart-bar__n data">${n}</span><span class="grow">Ver pedido</span><span class="data">${money(total())}</span></a></div>`;
}

/* -------------------------------------------------------------- Vistas */
function home() {
  const last = store.get().ramen.orders[0];
  const feat = RAMEN.menu[0].items[0];
  return `${topbar()}
    <div class="ramen reveal">
      <figure class="ramen-hero">${pic(RAMEN.hero, { eager: true })}</figure>
      <header class="ramen-head">
        ${ramenMark()}
        <p class="ramen-sub">${esc(RAMEN.subtitle)}</p>
        <p class="ramen-tag">${esc(RAMEN.tagline)}</p>
      </header>
      <div class="stack" style="--gap:10px">
        <a class="btn btn--block ramen-btn" href="#/gastronomia/ramen/menu" data-menu-interactive>Explorar menú interactivo</a>
        <button class="btn btn--block btn--secondary" data-menu-original>${icon.eye} Ver menú original</button>
      </div>
      <section class="section">
        <div class="section__head"><h2 class="h4">El espacio</h2><span class="tiny">Desliza</span></div>
        <div class="gallery" role="list">
          ${RAMEN.gallery.map((k, i) => `<button class="gallery__item" role="listitem" data-gallery="${i}" aria-label="Ampliar ${esc(IMAGES[k].alt)}">${pic(k)}</button>`).join("")}
        </div>
      </section>
      <a class="ramen-feature" href="#/gastronomia/ramen/menu?foco=tonkotsu">
        <span class="ramen-feature__text">
          <span class="ramen-badge">${esc(feat.badges[1])}</span>
          <b class="ramen-feature__name">${esc(feat.name)}</b>
          <span class="ramen-feature__note">${esc(feat.note)}</span>
          <span class="data ramen-feature__price">${money(feat.price)}</span>
        </span>
        <span class="ramen-feature__media">${pic(RAMEN.featuredImage)}</span>
      </a>
      ${last ? `<a class="list__item list__item--link surface" style="margin-top:20px" href="#/pedido/${esc(last.id)}"><span class="list__icon">${icon.receipt}</span><span class="grow"><b>Tu pedido <span class="data">${esc(last.id)}</span></b><span class="small"> · simulado · ${money(last.total)}</span></span>${chev}</a>` : ""}
      <p class="tiny center" style="margin-top:20px">Precios en MXN · Pedidos simulados, sin cobro</p>
    </div>`;
}

function menu() {
  const feat = RAMEN.menu[0].items[0];
  return `${topbar({ right: `<a class="icon-btn" href="#/gastronomia/ramen/pedido" aria-label="Ver pedido">${icon.bag}</a>` })}
    <div class="ramen ramen--menu">
      <header class="ramen-menu-head">
        ${ramenMark("ramen-mark--sm")}
        <h1 class="h1" style="margin-top:12px">Menú</h1>
        <p class="small">Precios en MXN. El pedido es simulado.</p>
      </header>
      <nav class="ramen-tabs" aria-label="Secciones del menú">
        ${RAMEN.menu.map((s, i) => `<a class="chip ${i === 0 ? "is-on" : ""}" href="#/gastronomia/ramen/menu" data-jump="${s.id}">${esc(s.section)}</a>`).join("")}
      </nav>
      <article class="ramen-hero-dish" id="tonkotsu" data-item="${feat.id}">
        <div class="ramen-hero-dish__media">${pic(RAMEN.featuredImage)}</div>
        <div class="ramen-hero-dish__body">
          <div class="row" style="--gap:6px;flex-wrap:wrap">${feat.badges.map((b) => `<span class="ramen-badge">${esc(b)}</span>`).join("")}</div>
          <div class="row row--between" style="align-items:flex-end;margin-top:10px">
            <h2 class="ramen-dish__name ramen-dish__name--xl">${esc(feat.name)}</h2>
            <span class="data ramen-price">${money(feat.price)}</span>
          </div>
          <p class="ramen-note">${esc(feat.note)}</p>
          <p class="small">${esc(feat.description)}</p>
          <div class="ramen-hero-dish__act" data-step="${feat.id}">${stepper(feat.id, qtyOf(feat.id))}</div>
        </div>
      </article>
      ${RAMEN.menu.map((s, si) => `
        <section class="ramen-sec" id="sec-${s.id}" data-sec="${s.id}">
          <h2 class="ramen-sec__title"><span class="data">0${si + 1}</span> / ${esc(s.section)}</h2>
          <div class="ramen-list">
            ${s.items.filter((it) => !(si === 0 && it.id === RAMEN.featured)).map((it) => `
              <article class="ramen-item" data-item="${it.id}">
                <div class="grow">
                  <div class="row row--between" style="align-items:baseline"><h3 class="ramen-dish__name">${esc(it.name)}</h3><span class="data ramen-price">${money(it.price)}</span></div>
                  ${it.note ? `<p class="ramen-note">${esc(it.note)}</p>` : ""}
                  ${it.description ? `<p class="small">${esc(it.description)}</p>` : ""}
                </div>
                <div class="ramen-item__act" data-step="${it.id}">${stepper(it.id, qtyOf(it.id))}</div>
              </article>`).join("")}
          </div>
        </section>`).join("")}
      <button class="btn btn--quiet btn--block" style="margin-top:22px" data-menu-original>${icon.eye} Ver menú original</button>
    </div>
    ${cartBar()}`;
}

function cart() {
  const lines = cartLines();
  const n = store.get().nodo;
  if (!lines.length) return `${topbar()}
    <div class="ramen reveal">
      <header class="page-head">${ramenMark("ramen-mark--sm")}<h1 class="h1" style="margin-top:12px">Tu pedido</h1></header>
      <div class="empty surface pad center"><span class="empty__icon">${icon.bag}</span><p class="h4">Tu pedido está vacío</p><p class="small">Añade algo desde el menú.</p>
        <a class="btn btn--primary" style="margin-top:14px" href="#/gastronomia/ramen/menu">Ver menú</a></div>
    </div>`;
  return `${topbar()}
    <div class="ramen reveal">
      <header class="page-head">${ramenMark("ramen-mark--sm")}<h1 class="h1" style="margin-top:12px">Tu pedido</h1></header>
      <div class="order-lines surface">
        ${lines.map((l) => `<div class="order-line" data-line="${l.id}">
          <div class="grow"><b>${esc(l.name)}</b><p class="small data">${money(l.price)} × ${l.qty}</p></div>
          <div data-step="${l.id}">${stepper(l.id, l.qty)}</div>
          <span class="data order-line__amt">${money(l.amount)}</span>
          <button class="icon-btn icon-btn--plain" data-remove="${l.id}" aria-label="Eliminar ${esc(l.name)}">${icon.close}</button>
        </div>`).join("")}
      </div>
      <dl class="order-sum">
        <div><dt>Subtotal</dt><dd class="data" data-subtotal>${money(subtotal(lines))}</dd></div>
        <div class="order-sum__total"><dt>Total</dt><dd class="data" data-total>${money(total(lines))} <span class="tiny">MXN</span></dd></div>
      </dl>
      <div class="sim-note"><span class="list__icon">${icon.info}</span><p class="small"><b>Pedido simulado.</b> No se cobra ni se envía ningún pedido real. No necesitas tarjeta ni datos bancarios.</p></div>
      <p class="small" style="margin:14px 2px 0">${n.linked ? `Se asociará a tu Nodo <span class="data">${esc(n.id)}</span>.` : "Sin Nodo vinculado: puedes confirmar igualmente."}</p>
      <button class="btn btn--block ramen-btn" style="margin-top:16px" data-confirm>Confirmar pedido simulado</button>
      <a class="btn btn--quiet btn--block" href="#/gastronomia/ramen/menu">Seguir viendo el menú</a>
    </div>`;
}

function orderView(o) {
  if (!o) return `${topbar()}<div class="empty surface pad center"><p class="h4">No encontramos ese pedido</p><a class="btn btn--secondary" style="margin-top:12px" href="#/gastronomia/ramen">Ir a RAMEN</a></div>`;
  return `${topbar()}
    <div class="ramen reveal">
      <section class="order-ok">
        <span class="order-ok__check">${icon.check}</span>
        <p class="label">Pedido simulado confirmado</p>
        <p class="order-ok__id data" data-order-id>${esc(o.id)}</p>
        <p class="small">${esc(formatTime(o.at))} · ${esc(RAMEN.name)}</p>
      </section>
      <div class="sim-note sim-note--strong" role="note"><span class="list__icon">${icon.shield}</span><p class="small"><b>No se realizó ningún cobro ni pedido real.</b> Esta confirmación es parte de la experiencia de la app.</p></div>
      <p class="order-story">${o.nodo
        ? `En la experiencia completa, tu Nodo <span class="data">${esc(o.nodo)}</span> llevaría este pedido contigo y te avisaría en la barra cuando tu ramen estuviera listo.`
        : "En la experiencia completa, te llamarían en la barra por este número de pedido."}</p>
      <div class="order-lines surface">
        ${o.items.map((l) => `<div class="order-line"><span class="data order-line__q">${l.qty}×</span><b class="grow">${esc(l.name)}</b><span class="data order-line__amt">${money(l.price * l.qty)}</span></div>`).join("")}
        <div class="order-line order-line--total"><b class="grow">Total</b><span class="data order-line__amt" data-order-total>${money(o.total)} <span class="tiny">MXN</span></span></div>
      </div>
      <div class="stack" style="--gap:6px;margin-top:18px">
        <a class="btn btn--secondary btn--block" href="#/perfil?panel=pedidos">Ver mis pedidos</a>
        <a class="btn btn--quiet btn--block" href="#/gastronomia/ramen">Volver a RAMEN</a>
      </div>
    </div>`;
}

export default {
  mount(root, { meta, params, query }) {
    const view = meta.view || "home";
    root.dataset.screen = `ramen-${view}`;
    const render = () => {
      if (view === "home") root.innerHTML = home();
      else if (view === "menu") root.innerHTML = menu();
      else if (view === "cart") root.innerHTML = cart();
      else root.innerHTML = orderView(orderById(params.id));
    };
    // Actualización localizada al cambiar cantidades (sin re-pintar toda la carta ni perder el desplazamiento)
    const refreshQty = (id) => {
      if (view === "cart") { render(); return; }
      root.querySelectorAll(`[data-step="${id}"]`).forEach((n) => { n.innerHTML = stepper(id, qtyOf(id)); });
      const bar = root.querySelector(".cart-bar"); if (bar) bar.outerHTML = cartBar();
    };
    render();
    if (view === "menu" && query.foco) setTimeout(() => { const t = root.querySelector(`#${CSS.escape(query.foco)}`); t && window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 110, behavior: "smooth" }); }, 350);

    const offs = [
      on(root, "click", "[data-back]", () => back(view === "home" ? "/gastronomia" : view === "order" ? "/gastronomia/ramen" : "/gastronomia/ramen")),
      on(root, "click", "[data-menu-original]", () => openMenuOriginal()),
      on(root, "click", "[data-gallery]", (e, t) => openViewer(RAMEN.gallery.map((k) => slide(k)), { start: +t.dataset.gallery, label: "El espacio" })),
      on(root, "click", "[data-inc]", (e, t) => { const id = t.dataset.inc; const before = qtyOf(id); const q = addItem(id); haptic(6); refreshQty(id); if (q === before) toast("Máximo por platillo alcanzado", { color: "var(--ink)", ico: icon.info }); }),
      on(root, "click", "[data-dec]", (e, t) => { const id = t.dataset.dec; setQty(id, qtyOf(id) - 1); haptic(4); refreshQty(id); }),
      on(root, "click", "[data-remove]", (e, t) => { removeItem(t.dataset.remove); haptic(6); render(); }),
      on(root, "click", "[data-jump]", (e, t) => {
        e.preventDefault();
        root.querySelectorAll("[data-jump]").forEach((c) => c.classList.toggle("is-on", c === t));
        const target = t.dataset.jump === "ramen" ? root.querySelector("#tonkotsu") : root.querySelector(`#sec-${t.dataset.jump}`);
        target && window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 120, behavior: "smooth" });
      }),
      on(root, "click", "[data-confirm]", () => {
        const o = confirmOrder();
        if (!o) { render(); return; }
        haptic([10, 40, 10]);
        navigate(`/pedido/${o.id}`, { replace: true });
      }),
    ];
    return () => { offs.forEach((f) => f()); delete root.dataset.screen; };
  },
};
