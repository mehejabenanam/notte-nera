import {
  auth, db, storage, configured, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy, writeBatch, increment,
  ref, uploadBytes, getDownloadURL
} from "../firebase.js";
import { esc, bdt, toast, fmtDate, specsToText, parseSpecs, safeUrl } from "../utils.js";
import { generateSeed } from "../../data/seed.js";

let unsub = null, tab = "products", editing = null, items = [], orders = [], msgs = [];
const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"];
const HOLDS_STOCK = ["confirmed", "shipped", "delivered"]; // statuses where the order's items are taken out of stock
const ID_OK = /^[a-z0-9-]{2,60}$/;
const qtyOf = (i) => Math.max(0, Math.floor(Number(i.qty) || 0));

// Called by the router on every page change, so the login listener never lingers.
export function cleanupAdmin() { if (unsub) { unsub(); unsub = null; } }

export function renderAdmin(root) {
  cleanupAdmin();
  if (!configured) {
    root.innerHTML = `<div class="container admin"><div class="panel narrow center"><h1>Connect Firebase first</h1><p class="muted">Open <code>js/site-config.js</code>, paste your Firebase keys, then reload this page.</p></div></div>`;
    return;
  }
  root.innerHTML = `<div class="container admin"><p class="muted center">Loading...</p></div>`;
  unsub = onAuthStateChanged(auth, (user) => {
    if (!location.hash.startsWith("#/admin")) return;
    user ? load(root) : login(root);
  });
}

function login(root) {
  root.innerHTML = `<div class="container admin"><form id="lf" class="panel narrow"><h1>Owner sign-in</h1>
    <div class="form-row"><label for="le">Email</label><input id="le" type="email" class="field" required autocomplete="username"></div>
    <div class="form-row"><label for="lp">Password</label><input id="lp" type="password" class="field" required autocomplete="current-password"></div>
    <button class="btn solid wide" type="submit">Sign in</button></form></div>`;
  root.querySelector("#lf").onsubmit = async (e) => {
    e.preventDefault();
    try { await signInWithEmailAndPassword(auth, e.target.elements.le.value.trim(), e.target.elements.lp.value); }
    catch { toast("Sign-in failed. Check your email and password."); }
  };
}

async function load(root) {
  try {
    const [p, o, m] = await Promise.all([
      getDocs(collection(db, "products")),
      getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc"))),
      getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")))
    ]);
    items = p.docs.map((d) => ({ ...d.data(), id: d.id }));
    orders = o.docs.map((d) => ({ ...d.data(), id: d.id }));
    msgs = m.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch (e) {
    if (e.code === "permission-denied") {
      root.innerHTML = `<div class="container admin"><div class="panel narrow center"><h1>Not authorised</h1><p class="muted">This account is not the store owner. Check the UID in your Firestore rules.</p><button class="btn" id="so">Sign out</button></div></div>`;
      root.querySelector("#so").onclick = () => signOut(auth);
    } else toast("Could not load admin data: " + e.message);
    return;
  }
  shell(root);
}

function shell(root) {
  const fresh = orders.filter((o) => o.status === "new").length;
  const tabs = [["products", `Products (${items.length})`], ["edit", editing ? "Edit product" : "Add product"],
    ["orders", `Orders (${orders.length})${fresh ? `, ${fresh} new` : ""}`], ["messages", `Messages (${msgs.length})`]];
  root.innerHTML = `<div class="container admin">
    <div class="row between end"><h1>Store admin</h1><div class="row"><button class="btn" id="seed">Load sample items</button><button class="btn" id="so">Sign out</button></div></div>
    <div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${tab === k ? "on" : ""}" data-tab="${k}">${l}</button>`).join("")}</div>
    <div id="panel"></div></div>`;
  root.querySelector("#so").onclick = () => signOut(auth);
  root.querySelector("#seed").onclick = () => seed(root);
  root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => {
    if (b.dataset.tab === "edit" && tab !== "edit") editing = null;
    tab = b.dataset.tab; shell(root);
  }));
  const panel = root.querySelector("#panel");
  ({ products: productsTab, edit: editTab, orders: ordersTab, messages: msgsTab })[tab](panel, root);
}

async function seed(root) {
  if (!confirm("Load 80 SAMPLE items (50 watches, 30 accessories)?\n\nItems with the same IDs (nn-watch-01 ...) will be overwritten, so any edits you made to them are lost.")) return;
  const live = confirm("Show the sample items on your shop right away, with sample stock?\n\nOK = show them now (good for a demo or an assignment)\nCancel = save them hidden with stock 0, and switch them on yourself later");
  try {
    const b = writeBatch(db);
    generateSeed(live ? { visible: true } : { visible: false, stock: 0 }).forEach((p) => b.set(doc(db, "products", p.id), p));
    await b.commit();
    toast(live ? "Sample items loaded and visible on the shop." : "Sample items loaded (hidden).");
    await load(root);
  } catch (e) { toast("Could not load samples: " + e.message); }
}

function productsTab(panel, root) {
  if (!items.length) { panel.innerHTML = `<div class="panel center"><p class="muted">No products yet. Add one, or load the sample items and edit them.</p></div>`; return; }
  panel.innerHTML = `<div class="table-wrap"><table class="t"><thead><tr><th>Product</th><th>Price (BDT)</th><th>Stock</th><th>On the site</th><th></th></tr></thead><tbody>
    ${[...items].sort((a, b) => a.id.localeCompare(b.id)).map((p) => `<tr>
      <td><strong>${esc(p.name)}</strong><br><span class="muted sm">${esc(p.collection)}, ${esc(p.id)}</span></td>
      <td><input class="field sm-in" type="number" min="0" value="${Number(p.price) || 0}" data-f="price" data-id="${esc(p.id)}" aria-label="Price"></td>
      <td><input class="field sm-in" type="number" min="0" value="${Number(p.stock) || 0}" data-f="stock" data-id="${esc(p.id)}" aria-label="Stock"></td>
      <td><button class="link" data-act="vis" data-id="${esc(p.id)}">${p.visible ? "Visible" : "Hidden"}</button></td>
      <td class="row"><button class="link" data-act="edit" data-id="${esc(p.id)}">Edit</button><button class="link danger" data-act="del" data-id="${esc(p.id)}">Delete</button></td></tr>`).join("")}
    </tbody></table></div>`;
  panel.onclick = async (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const p = items.find((x) => x.id === b.dataset.id); if (!p) return;
    try {
      if (b.dataset.act === "vis") { await updateDoc(doc(db, "products", p.id), { visible: !p.visible }); p.visible = !p.visible; shell(root); }
      else if (b.dataset.act === "edit") { editing = p; tab = "edit"; shell(root); }
      else if (b.dataset.act === "del") {
        if (!confirm(`Delete "${p.name}" permanently?`)) return;
        await deleteDoc(doc(db, "products", p.id)); items = items.filter((x) => x.id !== p.id); shell(root); toast("Deleted.");
      }
    } catch (err) { toast("Could not save: " + err.message); }
  };
  panel.onchange = async (e) => {
    const f = e.target.dataset.f; if (!f) return;
    const v = Number(e.target.value);
    if (!(v >= 0)) return toast("Enter a number of 0 or more.");
    const val = f === "stock" ? Math.floor(v) : v;
    try {
      await updateDoc(doc(db, "products", e.target.dataset.id), { [f]: val });
      const p = items.find((x) => x.id === e.target.dataset.id); if (p) p[f] = val;
      toast("Saved.");
    } catch (err) { toast("Could not save: " + err.message); }
  };
}

function editTab(panel, root) {
  const p = editing, isEdit = Boolean(p);
  const v = (k, d = "") => esc(p && p[k] != null ? p[k] : d);
  panel.innerHTML = `<form id="pf" class="panel wide-panel"><h2>${isEdit ? "Edit " + esc(p.name) : "Add a product"}</h2>
    <div class="two">
      <div class="form-row"><label for="pid">Product ID</label><input id="pid" name="pid" class="field" required value="${esc(p ? p.id : "nn-" + Date.now().toString(36))}" ${isEdit ? "readonly" : ""}><small class="muted">Lowercase letters, numbers and dashes. Cannot be changed later.</small></div>
      <div class="form-row"><label for="category">Type</label><select id="category" name="category" class="field"><option value="watch" ${p && p.category === "accessory" ? "" : "selected"}>Watch</option><option value="accessory" ${p && p.category === "accessory" ? "selected" : ""}>Accessory</option></select></div>
      <div class="form-row"><label for="pname">Name</label><input id="pname" name="pname" class="field" required maxlength="100" value="${v("name")}"></div>
      <div class="form-row"><label for="collection">Collection or accessory type</label><input id="collection" name="collection" class="field" required maxlength="60" value="${v("collection", "Notte")}"></div>
      <div class="form-row"><label for="price">Price (BDT)</label><input id="price" name="price" type="number" min="0" class="field" required value="${v("price", 10000)}"></div>
      <div class="form-row"><label for="stock">Stock</label><input id="stock" name="stock" type="number" min="0" class="field" required value="${v("stock", 1)}"></div>
    </div>
    <div class="form-row"><label for="description">Description</label><textarea id="description" name="description" rows="3" class="field" required maxlength="800">${v("description")}</textarea></div>
    <div class="form-row"><label for="specs">Details, one per line as "Label: value"</label><textarea id="specs" name="specs" rows="5" class="field" placeholder="Case: 40mm&#10;Movement: Automatic&#10;Strap: Black leather&#10;Water resistance: 50m">${esc(specsToText(p && p.specs))}</textarea><small class="muted">Watches use Case and Strap for the shop filters.</small></div>
    <div class="form-row"><label for="images">Image links, one per line (the first is the main photo)</label><textarea id="images" name="images" rows="3" class="field">${esc(((p && p.images) || []).join("\n"))}</textarea></div>
    <div class="form-row"><label for="files">Or upload photos (adds to the list above)</label><input id="files" name="files" type="file" accept="image/*" multiple class="field"></div>
    <div class="row"><label class="check"><input type="checkbox" name="featured" ${p && p.featured ? "checked" : ""}> Featured</label><label class="check"><input type="checkbox" name="visible" ${!p || p.visible ? "checked" : ""}> Show on the site</label></div>
    <div class="row mt"><button class="btn solid" id="save" type="submit">Save product</button>${isEdit ? `<button class="btn" id="cancel" type="button">Cancel</button>` : ""}</div></form>`;
  const cancel = panel.querySelector("#cancel");
  if (cancel) cancel.onclick = () => { editing = null; tab = "products"; shell(root); };
  panel.querySelector("#pf").onsubmit = async (e) => {
    e.preventDefault();
    const E = e.target.elements, btn = panel.querySelector("#save");
    const id = E.pid.value.trim(), price = Number(E.price.value), stock = Math.floor(Number(E.stock.value));
    if (!ID_OK.test(id)) return toast("Product ID: use lowercase letters, numbers and dashes (2 to 60 characters).");
    if (!(price >= 0) || !(stock >= 0)) return toast("Price and stock must be 0 or more.");
    btn.disabled = true; btn.textContent = "Saving...";
    try {
      const images = E.images.value.split("\n").map(safeUrl).filter(Boolean);
      for (const file of E.files.files) {
        if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) throw new Error(`${file.name}: use an image under 5 MB.`);
        const r = ref(storage, `products/${id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`);
        await uploadBytes(r, file);
        images.push(await getDownloadURL(r));
      }
      const data = {
        category: E.category.value, name: E.pname.value.trim(), collection: E.collection.value.trim(), price, stock,
        featured: E.featured.checked, visible: E.visible.checked, description: E.description.value.trim(),
        specs: parseSpecs(E.specs.value), images
      };
      await setDoc(doc(db, "products", id), data);
      const at = items.findIndex((x) => x.id === id);
      if (at >= 0) items[at] = { ...data, id }; else items.push({ ...data, id });
      editing = null; tab = "products"; shell(root); toast("Product saved.");
    } catch (err) {
      toast("Could not save: " + err.message);
      btn.disabled = false; btn.textContent = "Save product";
    }
  };
}

async function setStatus(o, next) {
  const was = Boolean(o.stockApplied), should = HOLDS_STOCK.includes(next);
  const lines = Array.isArray(o.items) ? o.items : [];
  if (should !== was) {
    if (lines.some((i) => !ID_OK.test(String(i.id)))) throw new Error("This order has an invalid product ID.");
    if (should) {
      const short = lines.filter((i) => ((items.find((p) => p.id === i.id) || {}).stock ?? 0) < qtyOf(i)).map((i) => i.name);
      if (short.length && !confirm(`Recorded stock is lower than ordered for: ${short.join(", ")}.\nConfirm anyway?`)) throw new Error("Cancelled.");
    }
  }
  const b = writeBatch(db);
  if (should !== was) lines.forEach((i) => b.update(doc(db, "products", i.id), { stock: increment(should ? -qtyOf(i) : qtyOf(i)) }));
  b.update(doc(db, "orders", o.id), { status: next, stockApplied: should });
  await b.commit();
  if (should !== was) lines.forEach((i) => { const p = items.find((x) => x.id === i.id); if (p) p.stock = (Number(p.stock) || 0) + (should ? -qtyOf(i) : qtyOf(i)); });
  o.status = next; o.stockApplied = should;
}

function ordersTab(panel, root) {
  if (!orders.length) { panel.innerHTML = `<div class="panel center"><p class="muted">No orders yet.</p></div>`; return; }
  panel.innerHTML = `<div class="table-wrap"><table class="t"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead><tbody>
    ${orders.map((o) => {
      const lines = Array.isArray(o.items) ? o.items : [];
      const off = lines.some((i) => { const p = items.find((x) => x.id === i.id); return !p || p.price !== i.price; }) ||
        lines.reduce((s, i) => s + Number(i.price) * qtyOf(i), 0) !== o.subtotal;
      return `<tr>
        <td><strong>${esc(String(o.id).slice(0, 8).toUpperCase())}</strong><br><span class="muted sm">${esc(fmtDate(o.createdAt))}</span></td>
        <td><strong>${esc(o.customerName)}</strong><br>${esc(o.phone)}<br><span class="muted sm">${esc(o.deliveryArea)}: ${esc(o.address)}</span></td>
        <td>${lines.map((i) => `${esc(i.name)} x${esc(i.qty)}`).join("<br>")}${off ? `<br><span class="warn">Prices differ from the current catalogue. Check before confirming.</span>` : ""}</td>
        <td>${esc(o.paymentMethod)}${o.transactionId ? `<br><span class="gold sm">Transaction ID: ${esc(o.transactionId)}</span>` : ""}</td>
        <td>${bdt(o.total)}</td>
        <td><select class="field sm-in" data-oid="${esc(o.id)}" aria-label="Order status">${STATUSES.map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`;
    }).join("")}</tbody></table></div>`;
  panel.onchange = async (e) => {
    const oid = e.target.dataset.oid; if (!oid) return;
    const o = orders.find((x) => x.id === oid), next = e.target.value;
    try { await setStatus(o, next); toast(`Order ${oid.slice(0, 8).toUpperCase()} is now ${next}.`); }
    catch (err) { toast(err.message || "Could not update the order."); ordersTab(panel, root); }
  };
}

function msgsTab(panel, root) {
  if (!msgs.length) { panel.innerHTML = `<div class="panel center"><p class="muted">No messages or sign-ups yet.</p></div>`; return; }
  panel.innerHTML = `<div class="table-wrap"><table class="t"><thead><tr><th>When</th><th>Type</th><th>From</th><th>Message</th><th></th></tr></thead><tbody>
    ${msgs.map((m) => `<tr><td class="sm">${esc(fmtDate(m.createdAt))}</td><td>${esc(m.type)}</td><td>${esc(m.name)}<br>${esc(m.contact)}</td><td>${esc(m.message)}</td>
      <td><button class="link danger" data-del="${esc(m.id)}">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
  panel.onclick = async (e) => {
    const id = e.target.dataset.del; if (!id) return;
    try { await deleteDoc(doc(db, "messages", id)); msgs = msgs.filter((m) => m.id !== id); shell(root); }
    catch (err) { toast("Could not delete: " + err.message); }
  };
}
