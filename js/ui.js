import { esc, bdt, imgs } from "./utils.js";

export function productCard(p) {
  const out = !(p.stock > 0);
  const badge = out ? "Sold out" : p.featured ? "Featured" : "";
  const meta = p.category === "watch" ? [p.specs?.Case, p.specs?.Movement].filter(Boolean).join(", ") : (p.specs?.Material || "");
  const href = `#/product?id=${encodeURIComponent(p.id)}`;
  return `<article class="card">${badge ? `<span class="badge">${badge}</span>` : ""}
    <a class="card-img" href="${href}"><img src="${esc(imgs(p)[0])}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="card-body"><span class="muted sm">${esc(p.collection)}</span>
      <h3><a href="${href}">${esc(p.name)}</a></h3><p class="muted sm">${esc(meta)}</p>
      <div class="card-foot"><span class="price">${bdt(p.price)}</span><a class="gold-link" href="${href}">View</a></div></div></article>`;
}

// The one memorable moment: an original black-and-gold watch with a sweeping second hand.
export function heroWatch() {
  let ticks = "";
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    ticks += `<line x1="200" y1="${major ? 56 : 62}" x2="200" y2="70" stroke="${major ? "#C9A24B" : "#6b6254"}" stroke-width="${major ? 3 : 1.2}" transform="rotate(${i * 6} 200 200)"/>`;
  }
  return `<svg class="hero-watch" viewBox="0 0 400 400" role="img" aria-label="Illustration of a black and gold wristwatch">
    <defs>
      <radialGradient id="dial" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#1d1b18"/><stop offset="1" stop-color="#050505"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D28A"/><stop offset=".5" stop-color="#C9A24B"/><stop offset="1" stop-color="#8a6a25"/></linearGradient>
    </defs>
    <rect x="145" y="-10" width="110" height="70" rx="10" fill="#121214" stroke="#C9A24B" stroke-opacity=".25"/>
    <rect x="145" y="340" width="110" height="70" rx="10" fill="#121214" stroke="#C9A24B" stroke-opacity=".25"/>
    <rect x="376" y="186" width="16" height="28" rx="4" fill="url(#gold)"/>
    <circle cx="200" cy="200" r="180" fill="url(#gold)"/><circle cx="200" cy="200" r="170" fill="#0b0b0c"/>
    <circle cx="200" cy="200" r="152" fill="url(#dial)" stroke="#C9A24B" stroke-opacity=".35"/>
    ${ticks}
    <text x="200" y="130" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-size="21" letter-spacing="6" fill="#F5EFE6">NOTTE NERA</text>
    <line x1="200" y1="200" x2="200" y2="138" stroke="#F5EFE6" stroke-width="7" stroke-linecap="round" transform="rotate(305 200 200)"/>
    <line x1="200" y1="200" x2="200" y2="92" stroke="#F5EFE6" stroke-width="4.5" stroke-linecap="round" transform="rotate(60 200 200)"/>
    <g class="sec"><line x1="200" y1="226" x2="200" y2="80" stroke="#C9A24B" stroke-width="2"/></g>
    <circle cx="200" cy="200" r="8" fill="url(#gold)"/>
  </svg>`;
}
