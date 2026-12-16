# Plainview College Website

Modern, full-stack website for **Plainview College** (Mthatha, Eastern Cape, South Africa) — including College, High School, admissions, and an integrated online shop for official uniforms and stationery.

## Features

- **Full website**: Home, About, College, High School, Programmes, Study Online (Cisco), Finance, News & Events, Contact.
- **Admissions**: Online College and High School application forms (stored server-side).
- **Online shop**: Official Plainview uniforms, sportswear, matric wear, stationery, bags & accessories.
- **Cart & checkout**: Size selection, quantity controls, delivery or campus collection.
- **Payments**:
  - **Yoco** (online card/EFT checkout) — real integration via Yoco Checkout API.
  - **Cash on Delivery / Collection** — fully working COD flow.
- **Order management**: Orders stored in SQLite (`data/plainview.db`) with order confirmation pages.
- **Responsive, South African design**: Mobile-first UI with Plainview branding.

## Tech stack

- **Frontend**: React + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: SQLite via Node's built-in `node:sqlite`
- **Payments**: Yoco Checkout API (`https://payments.yoco.com/api/checkouts`)

## Run locally

```bash
npm install
npm run dev
```

The app runs on [http://localhost:3000](http://localhost:3000) (Express serves the API and Vite in middleware mode).

### Production build

```bash
npm install
npm run build
npm start
```

## Yoco setup (live payments)

1. Create/activate your Yoco account and enable **Online Payments**.
2. Copy your secret key from the Yoco portal.
3. Create a `.env` file (see `.env.example`):

```env
YOCO_SECRET_KEY=sk_live_xxxxxxxxxxxxxxxxx
YOCO_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx   # optional but recommended
```

4. Restart the server.

### How the Yoco flow works

- The frontend creates an order (`POST /api/orders`).
- The server creates a Yoco checkout (`POST https://payments.yoco.com/api/checkouts`) with the order amount in ZAR cents and your `success/cancel/failure` URLs.
- The customer is redirected to Yoco's secure hosted checkout page.
- Yoco redirects back to `/payment/success?ref=...` (or cancel/failure).
- For reliable fulfilment, configure a Yoco webhook pointing to:

```
POST https://your-domain.com/api/payments/yoco/webhook
```

Recommended webhook events: `payment.succeeded`, `payment.failed`.

> **Note:** If `YOCO_SECRET_KEY` is not set (or the Yoco API is unreachable in a restricted environment), the checkout falls back to a built-in demo payment screen so the full order flow can be tested end-to-end. Set `YOCO_SECRET_KEY` in production for real payments.

## Cash on Delivery (COD)

COD is available as a first-class checkout option. The customer places the order, receives an order reference/confirmation, and pays on delivery or campus collection.

## Project structure

```text
server/
  index.js        # Express API + Vite middleware/static serving
  products.js     # Product catalogue
src/
  components/     # UI components
  context/        # Cart context (localStorage)
  pages/          # Route pages
  styles/         # Global/layout/shop/page styles
  utils/          # API + formatting helpers
public/
  images/         # Hero images and product SVG illustrations
data/
  plainview.db    # SQLite database (created at runtime)
```

## Contact details (as configured)

- **Mthatha Campus:** 047 065 0109 / 079 704 8825 / mthatha@plainviewcollege.co.za
- **High School:** 047 050 4420 / 081 871 4796 / pvc.high@plainviewcollege.co.za
- **WhatsApp:** 079 704 8825

### GitHub Pages preview

GitHub Pages must be configured in repository **Settings → Pages → Build and deployment → Source: GitHub Actions**. Once this workflow reaches `main`, it builds and deploys the static preview to `/pvc/`. This deployment uses hash-based routes so navigation and refreshes work on Pages. To test the Pages build locally, run `VITE_GITHUB_PAGES=true npm run build` and serve `dist` under `/pvc/`.

**Pages is a static preview only.** It does not host Express, SQLite, document verification, application submissions, products, orders, or payment endpoints. Use a separately deployed backend and appropriate secure integration for a live service; do not rely on Pages to accept applications or payments. The regular `npm run dev` and server production build retain the usual routes and backend.
