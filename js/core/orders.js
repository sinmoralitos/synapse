// Pedidos SIMULADOS de RAMEN | 縁. No hay cobros, pagos ni pedidos reales: todo vive en este dispositivo.
// Carrito: state.ramen.cart = { [itemId]: qty } · Pedidos: state.ramen.orders = [{ id, items, total, at, nodo }].
import { store } from "./store.js";
import { RAMEN, MENU_ITEMS } from "../data/commerce.js";

const MAX = RAMEN.orders.maxQty;

export function cartLines(s = store.get()) {
  return Object.entries(s.ramen.cart)
    .filter(([id, q]) => MENU_ITEMS[id] && q > 0)
    .map(([id, qty]) => { const it = MENU_ITEMS[id]; return { id, name: it.name, price: it.price, qty, amount: it.price * qty }; });
}
export const cartCount = (s = store.get()) => cartLines(s).reduce((n, l) => n + l.qty, 0);
export const subtotal = (lines = cartLines()) => lines.reduce((n, l) => n + l.amount, 0);
/** Sin impuestos, propinas, descuentos ni cargos inventados: el total es la suma de la carta. */
export const total = (lines = cartLines()) => subtotal(lines);
export const qtyOf = (id) => store.get().ramen.cart[id] || 0;

export function setQty(id, qty) {
  if (!MENU_ITEMS[id]) return 0;
  const q = Math.max(0, Math.min(MAX, Math.round(qty) || 0));
  store.update((s) => { if (q) s.ramen.cart[id] = q; else delete s.ramen.cart[id]; });
  return q;
}
export const addItem = (id, n = 1) => setQty(id, qtyOf(id) + n);
export const removeItem = (id) => setQty(id, 0);
export const clearCart = () => store.update((s) => { s.ramen.cart = {}; });

function makeId() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (n) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join("");
  return `${RAMEN.orders.prefix}-${pick(4)}`;
}

/** Confirma el pedido simulado. Devuelve el pedido creado o null si el carrito está vacío. */
export function confirmOrder() {
  const lines = cartLines();
  if (!lines.length) return null;
  const n = store.get().nodo;
  const order = {
    id: makeId(),
    items: lines.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
    total: total(lines),
    currency: RAMEN.currency,
    at: Date.now(),
    nodo: n.linked ? n.id : null,
    simulated: true,
  };
  store.update((s) => { s.ramen.orders.unshift(order); s.ramen.orders = s.ramen.orders.slice(0, 30); s.ramen.cart = {}; });
  return order;
}
export const orders = () => store.get().ramen.orders;
export const orderById = (id) => orders().find((o) => o.id === id) || null;
