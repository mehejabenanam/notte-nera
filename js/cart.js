import { store } from "./store.js";
import { esc, bdt, imgs, $ } from "./utils.js";

export function renderCart() {
  const items = store.items();
  const badge = $("#cart-count");
  if (badge) badge.textContent = store.count();
  $("#cart-drawer").innerHTML = `
    <div class="cart-head"><span class="eyebrow">Your bag (${store.count()})</span><button class="icon-btn" data-cart="close" aria-label="Close bag">&times;</button></div>
    <div class="cart-body">${items.length ? items.map((i) => `
      <div class="cart-item"><img src="${esc(imgs(i)[0])}" alt="">
        <div><span class="muted sm">${esc(i.collection)}</span><h4>${esc(i.name)}</h4><div class="price sm">${bdt(i.price)}</div>
          <div class="qty"><button data-cart="dec" data-id="${esc(i.id)}" aria-label="One fewer">&minus;</button><span>${i.qty}</span><button data-cart="inc" data-id="${esc(i.id)}" aria-label="One more">+</button><button class="link" data-cart="rm" data-id="${esc(i.id)}">Remove</button></div>
        </div></div>`).join("") : `<p class="muted center mt">Your bag is empty.</p>`}</div>
    ${items.length ? `<div class="cart-foot"><div class="row between"><span class="muted">Subtotal</span><span class="price">${bdt(store.subtotal())}</span></div><button class="btn solid wide" data-cart="checkout">Go to checkout</button></div>` : ""}`;
}
export function openCart() {
  $("#cart-drawer").classList.add("open"); $("#drawer-backdrop").classList.add("open"); $("#cart-drawer").setAttribute("aria-hidden", "false");
}
export function closeCart() {
  $("#cart-drawer").classList.remove("open"); $("#drawer-backdrop").classList.remove("open"); $("#cart-drawer").setAttribute("aria-hidden", "true");
}
export function initCart() {
  $("#cart-drawer").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cart]");
    if (!b) return;
    const a = b.dataset.cart, id = b.dataset.id;
    if (a === "close") closeCart();
    if (a === "inc") store.setQty(id, 1);
    if (a === "dec") store.setQty(id, -1);
    if (a === "rm") store.remove(id);
    if (a === "checkout") { closeCart(); location.hash = "/checkout"; }
  });
  $("#drawer-backdrop").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
  store.on(renderCart);
  renderCart();
}
