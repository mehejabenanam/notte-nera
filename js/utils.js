export const $ = (s, r = document) => r.querySelector(s);

// Escape anything that came from a user or the database before putting it in HTML.
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const bdt = (n) => "BDT " + (Number(n) || 0).toLocaleString("en-IN");
export const isBDPhone = (p) => /^(\+?880|0)1[3-9]\d{8}$/.test(p);
export const waLink = (num, text) => `https://wa.me/${String(num).replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

// Only allow normal web images (blocks javascript: and other schemes),
// plus photos kept in this project's images folder, e.g. images/watch1.jpg
export function safeUrl(u) {
  const s = String(u || "").trim();
  if (/^https?:\/\//i.test(s) || /^data:image\//i.test(s)) return s;
  if (/^images\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|gif|avif)$/i.test(s)) return s;
  return "";
}

// Built-in placeholder picture, so the site works before you have real photos.
export function placeholder(label = "") {
  const t = esc(String(label).slice(0, 26).toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#121214"/><circle cx="400" cy="430" r="190" fill="none" stroke="#C9A24B" stroke-opacity=".5" stroke-width="3"/><circle cx="400" cy="430" r="160" fill="none" stroke="#C9A24B" stroke-opacity=".2"/><path d="M400 320V430L470 470" stroke="#E8D28A" stroke-width="6" fill="none" stroke-linecap="round"/><text x="400" y="750" text-anchor="middle" font-family="Georgia,serif" font-size="34" letter-spacing="5" fill="#F5EFE6">${t}</text><text x="400" y="800" text-anchor="middle" font-family="Georgia,serif" font-size="20" letter-spacing="8" fill="#C9A24B">NOTTE NERA</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

export const imgs = (p) => {
  const a = (Array.isArray(p.images) ? p.images : []).map(safeUrl).filter(Boolean);
  return a.length ? a : [placeholder(p.name)];
};

export function toast(msg) {
  const c = $("#toasts");
  if (!c) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 3800);
}

export const fmtDate = (t) => {
  try { const d = t && t.toDate ? t.toDate() : new Date(t); return d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }); }
  catch { return ""; }
};

// "Label: value" per line <-> object
export const parseSpecs = (t) => Object.fromEntries(
  String(t).split("\n").map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter((x) => x && x[0] && x[1])
);
export const specsToText = (s) => Object.entries(s || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
