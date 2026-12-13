import { store } from "../store.js";
import { SITE } from "../site-config.js";
import { esc, bdt, imgs, waLink } from "../utils.js";
import { productCard } from "../ui.js";
import { openCart } from "../cart.js";

export function renderProduct(root, id) {
  const p = store.get(id);
  if (!p) {
    root.innerHTML = `<div class="container section center narrow-page"><h1>We could not find that piece</h1><p class="muted">It may have been removed or sold out of the collection.</p><a class="btn" href="#/shop">Back to the collection</a></div>`;
    return;
  }
  const ok = p.stock > 0, im = imgs(p);
  const rows = Object.entries(p.specs || {}).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
  const related = store.products.filter((x) => x.id !== p.id && x.collection === p.collection).slice(0, 3);
  const extras = p.category === "watch" ? store.accessories().filter((a) => a.stock > 0).slice(0, 3) : [];
  const availability = !ok ? "Sold out" : p.stock <= 3 ? `Only ${p.stock} left` : "In stock";

  root.innerHTML = `
    <div class="container"><div class="pdp">
      <div>
        <div class="pdp-main" id="zoom"><img id="main-img" src="${esc(im[0])}" alt="${esc(p.name)}"></div>
        ${im.length > 1 ? `<div class="thumbs">${im.map((s, i) => `<button class="thumb ${i ? "" : "on"}" data-src="${esc(s)}" aria-label="Photo ${i + 1}"><img src="${esc(s)}" alt=""></button>`).join("")}</div>` : ""}
      </div>
      <div>
        <p class="muted">${esc(p.collection)}</p>
        <h1>${esc(p.name)}</h1>
        <p class="price lg">${bdt(p.price)}</p>
        <p class="muted lead">${esc(p.description)}</p>
        <p class="avail ${ok ? "" : "out"}">${availability}</p>
        <div class="row"><button id="add" class="btn solid grow" ${ok ? "" : "disabled"}>${ok ? "Add to bag" : "Sold out"}</button>
          ${SITE.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="${esc(waLink(SITE.whatsapp, `Hello, I have a question about ${p.name}.`))}">Ask on WhatsApp</a>` : ""}</div>
        ${rows ? `<table class="specs"><tbody>${rows}</tbody></table>` : ""}
        ${SITE.warranty ? `<p class="muted sm">${esc(SITE.warranty)}</p>` : ""}
        <p class="muted sm">${esc(SITE.deliveryNote)}</p>
      </div>
    </div>
    ${related.length ? `<section class="section"><h2 class="section-title">More from ${esc(p.collection)}</h2><div class="grid">${related.map(productCard).join("")}</div></section>` : ""}
    ${extras.length ? `<section class="section"><h2 class="section-title">Goes well with</h2><div class="grid">${extras.map(productCard).join("")}</div></section>` : ""}
    </div>`;

  const main = root.querySelector("#main-img");
  root.querySelectorAll(".thumb").forEach((b) => b.addEventListener("click", () => {
    root.querySelectorAll(".thumb").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    main.src = b.dataset.src;
  }));
  const z = root.querySelector("#zoom");
  if (matchMedia("(hover:hover)").matches) {
    z.addEventListener("mousemove", (e) => {
      const r = z.getBoundingClientRect();
      main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      main.style.transform = "scale(1.8)";
    });
    z.addEventListener("mouseleave", () => (main.style.transform = "scale(1)"));
  }
  const add = root.querySelector("#add");
  if (ok) add.addEventListener("click", () => { store.add(p.id, 1); openCart(); });
}
