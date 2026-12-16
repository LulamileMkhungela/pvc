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

> **Note:** Demo checkout is available only in development. Production requires Yoco credentials, a webhook secret, and a configured frontend URL; failures do not fall back to simulated payments.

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

**Pages is a static preview only.** It does not host Express, SQLite, application submissions, orders, or payment endpoints. The bundled catalogue can be browsed and preliminary document checks run in the browser when no API is configured; these checks cannot prove authenticity or confirm payment. Use a separately deployed backend and appropriate secure integration for a live service; do not rely on Pages to accept applications or payments. The regular `npm run dev` and server production build retain the usual routes and backend.

### Connecting a separately hosted API

This repository includes the connection plumbing but **does not deploy a backend**. Run the Express server on a trusted HTTPS host with Node 22 and persistent, backed-up storage; configure `DATA_DIR` for that storage. Restrict `ALLOWED_ORIGINS` to the frontend origin (for example, `https://lulamilemkhungela.github.io`). Set `FRONTEND_URL` to the full Pages site URL and `FRONTEND_HASH_ROUTER=true` for Yoco return links. Set the GitHub Actions repository variable `VITE_API_BASE_URL` to the backend's public HTTPS origin, then redeploy Pages. Never put secrets in a `VITE_` variable.

This is not a production-readiness guarantee: applications currently save form details but not the uploaded documents, there is no admissions portal or notification, OCR is not authoritative and is not enforced server-side, and access controls, abuse protection, data security and backup policies need review. Configure Yoco's server-side secret and webhook secret before using online payment, and test real provider callbacks; production rejects unsigned webhooks and disables the demo payment endpoint. Do not accept real applications or payments until deployment, privacy and end-to-end testing are complete.

Local document checks use bundled Tesseract.js OCR assets and PDF.js; images and PDFs (up to five pages and 10 MB) are checked in the browser. They can misread or reject valid documents and cannot establish authenticity. Files are not delivered to admissions. OCR assets in `public/ocr` come from the installed Tesseract.js, tesseract.js-core and @tesseract.js-data/eng packages; see their package licences.
