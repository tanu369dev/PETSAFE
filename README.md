# PETSAFE – Smart Pet Safety & Care Platform

> Their Safety. Your Peace of Mind.

A multi-page React demo for pet owners: live tracking, safe-zone alerts, lost & found, health reminders, emergency SOS and multi-pet profiles.

**Demo build:** all pets, GPS positions, alerts and SOS delivery are *simulated sample data*. Real tracking needs GPS hardware, a backend, notification providers and a map provider.

## Stack
React 18 · Vite · Tailwind CSS 3 · Lucide icons · React Router (hash routing)

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```
Log in with **Continue with demo account (Alex)**. Data is saved in your browser's localStorage; use "Reset demo data" in the footer to restore the samples.

## Pages
Home · About · Features · Live Tracking (map, history, safe zones) · Pet Dashboard · Health Centre · Lost & Found · Login / Signup

## Project structure
```
index.html
package.json
package-lock.json
vite.config.js
vite.single.config.js   (optional: single-file build)
tailwind.config.js
postcss.config.js
src/
  main.jsx  App.jsx  index.css  data.js  store.jsx
  components/  Layout.jsx  MapView.jsx  PetForm.jsx  SOSModal.jsx  FeatureIcon.jsx  ui.jsx
  pages/       Home  About  Features  Tracking  Dashboard  Health  LostFound  Auth (.jsx)
public/
  favicon.svg
```
There are no photo assets: pets use emoji avatars and users can upload photos at runtime.

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. Vercel → Add New → Project → import the repo.
3. Framework preset: Vite (build `npm run build`, output `dist`).
4. Deploy. Hash routing means no rewrite rules are needed.

## Future integrations
Backend + database · authentication · GPS tracker APIs · push/SMS notifications · map provider (replace `MapView.jsx`).
