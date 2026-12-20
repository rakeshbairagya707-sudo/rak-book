'use strict';
/* =====================================================================
   NAMITA STORE & LADIES TAILOR — Razorpay backend (Firebase Functions v2, Node 20)

   Functions:
     createOrder       POST  → Razorpay Order তৈরি (amount সার্ভারে paise-এ)
     verifyPayment     POST  → razorpay_signature যাচাই + Razorpay API দিয়ে payment মিলিয়ে দেখা
     razorpayWebhook   POST  → Razorpay → আপনার সার্ভার (X-Razorpay-Signature যাচাই, idempotent)
     submitUtr         POST  → QR + UTR ফলব্যাক জমা (ডুপ্লিকেট UTR বন্ধ)

   Secrets (কখনো কোডে/গিটে নয়):
     firebase functions:secrets:set RAZORPAY_KEY_ID
     firebase functions:secrets:set RAZORPAY_KEY_SECRET
     firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
   ===================================================================== */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();
const FV = admin.firestore.FieldValue;

const KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');
const WEBHOOK_SECRET = defineSecret('RAZORPAY_WEBHOOK_SECRET');

/* যে সাইট থেকে ফ্রন্টএন্ড চলবে শুধু সেগুলো (নিজের ডোমেইন বসান) */
const ALLOWED_ORIGINS = [
  'https://YOUR-PROJECT.web.app',
  'https://YOUR-PROJECT.firebaseapp.com',
  'https://your-domain.com',
  'http://localhost:5000',
  'http://localhost:5173'
];
const REGION = 'asia-south1';
const MAX_AMOUNT = 500000;                       // ₹ — ফ্রন্টএন্ডের সাথে এক রাখুন
const BASE = { region: REGION, maxInstances: 10, timeoutSeconds: 30, memory: '256MiB' };

/* ---------------------------------------------------------------- helpers */
const hmacHex = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a || ''), 'utf8'), y = Buffer.from(String(b || ''), 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);          // timing-attack নিরাপদ তুলনা
};
const readJson = req => { try { return JSON.parse(req.rawBody.toString('utf8')); } catch (e) { return null; } };
const fail = (res, code, error) => res.status(code).json({ ok: false, error });

/* CORS + method guard. true ফিরলে রেসপন্স শেষ — আর এগোবেন না */
function guard(req, res) {
  const o = req.get('origin');
  if (o && ALLOWED_ORIGINS.includes(o)) { res.set('Access-Control-Allow-Origin', o); res.set('Vary', 'Origin'); }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).send(''); return true; }
  if (req.method !== 'POST') { fail(res, 405, 'POST only'); return true; }
  if (o && !ALLOWED_ORIGINS.includes(o)) { fail(res, 403, 'Origin not allowed'); return true; }
  return false;
}

async function rzp(method, path, payload) {
  const auth = Buffer.from(KEY_ID.value() + ':' + KEY_SECRET.value()).toString('base64');
  const r = await fetch('https://api.razorpay.com/v1' + path, {
    method,
    headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.description) || ('Razorpay error ' + r.status)); e.status = r.status; throw e; }
  return j;
}

/* paid হিসেবে চিহ্নিত — একাধিকবার (verify + webhook) চালালেও একবারই লেখা হয় */
async function markPaid(orderId, payment, via) {
  const ref = db.collection('pg_orders').doc(orderId);
  await db.runTransaction(async t => {
    const s = await t.get(ref);
    if (!s.exists) return;
    if (s.data().status === 'paid') return;
    t.update(ref, { status: 'paid', paymentId: payment.id, method: payment.method || '', paidVia: via, paidAt: FV.serverTimestamp() });
  });
}

function validOrderInput(b) {
  const amount = Math.round(Number(b.amount) * 100) / 100;
  if (!/^[A-Za-z0-9_\-\/.]{3,40}$/.test(String(b.orderId || ''))) return 'Invalid orderId';
  if (!(amount >= 1 && amount <= MAX_AMOUNT)) return 'Invalid amount';
  if (String(b.name || '').trim().length < 2 || String(b.name).length > 60) return 'Invalid name';
  if (!/^[6-9]\d{9}$/.test(String(b.mobile || ''))) return 'Invalid mobile';
  return null;
}

/* ------------------------------------------------------------ createOrder */
exports.createOrder = onRequest({ ...BASE, secrets: [KEY_ID, KEY_SECRET] }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const bad = validOrderInput(b); if (bad) return fail(res, 400, bad);
  try {
    const amountPaise = Math.round(Number(b.amount) * 100);              // সবসময় সার্ভারে হিসাব; ক্লায়েন্টের paise বিশ্বাস নয়
    const paid = await db.collection('pg_orders').where('receipt', '==', b.orderId).where('status', '==', 'paid').limit(1).get();
    if (!paid.empty) return fail(res, 409, 'এই Order ID-র পেমেন্ট আগেই সম্পন্ন হয়েছে');
    const o = await rzp('POST', '/orders', {
      amount: amountPaise, currency: 'INR', receipt: String(b.orderId).slice(0, 40),
      notes: { orderId: b.orderId, customer: String(b.name).slice(0, 60), mobile: b.mobile }
    });
    await db.collection('pg_orders').doc(o.id).set({
      receipt: b.orderId, amountPaise, currency: 'INR', customer: String(b.name).trim(), mobile: b.mobile,
      status: 'created', createdAt: FV.serverTimestamp()
    });
    res.json({ ok: true, key_id: KEY_ID.value(), razorpay_order_id: o.id, amount: amountPaise, currency: 'INR' });
  } catch (e) {
    console.error('createOrder', e.message);
    fail(res, 502, 'অর্ডার তৈরি করা যায়নি, কিছুক্ষণ পরে আবার চেষ্টা করুন');
  }
});

/* ---------------------------------------------------------- verifyPayment */
exports.verifyPayment = onRequest({ ...BASE, secrets: [KEY_ID, KEY_SECRET] }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const pid = String(b.razorpay_payment_id || ''), oid = String(b.razorpay_order_id || ''), sig = String(b.razorpay_signature || '');
  if (!/^pay_[A-Za-z0-9]+$/.test(pid) || !/^order_[A-Za-z0-9]+$/.test(oid) || !/^[0-9a-f]{64}$/.test(sig)) return fail(res, 400, 'Invalid fields');
  try {
    /* ১) সিগনেচার: HMAC_SHA256(order_id + "|" + payment_id, key_secret) */
    if (!safeEq(hmacHex(KEY_SECRET.value(), oid + '|' + pid), sig)) return fail(res, 400, 'Signature mismatch');
    /* ২) আমাদের তৈরি অর্ডার কি না */
    const snap = await db.collection('pg_orders').doc(oid).get();
    if (!snap.exists) return fail(res, 404, 'Unknown order');
    /* ৩) Razorpay থেকে সরাসরি payment দেখে amount/order মিলানো (সিগনেচারের উপরে বাড়তি নিরাপত্তা) */
    let pay = await rzp('GET', '/payments/' + pid);
    if (pay.order_id !== oid || pay.amount !== snap.data().amountPaise || pay.currency !== 'INR') return fail(res, 400, 'Payment details mismatch');
    if (pay.status === 'authorized') pay = await rzp('POST', '/payments/' + pid + '/capture', { amount: pay.amount, currency: 'INR' });   // auto-capture বন্ধ থাকলে
    if (pay.status !== 'captured') return fail(res, 409, 'Payment status: ' + pay.status);
    await markPaid(oid, pay, 'verify');
    res.json({ ok: true, status: 'paid', orderId: snap.data().receipt });
  } catch (e) {
    console.error('verifyPayment', e.message);
    fail(res, 502, 'যাচাই করা যায়নি, আবার চেষ্টা করুন');
  }
});

/* ------------------------------------------------------- razorpayWebhook
   Razorpay Dashboard → Settings → Webhooks → URL: এই ফাংশনের URL
   Active events: payment.captured, payment.failed, order.paid
   Secret: RAZORPAY_WEBHOOK_SECRET-এর সমান মান (এটা API key secret থেকে আলাদা)           */
exports.razorpayWebhook = onRequest({ ...BASE, secrets: [WEBHOOK_SECRET] }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('POST only');
  const sig = req.get('x-razorpay-signature');
  if (!sig || !req.rawBody || !safeEq(hmacHex(WEBHOOK_SECRET.value(), req.rawBody), sig)) return res.status(400).send('bad signature');   // কাঁচা (raw) body-তেই HMAC
  const ev = readJson(req); if (!ev) return res.status(400).send('bad json');
  const eventId = req.get('x-razorpay-event-id') || '';
  try {
    const pay = ev.payload && ev.payload.payment && ev.payload.payment.entity;
    if (pay && pay.order_id) {
      const ref = db.collection('pg_orders').doc(pay.order_id), s = await ref.get();
      if (s.exists && pay.amount === s.data().amountPaise) {
        if (ev.event === 'payment.captured' || ev.event === 'order.paid') await markPaid(pay.order_id, pay, 'webhook');
        else if (ev.event === 'payment.failed' && s.data().status !== 'paid')
          await ref.update({ status: 'failed', lastError: String((pay.error_description || '')).slice(0, 200), failedAt: FV.serverTimestamp() });
      }
    }
    if (eventId) await db.collection('pg_events').doc(eventId).set({ event: ev.event, at: FV.serverTimestamp() });   // লগ (হ্যান্ডলার নিজেই idempotent)
    res.status(200).send('ok');
  } catch (e) {
    console.error('webhook', e.message);
    res.status(500).send('retry');                                        // non-2xx → Razorpay আবার পাঠাবে
  }
});

/* -------------------------------------------------------------- submitUtr */
exports.submitUtr = onRequest({ ...BASE }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const bad = validOrderInput(b); if (bad) return fail(res, 400, bad);
  const utr = String(b.utr || '').replace(/\s/g, '');
  if (!/^\d{12}$/.test(utr)) return fail(res, 400, 'UTR অবশ্যই ১২ সংখ্যার');
  try {
    await db.collection('pg_utr').doc(utr).create({                       // একই UTR দুইবার জমা হবে না
      utr, orderId: b.orderId, amount: Math.round(Number(b.amount) * 100) / 100, customer: String(b.name).trim(), mobile: b.mobile,
      method: 'QR_UTR', status: 'pending_review', createdAt: FV.serverTimestamp(), ip: req.get('x-forwarded-for') || ''
    });
    res.json({ ok: true, status: 'pending_review' });
  } catch (e) {
    if (e.code === 6 || /already exists/i.test(e.message)) return fail(res, 409, 'এই UTR আগে জমা হয়েছে');
    console.error('submitUtr', e.message);
    fail(res, 500, 'জমা করা যায়নি, আবার চেষ্টা করুন');
  }
});
