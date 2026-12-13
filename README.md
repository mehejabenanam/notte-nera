# Notte Nera: watch store

Static website (plain HTML, CSS, JavaScript) with Firebase for the product database, owner login, photo uploads and orders. It runs free on GitHub Pages.

## 1. Try it on your computer (demo mode)
ES modules do not work when you double-click `index.html`, so start a tiny local server inside this folder:

```bash
python -m http.server 8000
```

Open http://localhost:8000. With no Firebase keys, the site shows sample products and a "Demo mode" bar, and ordering is switched off. (VS Code "Live Server" works too.)

Google Colab is fine for experimenting, but it cannot host the live site. Use GitHub Pages for that.

## 2. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Add project**.
2. **Build > Authentication > Get started**. Turn on **Email/Password**. Open the **Users** tab, click **Add user** with your own email and a strong password, then **copy that user's UID**.
3. **Build > Firestore Database > Create database**, production mode, a region near you.
4. **Build > Storage > Get started**.
5. Open `firestore.rules` and `storage.rules`. Replace `REPLACE_WITH_YOUR_ADMIN_UID` with your UID (once in the Firestore file, twice in the Storage file). Paste each file into the **Rules** tab of its product and click **Publish**.
6. **Project settings (gear icon) > Your apps > Web (</>)**. Register an app and copy the config into `js/site-config.js` (`FIREBASE_CONFIG`).

## 3. Fill in your business details
Edit `js/site-config.js`: WhatsApp number, phone, email, bKash and Nagad numbers, delivery fees, return policy, and warranty. Anything left blank is hidden. Only write things that are true and that you will honour: the warranty, return policy and delivery promises are shown to customers as your commitments.

## 4. Add your products
1. Run the site, open `/#/admin` (for example http://localhost:8000/#/admin) and sign in. There is no link to this page on the public site.
2. Add products with **Add product**, including photos. Or click **Load sample items** to create 50 sample watches and 30 accessories. They are saved **hidden with stock 0**, so edit the details, set real prices and stock, then switch each one to **Visible**.
3. Use the Products table to change price and stock inline, hide items, or delete them.

## 5. Handling orders
Orders appear in the **Orders** tab. Customers choose their own price and quantity in their browser, so the admin flags any order whose prices differ from your catalogue. Always check an order, then call the customer to confirm it.
- Moving an order to **confirmed** (or shipped or delivered) takes the items out of stock. Moving it to **cancelled** puts them back.
- Messages from the Contact form and mailing-list sign-ups appear in the **Messages** tab.

## 6. Put it on GitHub Pages
```bash
git init
git add .
git commit -m "Notte Nera website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/notte-nera.git
git push -u origin main
```
On GitHub: **Settings > Pages > Deploy from a branch > main / (root) > Save**. Your site will be at `https://YOUR_USERNAME.github.io/notte-nera/`. If sign-in complains about an unauthorised domain, add `YOUR_USERNAME.github.io` under **Authentication > Settings > Authorized domains**.

## 7. Lock it down (do these before going live)
- **Google Cloud Console > APIs & Services > Credentials**: open your Firebase browser key and restrict it to your site's address (`YOUR_USERNAME.github.io/*`).
- **Authentication > Settings > User actions**: turn off self sign-up, so only the account you created can exist.
- Optional spam protection: turn on **App Check** with reCAPTCHA v3 and paste the site key into `appCheckSiteKey` in `site-config.js`.
- Your Firebase config in `site-config.js` is not a secret. Your security comes from the rules files, so make sure both are published with your real UID.

## 8. Before you take real orders
- Replace placeholder photos with real, dark-background product photos you own or have a licence for.
- Check every description and detail on the site is true for the products you actually sell.
- Read the Privacy policy page and the Delivery and returns page and change anything that is not how you really work.
- Place a test order (cash on delivery) and watch it arrive in the admin.
