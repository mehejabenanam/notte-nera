import { store } from "../store.js";
import { esc, bdt } from "../utils.js";
import { productCard } from "../ui.js";

export function renderShop(root, cat, params) {
  const all = cat === "watch" ? store.watches() : store.accessories();
  const title = cat === "watch" ? "Watches" : "Accessories";
  const sub = cat === "watch" ? "Browse the full collection." : "Chains, boxes, travel cases and bags for your watches.";
  if (!all.length) {
    root.innerHTML = `<section class="banner"><div class="container"><h1>${title}</h1><p class="muted">${sub}</p></div></section>
      <div class="container section center"><p class="muted">${store.failed ? "We could not load the catalogue. Please refresh." : "Nothing here yet. Please check back soon."}</p></div>`;
    return;
  }
  const uniq = (f) => [...new Set(all.map(f).filter(Boolean))].sort();
  const opts = (arr, sel = "") => arr.map((v) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(v)}</option>`).join("");
  const mx = Math.max(0, ...all.map((p) => Number(p.price) || 0));
  const steps = [1 / 3, 2 / 3, 1].map((f) => Math.ceil((mx * f) / 1000) * 1000);
  const init = params.get("collection") || "";
  const isW = cat === "watch";

  root.innerHTML = `
    <section class="banner"><div class="container"><h1>${title}</h1><p class="muted">${sub}</p></div></section>
    <div class="container shop-layout">
      <aside class="filters" aria-label="Filters">
        <div class="filter-group"><label for="f-col">${isW ? "Collection" : "Type"}</label>
          <select id="f-col" class="field"><option value="">All</option>${opts(uniq((p) => p.collection), init)}</select></div>
        <div class="filter-group"><label for="f-price">Price</label>
          <select id="f-price" class="field"><option value="">Any price</option>${steps.map((s) => `<option value="${s}">Up to ${bdt(s)}</option>`).join("")}</select></div>
        ${isW ? `<div class="filter-group"><label for="f-strap">Strap</label><select id="f-strap" class="field"><option value="">All</option>${opts(uniq((p) => p.specs?.Strap))}</select></div>
        <div class="filter-group"><label for="f-case">Case size</label><select id="f-case" class="field"><option value="">All</option>${opts(uniq((p) => p.specs?.Case))}</select></div>` : ""}
        <div class="filter-group"><label class="check"><input type="checkbox" id="f-stock"> In stock only</label></div>
        <button class="btn wide" id="f-reset" type="button">Reset filters</button>
      </aside>
      <div>
        <div class="shop-bar"><span id="count" class="muted sm"></span>
          <label class="row sm muted" for="f-sort">Sort by
            <select id="f-sort" class="field auto"><option value="featured">Featured</option><option value="pa">Price, low to high</option><option value="pd">Price, high to low</option><option value="na">Name, A to Z</option></select></label></div>
        <div id="grid" class="grid"></div>
      </div>
    </div>`;

  const val = (id) => (root.querySelector("#" + id) || {}).value || "";
  function apply() {
    const col = val("f-col"), price = Number(val("f-price")) || 0, strap = val("f-strap"), size = val("f-case"), sort = val("f-sort");
    const inStock = root.querySelector("#f-stock").checked;
    const list = all.filter((p) =>
      (!col || p.collection === col) && (!price || p.price <= price) && (!strap || p.specs?.Strap === strap) &&
      (!size || p.specs?.Case === size) && (!inStock || p.stock > 0));
    if (sort === "pa") list.sort((a, b) => a.price - b.price);
    else if (sort === "pd") list.sort((a, b) => b.price - a.price);
    else if (sort === "na") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    root.querySelector("#count").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"}`;
    root.querySelector("#grid").innerHTML = list.length ? list.map(productCard).join("") : `<p class="muted full">Nothing matches these filters.</p>`;
  }
  root.querySelectorAll(".filters select, .filters input, #f-sort").forEach((el) => el.addEventListener("change", apply));
  root.querySelector("#f-reset").addEventListener("click", () => {
    root.querySelectorAll(".filters select").forEach((s) => (s.value = ""));
    root.querySelector("#f-stock").checked = false;
    root.querySelector("#f-sort").value = "featured";
    apply();
  });
  apply();
}
