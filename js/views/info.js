import { SITE } from "../site-config.js";
import { sendMessage } from "../store.js";
import { esc, bdt, toast, waLink } from "../utils.js";

const page = (title, sub, inner) => `<section class="banner"><div class="container"><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></section>
  <section class="section"><div class="container prose">${inner}</div></section>`;

export function renderAbout(root) {
  root.innerHTML = page("About Notte Nera", "Black dials, gold details, quiet design.",
    (SITE.story || []).map((p) => `<p>${esc(p)}</p>`).join("") + `<p><a class="gold-link" href="#/shop">Shop watches</a></p>`);
}

export function renderShipping(root) {
  const S = SITE.shipping;
  root.innerHTML = page("Delivery and returns", "",
    `<h2>Delivery</h2><p>${esc(SITE.deliveryNote)}</p>
     <p>Delivery fee: ${S.dhaka ? bdt(S.dhaka) : "free"} inside Dhaka, ${bdt(S.outside)} outside Dhaka.</p>
     <h2>Payment</h2><p>You can pay by cash on delivery${SITE.bkashNumber ? ", bKash" : ""}${SITE.nagadNumber ? ", Nagad" : ""}.</p>
     <h2>Returns</h2><p>${esc(SITE.returnPolicy)}</p>
     ${SITE.warranty ? `<h2>Warranty</h2><p>${esc(SITE.warranty)}</p>` : ""}`);
}

export function renderPrivacy(root) {
  root.innerHTML = page("Privacy policy", "",
    `<h2>What we collect</h2><p>When you order we collect your name, mobile number, delivery address and, if you pay by mobile wallet, your Transaction ID. When you write to us or join the mailing list we collect your message and contact details.</p>
     <h2>How we use it</h2><p>We use this information only to confirm, deliver and support your order, and to reply to your messages. We do not sell your information.</p>
     <h2>Where it is stored</h2><p>Your information is stored with Google Firebase and is visible only to the store owner. Your shopping bag is kept in your own browser.</p>
     <h2>Your choices</h2><p>You can ask us to delete your information at any time using the contact details on the Contact page.</p>`);
}

export function renderContact(root) {
  const lines = [SITE.phone && `Phone: ${esc(SITE.phone)}`, SITE.email && `Email: ${esc(SITE.email)}`, SITE.address && `Address: ${esc(SITE.address)}`].filter(Boolean);
  root.innerHTML = page("Contact us", "Questions about an order or a piece? Write to us.", `
    <div class="contact-grid">
      <div>${lines.map((l) => `<p>${l}</p>`).join("")}
        ${SITE.whatsapp ? `<p><a class="btn solid" target="_blank" rel="noopener" href="${esc(waLink(SITE.whatsapp, "Hello, I have a question."))}">Chat on WhatsApp</a></p>` : ""}
        ${lines.length || SITE.whatsapp ? "" : `<p class="muted">Use the form and we will get back to you.</p>`}</div>
      <form id="cform" class="panel">
        <div class="form-row"><label for="cn">Your name</label><input id="cn" class="field" required maxlength="80"></div>
        <div class="form-row"><label for="cc">Email or mobile number</label><input id="cc" class="field" required maxlength="120"></div>
        <div class="form-row"><label for="cm">Message</label><textarea id="cm" class="field" rows="4" required maxlength="1000"></textarea></div>
        <button class="btn solid wide" type="submit">Send message</button>
      </form></div>`);
  root.querySelector("#cform").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button"); btn.disabled = true;
    try {
      await sendMessage({ type: "contact", name: e.target.elements.cn.value.trim(), contact: e.target.elements.cc.value.trim(), message: e.target.elements.cm.value.trim() });
      e.target.reset();
      toast("Message sent. We will reply soon.");
    } catch (err) { toast(err.message || "Could not send your message."); }
    btn.disabled = false;
  });
}
