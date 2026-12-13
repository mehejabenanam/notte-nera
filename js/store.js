import { db, configured, collection, getDocs, query, where, addDoc, serverTimestamp } from "./firebase.js";
import { generateSeed } from "../data/seed.js";
import { toast } from "./utils.js";

const KEY = "notte_nera_cart_v2";

function loadCart() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(c) ? c.filter((i) => i && typeof i.id === "string" && Number.isInteger(i.qty) && i.qty > 0) : [];
  } catch { return []; }
}

class Store {
  products = [];
  loaded = false;
  demo = false;
  failed = false;
  cart = loadCart();
  subs = [];

  on(fn) { this.subs.push(fn); }
  emit() { this.subs.forEach((f) => f()); }

  async fetchCatalog() {
    this.demo = !configured;
    this.failed = false;
    if (!configured) {
      this.products = generateSeed({ visible: true });
    } else {
      try {
        const snap = await getDocs(query(collection(db, "products"), where("visible", "==", true)));
        this.products = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      } catch (e) {
        console.error(e);
        this.products = [];
        this.failed = true;
      }
    }
    this.loaded = true;
    return this.products;
  }

  get(id) { return this.products.find((p) => p.id === id); }
  watches() { return this.products.filter((p) => p.category === "watch"); }
  accessories() { return this.products.filter((p) => p.category === "accessory"); }

  // Cart lines are always built from the CURRENT catalogue, so prices are never stale.
  items() {
    return this.cart
      .map((c) => { const p = this.get(c.id); return p ? { ...p, qty: Math.min(c.qty, Math.max(Number(p.stock) || 0, 0)) } : null; })
      .filter((i) => i && i.qty > 0);
  }
  count() { return this.items().reduce((s, i) => s + i.qty, 0); }
  subtotal() { return this.items().reduce((s, i) => s + i.price * i.qty, 0); }

  save() { localStorage.setItem(KEY, JSON.stringify(this.cart)); this.emit(); }

  add(id, q = 1) {
    const p = this.get(id);
    if (!p || !(p.stock > 0)) return toast("This piece is currently unavailable.");
    const e = this.cart.find((i) => i.id === id);
    const want = (e ? e.qty : 0) + q;
    if (want > p.stock) toast(`Only ${p.stock} available.`);
    const qty = Math.min(want, p.stock);
    if (e) e.qty = qty; else this.cart.push({ id, qty });
    this.save();
    toast(`${p.name} added to your bag.`);
  }
  setQty(id, d) {
    const p = this.get(id), e = this.cart.find((i) => i.id === id);
    if (!e || !p) return;
    e.qty = Math.min(e.qty + d, p.stock);
    if (e.qty <= 0) this.cart = this.cart.filter((i) => i.id !== id);
    this.save();
  }
  remove(id) { this.cart = this.cart.filter((i) => i.id !== id); this.save(); }
  clear() { this.cart = []; this.save(); }
}
export const store = new Store();

// Contact-form messages and newsletter sign-ups are saved in Firestore (collection "messages").
export async function sendMessage({ type, name = "", contact, message = "" }) {
  if (!configured) throw new Error("This form is not connected yet.");
  const last = Number(localStorage.getItem("nn_msg_t")) || 0;
  if (Date.now() - last < 20000) throw new Error("Please wait a few seconds and try again.");
  await addDoc(collection(db, "messages"), {
    type, name: name.slice(0, 80), contact: contact.slice(0, 120), message: message.slice(0, 1000), createdAt: serverTimestamp()
  });
  localStorage.setItem("nn_msg_t", String(Date.now()));
}
