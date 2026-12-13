import { store, sendMessage } from "./store.js";
import { SITE } from "./site-config.js";
import { handleRoute } from "./router.js";
import { initCart, openCart } from "./cart.js";
import { $, esc, toast } from "./utils.js";

function header() {
  $("#site-header").innerHTML = `<div class="container header-inner">
    <a href="#/" class="logo" aria-label="${esc(SITE.brand)} home">NOTTE <span>NERA</span></a>
    <nav class="nav" id="nav" aria-label="Main">
      <a href="#/">Home</a><a href="#/shop">Watches</a><a href="#/accessories">Accessories</a><a href="#/about">About</a><a href="#/contact">Contact</a>
    </nav>
    <div class="header-actions">
      <button class="cart-btn" id="cart-open" aria-label="Open bag">Bag <span class="count" id="cart-count">0</span></button>
      <button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false">&#9776;</button>
    </div></div>`;
  $("#cart-open").addEventListener("click", openCart);
  $("#menu-btn").addEventListener("click", (e) => {
    const open = $("#nav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });
}

function footer() {
  $("#site-footer").innerHTML = `<div class="container">
    <div class="footer-grid">
      <div><div class="logo">NOTTE <span>NERA</span></div><p class="muted sm">Watches and watch accessories in black and gold.</p></div>
      <div><h4>Shop</h4><ul class="footer-links"><li><a href="#/shop">Watches</a></li><li><a href="#/accessories">Accessories</a></li></ul></div>
      <div><h4>Help</h4><ul class="footer-links"><li><a href="#/shipping">Delivery and returns</a></li><li><a href="#/contact">Contact</a></li><li><a href="#/privacy">Privacy policy</a></li></ul></div>
      <div><h4>Get updates</h4><p class="muted sm">New arrivals, straight to your inbox.</p>
        <form id="news" class="row nowrap"><input type="email" class="field" required placeholder="Your email" aria-label="Email address" maxlength="120"><button class="btn" type="submit">Join</button></form></div>
    </div>
    <div class="footer-bottom muted sm"><span>&copy; ${new Date().getFullYear()} ${esc(SITE.brand)}</span><span>Prices are in Bangladeshi Taka (BDT).</span></div></div>`;
  $("#news").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = e.target.querySelector("input").value.trim();
    try { await sendMessage({ type: "newsletter", contact: email }); e.target.reset(); toast("You are on the list."); }
    catch (err) { toast(err.message || "Could not sign you up."); }
  });
}

async function boot() {
  header(); footer(); initCart();
  await store.fetchCatalog();
  if (store.demo) {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.textContent = "Demo mode: sample products only, and ordering is off. Add your Firebase keys in js/site-config.js to go live.";
    document.body.appendChild(bar);
  }
  addEventListener("hashchange", handleRoute);
  handleRoute();
}
boot();
