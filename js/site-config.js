// =====================================================================
// NOTTE NERA - SITE SETTINGS
// Edit this file with your own details. Blank values are simply hidden
// on the website, so nothing false is ever shown by accident.
// =====================================================================

// Paste your Firebase web-app config here (Firebase Console > Project settings > Your apps).
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBF5aWz8Vv9FqyPd9Jr6Hmj78iYFIoEjlI",
  authDomain: "notte-nera.firebaseapp.com",
  projectId: "notte-nera",
  storageBucket: "notte-nera.firebasestorage.app",
  messagingSenderId: "215961886109",
  appId: "1:215961886109:web:8bab872280a20e9f942374"
};

export const SITE = {
  brand: "NOTTE NERA",
  whatsapp: "",     // digits only, country code first, e.g. "8801712345678". Blank hides WhatsApp buttons.
  phone: "",        // shown on the Contact page if filled
  email: "",        // shown on the Contact page if filled
  address: "",      // shop or pickup address. Blank = not shown. Only fill in a real one.
  bkashNumber: "01618500927",  // blank = bKash payment option is hidden
  nagadNumber: "01618500927",  // blank = Nagad payment option is hidden
  shipping: { dhaka: 0, outside: 500 }, // delivery fee in BDT
  deliveryNote: "Delivery time depends on your area. We confirm every order by phone before dispatch.",
  warranty: "",     // e.g. "6-month service warranty". Blank = no warranty is mentioned anywhere.
  returnPolicy: "Contact us within 7 days of delivery if there is a problem with your order.",
  story: [
    "Notte Nera takes its name from the Italian for \u201cblack night\u201d. We keep things simple: dark dials, gold detailing and a quiet, confident look.",
    "Every order is confirmed by phone before it ships, so you always know what is on its way."
  ],
  appCheckSiteKey: "" // optional: reCAPTCHA v3 site key for Firebase App Check (see README)
};
