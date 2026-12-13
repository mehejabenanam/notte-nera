import { store } from "./store.js";
import { $ } from "./utils.js";
import { renderHome } from "./views/home.js";
import { renderShop } from "./views/shop.js";
import { renderProduct } from "./views/product.js";
import { renderCheckout } from "./views/checkout.js";
import { renderAbout, renderContact, renderShipping, renderPrivacy } from "./views/info.js";
import { renderAdmin, cleanupAdmin } from "./views/admin.js";

const routes = {
  "/": [(r) => renderHome(r), "Born of the night"],
  "/shop": [(r, p) => renderShop(r, "watch", p), "Watches"],
  "/accessories": [(r, p) => renderShop(r, "accessory", p), "Accessories"],
  "/product": [(r, p) => renderProduct(r, p.get("id")), "Product"],
  "/checkout": [(r, p) => renderCheckout(r, p), "Checkout"],
  "/about": [(r) => renderAbout(r), "About"],
  "/contact": [(r) => renderContact(r), "Contact"],
  "/shipping": [(r) => renderShipping(r), "Delivery and returns"],
  "/privacy": [(r) => renderPrivacy(r), "Privacy policy"],
  "/admin": [(r) => renderAdmin(r), "Admin"]
};

export async function handleRoute() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, qs] = raw.split("?");
  const params = new URLSearchParams(qs || "");
  const [render, title] = routes[path] || routes["/"];
  const root = $("#app-root");

  cleanupAdmin();
  scrollTo({ top: 0, behavior: "instant" });
  document.title = (path === "/" ? "" : title + " | ") + "Notte Nera" + (path === "/" ? " | Born of the night" : "");
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
  robots.content = path === "/admin" ? "noindex,nofollow" : "index,follow";
  document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + path));
  $("#nav")?.classList.remove("open");

  try {
    if (!store.loaded) await store.fetchCatalog();
    await render(root, params);
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="container section center narrow-page page-top"><h1>Something went wrong</h1><p class="muted">Please refresh the page. If it keeps happening, contact us.</p></div>`;
  }
}
