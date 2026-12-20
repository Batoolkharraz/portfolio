# Batool's portfolio website

A colourful portfolio in Arabic and English. It has a drawing-room home page, portrait orders, prints in sizes, graphic design, websites and apps, games, stories and storyboards (5 display styles), and a small dashboard.

- **Arabic is the main language** (right to left). English is at `/en/...`.
- No payments for now. Customers send an order, and you contact them on WhatsApp.
- No server. The site is static. Data is in **Firebase** (free Spark plan), pictures are in **Cloudinary** (free), and the site is hosted on **Netlify** (free; Render works too, see D).

## 1. Try it first (no accounts needed)

```bash
npm install
npm run dev
```

Open the address it prints. With no `.env` file the site runs in **demo mode**: you see a yellow banner, everything is saved in your own browser, and the dashboard at `/admin` accepts **any** email and password. Use it to try the dashboard, add a drawing, add a story and place an order.

In the dashboard, **Content and settings > Reset the demo** brings back the original content.

## 2. Make it real (about 30 minutes, all free)

You do these steps yourself, because they need your accounts. Never send your passwords or any "service account" key to anyone, including Claude.

### A. Firebase (database and login)
1. Go to the Firebase console and create a project. You can turn off Google Analytics.
2. **Build > Authentication > Get started > Email/Password > Enable.**
3. **Authentication > Users > Add user.** Use your own email and a strong password. This is your dashboard login. Copy the **User UID** of this user.
4. **Build > Firestore Database > Create database**. Choose a location near you and **production mode**.
5. Open `firestore.rules` in this project. In the first project the admin UID is already filled in; for a new Firebase project replace it with your own UID. Then copy the whole file into **Firestore > Rules** and click **Publish**.
6. **Project settings > Your apps > Web (`</>`)**. Register an app and copy the config values into your `.env` file (see `.env.example`). These values are not secret.
7. **Authentication > Settings > Authorized domains**: add your Render address when you have it.

### B. Cloudinary (pictures)
1. Create a free Cloudinary account. Copy the **cloud name**.
2. **Settings > Upload > Upload presets > Add upload preset.** Make two presets with **Signing mode: Unsigned**:
   - `portfolio_admin`: for your drawings (folder `portfolio`).
   - `portfolio_customer`: for customers' reference photos (folder `customer-refs`). Set a small max file size and only allow image formats.
3. Put the cloud name and the two preset names in `.env`.

### C. First run with the real data
```bash
cp .env.example .env     # then fill it in
npm run dev
```
Open `/admin`, sign in with your Firebase user, go to **Content and settings** and click **Load default content** once. This puts the 13 drawings, 5 stories, prices and games into your database. The drawing files are in `public/img`. After that, add your own drawings from **Drawings**.

### D. Put it online (Netlify is what this site uses; Render is the alternative)

**Netlify:** *Add new project > Import from GitHub*, pick the repository. `netlify.toml` already has the build command, the `dist` folder, and the redirect that makes every address open `index.html`. Add the same variables as `.env` in *Project configuration > Environment variables*.

**Render (alternative):**
1. Push this project to a GitHub repository.
2. In Render: **New > Static Site**, choose the repository. Build command `npm ci && npm run build`, publish directory `dist`. (`render.yaml` already has this.)
3. Add the same environment variables from `.env` in Render > Environment.
4. Under **Redirects/Rewrites** add: source `/*`, destination `/index.html`, action **Rewrite**. (Needed so links like `/en/portraits` open directly.)
5. Add your Render address to Firebase **Authorized domains** (step A7).

## 3. Things to replace before you share the site

Everything is placeholders until you set it in **Dashboard > Content and settings**:
- Display name (Arabic and English), your photo, tagline.
- WhatsApp number, email, Instagram, GitHub, LinkedIn, CV link.
- Games (name, description, link, picture) and design projects (pictures).
- Prices (**Prices** page). Website and design prices are shown as "by agreement".

Privacy: do not put your home address or birth date on the site. The CV reference contacts are not included on purpose.

## 4. How it works

| Folder | What is in it |
|---|---|
| `src/pages` | The public pages (Home, About, Portraits, Shop, Print, Order, Confirm and tracking, Graphic design, Tech, Games, IT, Drawings, Stories, StoryView) |
| `src/components/Viewers.jsx` | The 5 story viewers: 3D fan, flip book, vertical strip, cinema screen, scene board |
| `src/admin` | The dashboard: overview, drawings, stories editor, orders, requests, prices, content and settings |
| `src/data` | `demo.js` (browser demo), `firebase.js` (real data), `seed.js` (default content), `cloudinary.js` (images) |
| `src/room` | The home-page room (HTML taken from the design) |
| `src/i18n` | English texts. The Arabic text itself is the key, for example `t('اطلبي الآن')`. English comes from `en.json` and `extra.json` |

- **Orders**: a customer gets a code like `BK-123456`. The page `/order/done/<code>` shows the progress. Only the status and the date are public. Names and phone numbers are visible only to you.
- **Languages**: every dashboard text field has an Arabic and an English box. If one is empty the other is used.
- **Add a new Arabic text**: write it as `t('...')`, then add its English in `src/i18n/extra.json`. `python3 tools/check_i18n.py` lists Arabic texts that have no English yet.
- **Prices**: the print size prices are on **Prices**. One drawing can have its own price for a size (**Drawings > Edit**).

## 5. Free plan limits to know

- Firebase Spark: Firestore has a daily free quota for reads and writes. A small portfolio stays far below it. There is no Firebase Storage here, so pictures go to Cloudinary.
- Free static hosts (Netlify, Render) have a monthly bandwidth allowance. Cloudinary serves the images, so it stays light.
- If your project outgrows a limit, Firebase and Cloudinary stop or slow down. They do not charge you unless you upgrade to a paid plan.

## 6. Checks that were run

The code was built and tried in a browser in **demo mode**: all pages in Arabic and English at desktop and phone sizes, the order flow (cart, order, confirmation, tracking), the dashboard (login, add a drawing, change a price, add and publish a story, order status, pause orders, English dashboard). The live setup was later tried on the real project: Firebase login, Firestore rules, loading the default content, one test order, its status change and the customer tracker all worked on Netlify. Image uploads (Cloudinary) are the one part not yet tried.
