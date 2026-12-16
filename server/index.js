import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { nanoid } from 'nanoid';
import crypto from 'crypto';
import http from 'http';
import multer from 'multer';
import { products, categories } from './products.js';
import { verifyDocument } from './verify.js';
import { saIdDobMatches } from '../src/utils/identity.js';
import { schoolGrades } from '../src/utils/schoolGrade.js';
import { programmeCourses } from '../src/utils/programmeSelection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 3000;

const YOCO_SECRET_KEY = process.env.YOCO_SECRET_KEY || '';
const YOCO_API_BASE = 'https://payments.yoco.com/api';

// ---------- DB ----------
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'plainview.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    ref TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL,
    status TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_method TEXT NOT NULL,
    delivery_address TEXT,
    delivery_notes TEXT,
    items_json TEXT NOT NULL,
    subtotal_cents INTEGER NOT NULL,
    shipping_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    yoco_checkout_id TEXT,
    yoco_redirect_url TEXT,
    paid_at TEXT
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    created_at TEXT NOT NULL,
    payload_json TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_orders_ref ON orders(ref);
`);

const insertOrder = db.prepare(`
  INSERT INTO orders (id, ref, created_at, status, payment_method, payment_status, customer_name, customer_email, customer_phone, delivery_method, delivery_address, delivery_notes, items_json, subtotal_cents, shipping_cents, total_cents, yoco_checkout_id, yoco_redirect_url, paid_at)
  VALUES (@id, @ref, @created_at, @status, @payment_method, @payment_status, @customer_name, @customer_email, @customer_phone, @delivery_method, @delivery_address, @delivery_notes, @items_json, @subtotal_cents, @shipping_cents, @total_cents, @yoco_checkout_id, @yoco_redirect_url, @paid_at)
`);
const getOrderByRef = db.prepare(`SELECT * FROM orders WHERE ref = ?`);
const getOrderById = db.prepare(`SELECT * FROM orders WHERE id = ?`);
const updateOrderPayment = db.prepare(`
  UPDATE orders SET payment_status = @payment_status, status = @status, paid_at = @paid_at, yoco_checkout_id = COALESCE(@yoco_checkout_id, yoco_checkout_id), yoco_redirect_url = COALESCE(@yoco_redirect_url, yoco_redirect_url) WHERE ref = @ref
`);
const insertSubmission = db.prepare(`
  INSERT INTO submissions (id, kind, created_at, payload_json) VALUES (?, ?, ?, ?)
`);

// ---------- helpers ----------
function money(cents) {
  return `R ${(cents / 100).toFixed(2)}`;
}
function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}
function isValidPhone(v) {
  const digits = String(v || '').replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}
function isValidPersonName(v) {
  const s = String(v || '').trim();
  if (s.length < 2 || s.length > 80) return false;
  if (!/[A-Za-zÀ-ÿ' -]/.test(s)) return false;
  // reject if it looks like an email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
  // reject if mostly digits
  const letters = (s.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  if (letters < 2) return false;
  // reject obvious test gibberish with no vowels/spaces and very short patterns? keep lenient.
  return true;
}
function cleanStr(v, max = 200) {
  return String(v || '').trim().slice(0, max);
}
function makeRef() {
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = nanoid(6).toUpperCase();
  return `PVC-${ymd}-${rand}`;
}
function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
function getOrigin(req) {
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
}
function computeShipping(deliveryMethod, subtotalCents) {
  if (deliveryMethod === 'collection') return 0;
  // Free delivery over R1500, else flat R120 (SA standard)
  if (subtotalCents >= 150000) return 0;
  return 12000;
}
function findProduct(id) {
  return products.find(p => p.id === id);
}
function sanitiseItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Your cart is empty.');
  }
  const items = rawItems.map((it, idx) => {
    const product = findProduct(it.productId);
    if (!product) throw new Error(`Item ${idx + 1} is no longer available.`);
    const qty = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
    const size = String(it.size || '').trim();
    if (product.sizes && product.sizes.length > 0 && !product.sizes.includes(size)) {
      throw new Error(`Please select a valid size for ${product.name}.`);
    }
    const variant = it.variant ? String(it.variant).trim() : null;
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      qty,
      size: size || null,
      variant: variant || null,
      image: product.image,
      lineTotalCents: product.priceCents * qty,
    };
  });
  const subtotalCents = items.reduce((s, i) => s + i.lineTotalCents, 0);
  return { items, subtotalCents };
}

function normaliseOrder(row) {
  if (!row) return null;
  return {
    id: row.id,
    ref: row.ref,
    createdAt: row.created_at,
    status: row.status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone,
    },
    delivery: {
      method: row.delivery_method,
      address: row.delivery_address ? JSON.parse(row.delivery_address) : null,
      notes: row.delivery_notes || '',
    },
    items: JSON.parse(row.items_json),
    subtotalCents: row.subtotal_cents,
    shippingCents: row.shipping_cents,
    totalCents: row.total_cents,
    yocoCheckoutId: row.yoco_checkout_id,
    paidAt: row.paid_at,
  };
}

// ---------- Yoco ----------
async function createYocoCheckout(order, origin) {
  const frontend = (process.env.FRONTEND_URL || origin).replace(/\/$/, '');
  const routePrefix = process.env.FRONTEND_HASH_ROUTER === 'true' ? '/#' : '';
  const body = {
    amount: order.total_cents,
    currency: 'ZAR',
    successUrl: `${frontend}${routePrefix}/payment/success?ref=${encodeURIComponent(order.ref)}`,
    cancelUrl: `${frontend}${routePrefix}/payment/cancelled?ref=${encodeURIComponent(order.ref)}`,
    failureUrl: `${frontend}${routePrefix}/payment/failed?ref=${encodeURIComponent(order.ref)}`,
    metadata: {
      orderRef: order.ref,
      orderId: order.id,
      customerEmail: order.customer_email,
      source: 'plainview-college-shop',
    },
    lineItems: JSON.parse(order.items_json).map(it => ({
      displayName: it.name + (it.size ? ` (Size ${it.size})` : ''),
      quantity: it.qty,
      pricingDetails: { price: it.priceCents },
    })),
  };

  const res = await fetch(`${YOCO_API_BASE}/checkouts`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${YOCO_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || `Yoco error ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data; // expects { redirectUrl, id, ... }
}

function verifyYocoWebhook(req) {
  // Yoco uses Svix-style webhook signatures: webhook-id, webhook-timestamp, webhook-signature
  // secret is in format whsec_...
  const secret = process.env.YOCO_WEBHOOK_SECRET || '';
  if (!secret) return { ok: false, reason: 'no-secret' };

  const id = req.headers['webhook-id'];
  const timestamp = req.headers['webhook-timestamp'];
  const signatureHeader = req.headers['webhook-signature'];
  if (!id || !timestamp || !signatureHeader) return { ok: false, reason: 'missing-headers' };

  // timestamp tolerance: 5 minutes
  const now = Math.floor(Date.now() / 1000);
  const ts = parseInt(timestamp, 10);
  if (Number.isNaN(ts) || Math.abs(now - ts) > 300) return { ok: false, reason: 'timestamp-skew' };

  const signedContent = `${id}.${timestamp}.${req.rawBody}`;
  // secret may be whsec_<base64>
  let secretBytes;
  if (secret.startsWith('whsec_')) {
    secretBytes = Buffer.from(secret.slice(6), 'base64');
  } else {
    secretBytes = Buffer.from(secret, 'utf8');
  }
  const expected = crypto.createHmac('sha256', secretBytes).update(signedContent).digest('base64');

  const signatures = String(signatureHeader).split(' ').map(s => s.split(',')[1]).filter(Boolean);
  const match = signatures.some(sig => {
    try {
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    } catch { return false; }
  });
  return { ok: match, reason: match ? 'ok' : 'mismatch' };
}

// ---------- app ----------
const app = express();
const allowedOrigins = new Set((process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean));
app.use('/api', (req, res, next) => {
  const origin = req.get('Origin');
  if (origin && allowedOrigins.has(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.vary('Origin');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(origin && allowedOrigins.has(origin) ? 204 : 403);
  next();
});

app.use(express.json({
  limit: '1mb',
  verify: (req, _res, buf) => { req.rawBody = buf.toString('utf8'); },
}));

// Simple request log for API
app.use('/api', (req, _res, next) => {
  console.log(`[api] ${req.method} ${req.path}`);
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'plainview-college', time: new Date().toISOString() });
});

app.get('/api/config', (req, res) => {
  res.json({
    yocoEnabled: Boolean(YOCO_SECRET_KEY),
    yocoPublicKey: process.env.YOCO_PUBLIC_KEY || '',
    currency: 'ZAR',
    supportEmail: 'mthatha@plainviewcollege.co.za',
    supportPhone: '047 065 0109',
    whatsapp: '27797048825',
  });
});

// ---------- catalogue ----------
app.get('/api/categories', (req, res) => {
  const { school, branch } = req.query;
  let list = [...products];
  if (school && school !== 'all') {
    list = list.filter(p => p.school === school || p.school === 'all' || !p.school);
  }
  if (branch) {
    list = list.filter(p => !p.branches || p.branches.includes(branch));
  }
  const enriched = categories.map(cat => {
    const count = list.filter(p => p.category === cat.slug).length;
    return { ...cat, count };
  }).filter(cat => cat.count > 0);
  res.json({ categories: enriched });
});

app.get('/api/products', (req, res) => {
  let list = [...products];
  const { category, subcategory, q, sort, tag, featured, school, branch } = req.query;
  if (category) list = list.filter(p => p.category === category);
  if (subcategory) list = list.filter(p => p.subcategory === subcategory);
  if (tag) list = list.filter(p => (p.tags || []).includes(tag));
  if (featured === 'true') list = list.filter(p => p.featured);
  if (school && school !== 'all') {
    list = list.filter(p => p.school === school || p.school === 'all' || !p.school);
  }
  if (branch) {
    list = list.filter(p => !p.branches || p.branches.includes(branch));
  }
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(needle) ||
      p.description.toLowerCase().includes(needle) ||
      (p.tags || []).some(t => t.toLowerCase().includes(needle))
    );
  }
  switch (sort) {
    case 'price-asc': list.sort((a, b) => a.priceCents - b.priceCents); break;
    case 'price-desc': list.sort((a, b) => b.priceCents - a.priceCents); break;
    case 'name': list.sort((a, b) => a.name.localeCompare(b.name)); break;
    case 'newest': list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    default: list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.name.localeCompare(b.name));
  }
  res.json({ products: list, total: list.length });
});

app.get('/api/products/:slug', (req, res) => {
  const product = products.find(p => p.slug === req.params.slug || p.id === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const { school, branch } = req.query;
  let relatedPool = products.filter(p => p.category === product.category && p.id !== product.id);
  if (school && school !== 'all') {
    relatedPool = relatedPool.filter(p => p.school === school || p.school === 'all' || !p.school);
  }
  if (branch) {
    relatedPool = relatedPool.filter(p => !p.branches || p.branches.includes(branch));
  }
  const related = relatedPool.slice(0, 4);
  res.json({ product, related });
});

// ---------- orders ----------
app.post('/api/orders', (req, res) => {
  try {
    const { customer, delivery, items, paymentMethod, notes } = req.body || {};
    if (!customer || !customer.name || !customer.email || !customer.phone) {
      return res.status(400).json({ error: 'Please fill in your name, email and phone number.' });
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email);
    if (!emailOk) return res.status(400).json({ error: 'Please enter a valid email address.' });
    const phoneClean = String(customer.phone).replace(/[\s()-]/g, '');
    if (phoneClean.length < 7) return res.status(400).json({ error: 'Please enter a valid phone number.' });

    const method = delivery?.method === 'collection' ? 'collection' : 'delivery';
    if (method === 'delivery') {
      const addr = delivery?.address || {};
      if (!addr.street || !addr.city || !addr.province || !addr.postalCode) {
        return res.status(400).json({ error: 'Please complete your delivery address.' });
      }
    }

    // Collection date: required for collection, must be at least 3 business days from today (Mon-Fri)
    let collectionDate = null;
    if (method === 'collection') {
      const rawDate = String(delivery?.collectionDate || '').trim();
      const minDate = new Date();
      minDate.setHours(0,0,0,0);
      let added = 0;
      while (added < 3) {
        minDate.setDate(minDate.getDate() + 1);
        const day = minDate.getDay();
        if (day !== 0 && day !== 6) added++;
      }
      const minIso = minDate.toISOString().slice(0,10);
      if (!rawDate || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        return res.status(400).json({ error: 'Please select a collection date.' });
      }
      const picked = new Date(rawDate + 'T00:00:00');
      const pickedDay = picked.getDay();
      if (pickedDay === 0 || pickedDay === 6) {
        return res.status(400).json({ error: 'Please select a weekday (Monday to Friday). Saturday and Sunday are not available for collection.' });
      }
      if (rawDate < minIso) {
        return res.status(400).json({ error: `Collection date must be on or after ${minIso} (3 business days from today).` });
      }
      collectionDate = rawDate;
    }

    const payMethod = ['yoco', 'cod', 'pay_at_school'].includes(paymentMethod) ? paymentMethod : 'cod';
    const { items: cleanItems, subtotalCents } = sanitiseItems(items);
    const shippingCents = computeShipping(method, subtotalCents);
    const totalCents = subtotalCents + shippingCents;

    const ref = makeRef();
    const now = new Date().toISOString();
    const order = {
      id: nanoid(12),
      ref,
      created_at: now,
      status: (payMethod === 'cod' || payMethod === 'pay_at_school') ? 'awaiting-payment' : 'pending-payment',
      payment_method: payMethod,
      payment_status: 'unpaid',
      customer_name: String(customer.name).trim().slice(0, 120),
      customer_email: String(customer.email).trim().toLowerCase().slice(0, 160),
      customer_phone: String(customer.phone).trim().slice(0, 40),
      delivery_method: method,
      delivery_address: method === 'delivery' ? JSON.stringify({
        street: String(delivery.address.street).trim().slice(0, 200),
        suburb: String(delivery.address.suburb || '').trim().slice(0, 120),
        city: String(delivery.address.city).trim().slice(0, 120),
        province: String(delivery.address.province).trim().slice(0, 120),
        postalCode: String(delivery.address.postalCode).trim().slice(0, 20),
      }) : JSON.stringify({ collectionDate }),
      delivery_notes: String(notes || delivery?.notes || '').trim().slice(0, 500),
      items_json: JSON.stringify(cleanItems),
      subtotal_cents: subtotalCents,
      shipping_cents: shippingCents,
      total_cents: totalCents,
      yoco_checkout_id: null,
      yoco_redirect_url: null,
      paid_at: null,
    };

    insertOrder.run(order);
    console.log(`[order] created ${ref} ${payMethod} ${money(totalCents)}`);

    res.status(201).json({
      ok: true,
      order: normaliseOrder(order),
    });
  } catch (err) {
    console.error('[order] error', err);
    res.status(400).json({ error: err.message || 'Could not create order.' });
  }
});

app.get('/api/orders/:ref', (req, res) => {
  const row = getOrderByRef.get(req.params.ref);
  if (!row) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order: normaliseOrder(row) });
});

// ---------- payments: Yoco ----------
app.post('/api/payments/yoco/create', async (req, res) => {
  try {
    const { ref } = req.body || {};
    if (!ref) return res.status(400).json({ error: 'Order reference is required.' });
    const row = getOrderByRef.get(ref);
    if (!row) return res.status(404).json({ error: 'Order not found.' });
    if (row.payment_status === 'paid') {
      return res.json({ ok: true, alreadyPaid: true, order: normaliseOrder(row) });
    }
    if (row.payment_method !== 'yoco') {
      return res.status(400).json({ error: 'This order is not set up for Yoco payment.' });
    }

    const origin = getOrigin(req);
    if (IS_PROD && (!process.env.FRONTEND_URL || !process.env.YOCO_WEBHOOK_SECRET)) return res.status(503).json({ error: 'Online payment is not configured.' });

    // Demo mode when no key configured: return a local simulated checkout URL
    if (!YOCO_SECRET_KEY) {
      if (IS_PROD) return res.status(503).json({ error: 'Online payment is not configured.' });
      const demoUrl = `${origin}/payment/demo?ref=${encodeURIComponent(row.ref)}`;
      updateOrderPayment.run({
        payment_status: 'pending',
        status: 'pending-payment',
        paid_at: null,
        yoco_checkout_id: `demo_${row.ref}`,
        yoco_redirect_url: demoUrl,
        ref: row.ref,
      });
      const updated = getOrderByRef.get(row.ref);
      return res.json({
        ok: true,
        mode: 'demo',
        redirectUrl: demoUrl,
        order: normaliseOrder(updated),
        message: 'Yoco demo mode: no YOCO_SECRET_KEY configured. Set YOCO_SECRET_KEY to process real payments.',
      });
    }

    // Real Yoco checkout
    try {
      const checkout = await createYocoCheckout(row, origin);
      const redirectUrl = checkout.redirectUrl || checkout.redirect_url;
      const checkoutId = checkout.id || checkout.checkoutId || null;
      if (!redirectUrl) {
        return res.status(502).json({ error: 'Yoco did not return a redirect URL.', details: checkout });
      }
      updateOrderPayment.run({
        payment_status: 'pending',
        status: 'pending-payment',
        paid_at: null,
        yoco_checkout_id: checkoutId,
        yoco_redirect_url: redirectUrl,
        ref: row.ref,
      });
      const updated = getOrderByRef.get(row.ref);
      return res.json({ ok: true, mode: 'live', redirectUrl, checkoutId, order: normaliseOrder(updated) });
    } catch (yocoErr) {
      console.error('[yoco:create] yoco API error', yocoErr);
      // If Yoco returned a real API error (auth/validation/etc.), surface it.
      if (yocoErr.status && yocoErr.status >= 400 && yocoErr.status < 600 && yocoErr.payload) {
        return res.status(502).json({
          error: `Yoco checkout could not be created: ${yocoErr.message}`,
          detail: yocoErr.payload,
        });
      }
      if (IS_PROD) return res.status(502).json({ error: 'Unable to reach the payment provider. Please try again.' });
      // Network/allowlist failures (common in restricted sandboxes): fall back to demo mode.
      const demoUrl = `${origin}/payment/demo?ref=${encodeURIComponent(row.ref)}`;
      updateOrderPayment.run({
        payment_status: 'pending',
        status: 'pending-payment',
        paid_at: null,
        yoco_checkout_id: `demo_fallback_${row.ref}`,
        yoco_redirect_url: demoUrl,
        ref: row.ref,
      });
      const updated = getOrderByRef.get(row.ref);
      return res.json({
        ok: true,
        mode: 'demo-fallback',
        redirectUrl: demoUrl,
        order: normaliseOrder(updated),
        message: 'Live Yoco call could not be completed from this environment. Using demo checkout so you can test the full flow. On a deployed server with outbound access to payments.yoco.com and a valid YOCO_SECRET_KEY, the real Yoco checkout will be used.',
        detail: yocoErr.message,
      });
    }
  } catch (err) {
    console.error('[yoco:create] error', err);
    res.status(500).json({ error: 'Could not create Yoco checkout.', detail: err.message });
  }
});

// ---------- payments: Yoco webhook ----------
app.post('/api/payments/yoco/webhook', (req, res) => {
  try {
    // Never accept unsigned webhook events in production.
    if (IS_PROD && !process.env.YOCO_WEBHOOK_SECRET) return res.status(503).json({ error: 'Payment webhook is not configured.' });
    if (process.env.YOCO_WEBHOOK_SECRET) {
      const v = verifyYocoWebhook(req);
      if (!v.ok) {
        console.warn('[yoco:webhook] signature rejected', v.reason);
        return res.status(401).json({ error: 'Invalid signature', reason: v.reason });
      }
    } else {
      console.warn('[yoco:webhook] YOCO_WEBHOOK_SECRET not set; accepting without signature verification (set it in production).');
    }

    const event = req.body || {};
    const type = event.type || event.eventType || '';
    const payload = event.payload || event.data || event;

    // Extract order reference from metadata
    const meta = payload?.metadata || payload?.checkout?.metadata || {};
    let ref = meta.orderRef || meta.order_ref;

    // Fallback: look up by checkout id
    if (!ref && (payload?.id || payload?.checkoutId)) {
      const checkoutId = payload.id || payload.checkoutId;
      const row = db.prepare(`SELECT ref FROM orders WHERE yoco_checkout_id = ?`).get(checkoutId);
      if (row) ref = row.ref;
    }

    if (!ref) {
      console.warn('[yoco:webhook] no order ref found', type);
      return res.status(200).json({ ok: true, ignored: true });
    }

    const row = getOrderByRef.get(ref);
    if (!row) {
      console.warn('[yoco:webhook] order not found', ref);
      return res.status(200).json({ ok: true, ignored: true });
    }

    if (type === 'payment.succeeded' || type === 'checkout.succeeded' || payload?.status === 'successful' || payload?.status === 'succeeded') {
      // Amount safety check
      const amount = payload?.amount || payload?.totalAmount;
      if (typeof amount === 'number' && amount !== row.total_cents) {
        console.error('[yoco:webhook] amount mismatch', { expected: row.total_cents, got: amount, ref });
        return res.status(400).json({ error: 'Amount mismatch' });
      }
      updateOrderPayment.run({
        payment_status: 'paid',
        status: 'paid',
        paid_at: new Date().toISOString(),
        yoco_checkout_id: payload?.id || row.yoco_checkout_id,
        yoco_redirect_url: row.yoco_redirect_url,
        ref,
      });
      console.log(`[yoco:webhook] order ${ref} marked paid`);
    } else if (type === 'payment.failed' || payload?.status === 'failed') {
      updateOrderPayment.run({
        payment_status: 'failed',
        status: 'payment-failed',
        paid_at: null,
        yoco_checkout_id: payload?.id || row.yoco_checkout_id,
        yoco_redirect_url: row.yoco_redirect_url,
        ref,
      });
      console.log(`[yoco:webhook] order ${ref} marked failed`);
    } else {
      console.log('[yoco:webhook] unhandled event type', type);
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('[yoco:webhook] error', err);
    res.status(500).json({ error: 'Webhook handling error' });
  }
});

// ---------- payments: demo confirm (sandbox-safe) ----------
app.post('/api/payments/demo/complete', (req, res) => {
  if (IS_PROD) return res.status(404).json({ error: 'Not found.' });
  const { ref, outcome } = req.body || {};
  const row = ref ? getOrderByRef.get(ref) : null;
  if (!row) return res.status(404).json({ error: 'Order not found.' });

  if (outcome === 'success') {
    updateOrderPayment.run({
      payment_status: 'paid',
      status: 'paid',
      paid_at: new Date().toISOString(),
      yoco_checkout_id: row.yoco_checkout_id,
      yoco_redirect_url: row.yoco_redirect_url,
      ref: row.ref,
    });
  } else if (outcome === 'failed') {
    updateOrderPayment.run({
      payment_status: 'failed',
      status: 'payment-failed',
      paid_at: null,
      yoco_checkout_id: row.yoco_checkout_id,
      yoco_redirect_url: row.yoco_redirect_url,
      ref: row.ref,
    });
  } else {
    updateOrderPayment.run({
      payment_status: 'cancelled',
      status: 'cancelled',
      paid_at: null,
      yoco_checkout_id: row.yoco_checkout_id,
      yoco_redirect_url: row.yoco_redirect_url,
      ref: row.ref,
    });
  }
  const updated = getOrderByRef.get(row.ref);
  res.json({ ok: true, order: normaliseOrder(updated) });
});

// ---------- payments: COD / pay at school ----------
app.post('/api/payments/cod/confirm', (req, res) => {
  const { ref } = req.body || {};
  const row = ref ? getOrderByRef.get(ref) : null;
  if (!row) return res.status(404).json({ error: 'Order not found.' });
  if (row.payment_method !== 'cod' && row.payment_method !== 'pay_at_school') {
    return res.status(400).json({ error: 'This order is not a pay-on-collection/delivery order.' });
  }
  // Confirmed: payment collected on delivery/collection (cash or card at school)
  updateOrderPayment.run({
    payment_status: 'pay-on-delivery',
    status: 'confirmed',
    paid_at: null,
    yoco_checkout_id: row.yoco_checkout_id,
    yoco_redirect_url: row.yoco_redirect_url,
    ref: row.ref,
  });
  const updated = getOrderByRef.get(row.ref);
  console.log(`[${row.payment_method}] order ${ref} confirmed (pay on collection/delivery)`);
  res.json({ ok: true, order: normaliseOrder(updated) });
});

// ---------- document verification (OCR / checks) ----------
const upload = multer({
  dest: path.join(os.tmpdir(), 'pvc-uploads'),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

app.post('/api/verify-document', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ ok: false, error: 'Please upload a document file.' });
  try {
    const docType = String(req.body.docType || 'other').trim().toLowerCase();
    const fields = {
      fullName: req.body.fullName || req.body.name || '',
      idNumber: req.body.idNumber || '',
      reference: req.body.reference || '',
      amount: req.body.amount || '',
      email: req.body.email || '',
    };
    const result = await verifyDocument({
      filePath: file.path,
      originalName: file.originalname,
      mimeType: file.mimetype,
      docType,
      fields,
    });
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error('[verify-document] error', err);
    res.status(500).json({ ok: false, error: 'Could not verify the document. Please try a clearer file.' });
  } finally {
    try { fs.unlinkSync(file.path); } catch { /* ignore */ }
  }
});

// ---------- contact / applications ----------
app.post('/api/contact', (req, res) => {
  const { name, email, phone, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Please fill in your name, email and message.' });
  }
  if (!isValidPersonName(name)) {
    return res.status(400).json({ error: 'Please enter your full name (letters only).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address (e.g. name@example.com).' });
  }
  if ((subject === 'Request a callback' && !phone) || (phone && !isValidPhone(phone))) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  const msg = cleanStr(message, 4000);
  if (msg.length < 10) {
    return res.status(400).json({ error: 'Please enter a bit more detail in your message (at least 10 characters).' });
  }
  const id = nanoid(10);
  insertSubmission.run(id, 'contact', new Date().toISOString(), JSON.stringify({
    name: cleanStr(name, 120),
    email: cleanStr(email, 160).toLowerCase(),
    phone: cleanStr(phone || '', 40),
    subject: cleanStr(subject || 'General enquiry', 160),
    campus: cleanStr(req.body.campus || '', 80),
    division: cleanStr(req.body.division || '', 80),
    message: msg,
  }));
  console.log(`[contact] ${id} from ${email}`);
  res.json({ ok: true, id, message: 'Your message was saved in this preview, but it has not been delivered to admissions. Please use the contact details provided.' });
});

app.post('/api/applications', (req, res) => {
  const payload = req.body || {};
  const { applicationType, email, phone } = payload;
  const firstName = applicationType === 'highschool' ? payload.guardianFirstName : payload.firstName;
  const surname = applicationType === 'highschool' ? payload.guardianSurname : payload.surname;
  if (!applicationType || !firstName || !surname || !email || !phone) {
    return res.status(400).json({ error: 'Please complete the required fields (name, surname, email, phone).' });
  }
  if (!isValidPersonName(firstName)) {
    return res.status(400).json({ error: 'Please enter a valid first name (letters only).' });
  }
  if (!isValidPersonName(surname)) {
    return res.status(400).json({ error: 'Please enter a valid surname (letters only).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address (e.g. name@example.com).' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  if (applicationType !== 'college' && applicationType !== 'highschool') {
    return res.status(400).json({ error: 'Please select a valid application type.' });
  }
  if (applicationType === 'highschool' && !schoolGrades.includes(payload.gradeApplyingFor)) {
    return res.status(400).json({ error: 'Please select a grade from Grade 8 to Grade 12.' });
  }
  if (applicationType === 'college') {
    const courses = Object.hasOwn(programmeCourses, payload.programmeCategory) ? programmeCourses[payload.programmeCategory] : [];
    if (!courses.includes(payload.course)) return res.status(400).json({ error: 'Please select a valid programme and course.' });
  }
  const applicantId = applicationType === 'highschool' ? payload.learnerIdNumber : payload.idNumber;
  const applicantDob = applicationType === 'highschool' ? payload.learnerDob : payload.dateOfBirth;
  if (!saIdDobMatches(applicantId, applicantDob)) {
    return res.status(400).json({ error: 'The date of birth does not match the SA ID number. Please check both.' });
  }
  const id = nanoid(10);
  const ref = `APP-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${nanoid(5).toUpperCase()}`;
  // Sanitise payload strings
  const safe = {};
  for (const [k, v] of Object.entries(payload)) {
    if (typeof v === 'string') safe[k] = cleanStr(v, 500);
    else if (typeof v === 'number' || typeof v === 'boolean' || v === null) safe[k] = v;
    else if (Array.isArray(v)) safe[k] = v.slice(0, 50).map(x => typeof x === 'string' ? cleanStr(x, 200) : x);
    else if (typeof v === 'object' && v !== null) {
      safe[k] = Object.fromEntries(Object.entries(v).slice(0, 50).map(([kk,vv]) => [cleanStr(kk,60), typeof vv === 'string' ? cleanStr(vv, 500) : vv]));
    }
  }
  insertSubmission.run(id, 'application', new Date().toISOString(), JSON.stringify({
    ref,
    ...safe,
    submittedAt: new Date().toISOString(),
  }));
  console.log(`[application] ${ref} (${applicationType}) from ${cleanStr(email,160)}`);
  res.json({
    ok: true,
    ref,
    message: 'Your application details were saved. Contact admissions with your reference to confirm receipt and arrange secure document submission.',
  });
});

// ---------- static / SPA ----------
async function start() {
  if (IS_PROD) {
    app.use(express.static(DIST, { index: false, maxAge: '1h' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(DIST, 'index.html'));
    });
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Plainview College site running on http://0.0.0.0:${PORT} (production)`);
    });
  } else {
    // Dev: use Vite middleware for HMR (attached to same HTTP server so no extra port)
    const httpServer = http.createServer(app);
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true, hmr: { server: httpServer } },
      appType: 'spa',
      root: ROOT,
    });
    app.use(vite.middlewares);
    // SPA fallback (non-API) — let Vite handle index.html transform
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      try {
        const url = req.originalUrl;
        let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
        html = await vite.transformIndexHtml(url, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Plainview College site running on http://0.0.0.0:${PORT} (dev)`);
    });
  }
}

start().catch(err => {
  console.error('Failed to start server', err);
  process.exit(1);
});
