import { store } from "../store.js";
import { SITE } from "../site-config.js";
import { BLURBS } from "../../data/seed.js";
import { esc, bdt, imgs, waLink } from "../utils.js";
import { productCard, heroWatch } from "../ui.js";

export function renderHome(root) {
  const W = store.watches(), A = store.accessories();
  const spot = W.find((w) => w.featured && w.stock > 0) || W.find((w) => w.stock > 0) || W[0];
  const cols = [...new Set(W.map((w) => w.collection))];
  const feat = [...W].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 4);

  const body = !W.length
    ? `<section class="section center"><div class="container narrow-page"><h2>${store.failed ? "We could not load the collection" : "The collection is being prepared"}</h2>
        <p class="muted">${store.failed ? "Please check your connection and refresh the page." : "New pieces are on their way. Please check back soon."}</p></div></section>`
    : `
    <section class="section"><div class="container">
      <h2 class="section-title">Collections</h2>
      <div class="col-grid">${cols.map((c) => `<a class="col-card" href="#/shop?collection=${encodeURIComponent(c)}"><h3>${esc(c)}</h3><p class="muted">${esc(BLURBS[c] || "Browse this collection.")}</p><span class="gold-link">Browse</span></a>`).join("")}</div>
    </div></section>

    <section class="section alt"><div class="container"><div class="spot">
      <div class="spot-media"><img src="${esc(imgs(spot)[0])}" alt="${esc(spot.name)}" loading="lazy"></div>
      <div class="spot-body"><span class="eyebrow">Watch of the week</span><h2>${esc(spot.name)}</h2>
        <p class="price lg">${bdt(spot.price)}</p><p class="muted">${esc(spot.description)}</p>
        <dl class="mini-specs">${Object.entries(spot.specs || {}).slice(0, 4).map(([k, v]) => `<div><dt class="muted sm">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <a class="btn solid" href="#/product?id=${encodeURIComponent(spot.id)}">View this watch</a></div></div></div></section>

    <section class="section"><div class="container">
      <div class="row between end"><h2 class="section-title">Featured watches</h2><a class="gold-link" href="#/shop">See all ${W.length} watches</a></div>
      <div class="grid">${feat.map(productCard).join("")}</div></div></section>

    <section class="section alt"><div class="container narrow-page center"><h2>Our story</h2>
      ${(SITE.story || []).map((p) => `<p class="muted lead">${esc(p)}</p>`).join("")}
      <a class="gold-link" href="#/about">About Notte Nera</a></div></section>

    ${A.length ? `<section class="section"><div class="container">
      <div class="row between end"><h2 class="section-title">For your watch</h2><a class="gold-link" href="#/accessories">See all accessories</a></div>
      <div class="grid">${A.filter((a) => a.featured).concat(A).filter((a, i, arr) => arr.indexOf(a) === i).slice(0, 3).map(productCard).join("")}</div></div></section>` : ""}

    ${SITE.whatsapp ? `<section class="section alt center"><div class="container narrow-page"><h2>Not sure which one to choose?</h2>
      <p class="muted">Message us and we will help you pick.</p>
      <a class="btn solid" href="${esc(waLink(SITE.whatsapp, "Hello, I need help choosing a watch."))}" target="_blank" rel="noopener">Chat on WhatsApp</a></div></section>` : ""}`;

  root.innerHTML = `
    <section class="hero"><div class="sweep"></div><div class="container hero-grid">
      <div class="hero-copy"><h1 class="hero-title">Born of the night.</h1>
        <p class="hero-sub">Watches and watch accessories in black and gold, delivered across Bangladesh.</p>
        <div class="row"><a href="#/shop" class="btn solid">Shop watches</a><a href="#/accessories" class="btn">Shop accessories</a></div></div>
      <div class="hero-stage"><div class="halo"></div>${heroWatch()}</div>
    </div></section>${body}`;

  const w = root.querySelector(".hero-watch");
  if (w && matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    root.querySelector(".hero").addEventListener("mousemove", (e) => {
      w.style.transform = `translate(${(innerWidth / 2 - e.clientX) / 60}px, ${(innerHeight / 2 - e.clientY) / 60}px)`;
    });
  }
}
