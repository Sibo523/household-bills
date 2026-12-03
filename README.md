# Household Bills

A small phone-first React app for tracking household bills, splitting them, and working out how much to save each month.

## What it does

- **Bills**: add each bill (electricity, water, rent, internet…) with its usual amount, how often it comes (monthly, every 2 / 3 / 6 months, yearly), and how many people share it (÷2, ÷3, ÷4 or any number).
  The app shows **your share** and **how much to put aside every month** so the money is there when the bill arrives.
- **Home**: pick a month and see what's due, what you've paid and what's left. Tap **Pay** to record a payment (you can change the amount if the real bill differs). The **Coming up** list shows the next 3 months.
- **Calc**: a calculator with quick **Split between** (÷2, ÷3, ÷4…) and **Save it up over** (2, 3, 6, 12 months) buttons. Tap **Save as transaction** to store the result.
- **History**: all transactions grouped by month, with monthly totals. Tap one to edit or delete it.
- **Settings**: currency symbol, download/restore a backup file, delete all data.

Amount fields also accept sums, e.g. `870+30`.

Dark and light themes follow your phone setting. Design choices are in [DESIGN.md](DESIGN.md).

All data is stored **only on your device** (browser localStorage). Nothing is sent anywhere.

## Run it

Needs [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Vite prints a `Network:` address such as `http://192.168.1.20:5173`. Open that on your phone (same Wi-Fi as the computer).

### Install it on the phone (home-screen app)

```bash
npm run build
npm run preview      # serves the built app on your network
```

Open the address on the phone, then **Share → Add to Home Screen** (iPhone) or **⋮ → Add to Home screen / Install app** (Android).

Note: data is saved per address. `http://192.168.1.20:5173` (dev) and `:4173` (preview) keep separate data, so use the same one every time, and download a backup from Settings now and then.
Offline mode (service worker) only switches on when the app is served over `https` or `localhost`. For a home-screen app that works without the computer running, host the `dist/` folder on any free static host (GitHub Pages, Netlify, Cloudflare Pages).
