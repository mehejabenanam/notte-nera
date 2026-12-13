// One place for every Firebase import, so the SDK version is set once.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { initializeAppCheck, ReCaptchaV3Provider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { FIREBASE_CONFIG, SITE } from "./site-config.js";

export const configured = Boolean(FIREBASE_CONFIG.apiKey) && FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";
export let app = null, auth = null, db = null, storage = null;

if (configured) {
  app = initializeApp(FIREBASE_CONFIG);
  if (SITE.appCheckSiteKey) {
    try {
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(SITE.appCheckSiteKey), isTokenAutoRefreshEnabled: true });
    } catch (e) { console.warn("App Check not started:", e.message); }
  }
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export { collection, getDocs, doc, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, writeBatch, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
