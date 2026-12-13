import { db, addDoc, collection, serverTimestamp } from "../firebase.js";
import { store } from "../store.js";
import { SITE } from "../site-config.js";
import { esc, bdt, isBDPhone, toast, waLink } from "../utils.js";

const note = (root, h, p, extra = "") => {
  root.innerHTML = `<div class="container narrow-page center section page-top"><h1>${h}</h1><p class="muted">${p}</p>${extra}</div>`;
};

function confirmed(root, code) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem("nn_last_order")); } catch { /* ignore */ }
  const msg = last && last.ref === code
    ? `Hello, I just placed order ${code} on ${SITE.brand} (total ${bdt(last.total)}): ${last.lines.join(", ")}.`
    : `Hello, I just placed order ${code} on ${SITE.brand}.`;
  root.innerHTML = `<div class="container narrow-page center section page-top">
    <h1>Thank you, your order is placed</h1>
    <p class="muted">Order reference <strong class="gold">${esc(code)}</strong></p>
    <p class="muted">We will call you to confirm your order before it ships. If you paid with bKash or Nagad, we will check your Transaction ID at the same time.</p>
    <div class="row center-row">
      ${SITE.whatsapp ? `<a class="btn solid" target="_blank" rel="noopener" href="${esc(waLink(SITE.whatsapp, msg))}">Send order details on WhatsApp</a>` : ""}
      <a class="btn" href="#/shop">Keep shopping</a></div></div>`;
}

export async function renderCheckout(root, params) {
  const code = params.get("confirmed");
  if (code) return confirmed(root, code);
  if (store.demo) return note(root, "Ordering is off in demo mode", "Connect Firebase in js/site-config.js to start taking orders.");
  const items = store.items();
  if (!items.length) return note(root, "Your bag is empty", "Add a piece to your bag to check out.", `<a class="btn" href="#/shop">Shop watches</a>`);

  const S = SITE.shipping;
  const pays = [["Cash on Delivery", "Pay when your order arrives."]];
  if (SITE.bkashNumber) pays.push(["bKash", `Send the total to ${SITE.bkashNumber}, then enter the Transaction ID below.`]);
  if (SITE.nagadNumber) pays.push(["Nagad", `Send the total to ${SITE.nagadNumber}, then enter the Transaction ID below.`]);

  root.innerHTML = `<div class="container checkout">
    <form id="form" class="panel" novalidate>
      <h1>Delivery and payment</h1>
      <div class="form-row"><label for="cname">Full name</label><input id="cname" name="cname" class="field" required maxlength="80" autocomplete="name"></div>
      <div class="form-row"><label for="phone">Mobile number</label><input id="phone" name="phone" class="field" required inputmode="tel" placeholder="01712345678" autocomplete="tel"></div>
      <div class="form-row"><label for="area">Delivery area</label>
        <select id="area" name="area" class="field"><option value="Dhaka">Dhaka (${S.dhaka ? bdt(S.dhaka) : "free delivery"})</option><option value="Outside Dhaka">Outside Dhaka (${bdt(S.outside)})</option></select></div>
      <div class="form-row"><label for="address">Full address</label><textarea id="address" name="address" class="field" rows="3" required minlength="10" maxlength="300" placeholder="House, road, area, city" autocomplete="street-address"></textarea></div>
      <div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="form-row"><span class="label">Payment method</span>
        ${pays.map(([v, d], i) => `<label class="pay ${i ? "" : "sel"}"><input type="radio" name="pay" value="${esc(v)}" ${i ? "" : "checked"}><span><strong>${esc(v)}</strong><small class="muted">${esc(d)}</small></span></label>`).join("")}</div>
      <div class="form-row" id="tx-wrap" hidden><label for="tx">Transaction ID</label><input id="tx" name="tx" class="field" maxlength="40" placeholder="e.g. 9H7K2L8P1M"></div>
      <button class="btn solid wide" id="place" type="submit">Place order</button>
    </form>
    <div class="panel summary"><h2>Your order</h2>
      ${items.map((i) => `<div class="line"><span>${esc(i.name)} <span class="muted">x ${i.qty}</span></span><span>${bdt(i.price * i.qty)}</span></div>`).join("")}
      <div class="line muted"><span>Subtotal</span><span>${bdt(store.subtotal())}</span></div>
      <div class="line muted"><span>Delivery</span><span id="fee"></span></div>
      <div class="line total"><span>Total</span><span id="total" class="gold"></span></div>
    </div></div>`;

  const form = root.querySelector("#form");
  const fee = () => (form.elements.area.value === "Dhaka" ? S.dhaka : S.outside);
  const paint = () => {
    root.querySelector("#fee").textContent = fee() ? bdt(fee()) : "Free";
    root.querySelector("#total").textContent = bdt(store.subtotal() + fee());
  };
  form.elements.area.addEventListener("change", paint);
  paint();
  form.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener("change", () => {
    const wallet = r.value !== "Cash on Delivery" && r.checked;
    root.querySelector("#tx-wrap").hidden = !wallet;
    form.querySelectorAll(".pay").forEach((l) => l.classList.toggle("sel", l.querySelector("input").checked));
  }));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.elements.website.value) return; // spam trap
    if (Date.now() - (Number(localStorage.getItem("nn_order_t")) || 0) < 30000) return toast("Please wait a moment before placing another order.");
    const phone = form.elements.phone.value.replace(/[\s-]/g, "");
    const pay = form.querySelector('input[name="pay"]:checked').value;
    const tx = pay === "Cash on Delivery" ? "" : form.elements.tx.value.trim();
    if (form.elements.cname.value.trim().length < 2) return toast("Please enter your full name.");
    if (!isBDPhone(phone)) return toast("Enter a valid Bangladesh mobile number, like 01712345678.");
    if (form.elements.address.value.trim().length < 10) return toast("Please enter your full address.");
    if (pay !== "Cash on Delivery" && tx.length < 6) return toast(`Enter your ${pay} Transaction ID.`);

    const btn = root.querySelector("#place");
    btn.disabled = true; btn.textContent = "Placing order...";
    try {
      await store.fetchCatalog(); // re-check live prices and stock
      const fresh = store.items();
      const changed = store.cart.length !== fresh.length || store.cart.some((c) => (fresh.find((i) => i.id === c.id) || {}).qty !== c.qty);
      if (!fresh.length || changed) {
        store.cart = fresh.map((i) => ({ id: i.id, qty: i.qty })); store.save();
        toast("Some items changed in stock or price. Please review your bag.");
        return renderCheckout(root, params);
      }
      const subtotal = fresh.reduce((s, i) => s + i.price * i.qty, 0), shippingFee = fee();
      const ref = await addDoc(collection(db, "orders"), {
        customerName: form.elements.cname.value.trim(), phone, deliveryArea: form.elements.area.value, address: form.elements.address.value.trim(),
        paymentMethod: pay, transactionId: tx,
        items: fresh.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        subtotal, shippingFee, total: subtotal + shippingFee, status: "new", createdAt: serverTimestamp()
      });
      const short = ref.id.slice(0, 8).toUpperCase();
      sessionStorage.setItem("nn_last_order", JSON.stringify({ ref: short, total: subtotal + shippingFee, lines: fresh.map((i) => `${i.name} x${i.qty}`) }));
      localStorage.setItem("nn_order_t", String(Date.now()));
      store.clear();
      location.hash = `/checkout?confirmed=${short}`;
    } catch (err) {
      console.error(err);
      toast("We could not place your order. Please check your connection and try again.");
      btn.disabled = false; btn.textContent = "Place order";
    }
  });
}
