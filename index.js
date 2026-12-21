'use strict';
/* =====================================================================
   RAK-Book — Payment backend (Firebase Functions v2, Node 20)
   Gateway: Razorpay অথবা Cashfree — ERP-র Store Settings → Payment Gateway থেকে যেটা বেছে নেবেন সেটাই চলবে
   (দুটোর কোডই এখানে আছে; ফ্রন্টএন্ড প্রতি অনুরোধে "provider" পাঠায়)।

   Functions:
     createOrder       POST → অর্ডার তৈরি (Razorpay Order / Cashfree Order + payment_session_id); action "ping" = সংযোগ পরীক্ষা
     verifyPayment     POST → Razorpay: সিগনেচার + API মিলান | Cashfree: Order status PAID + amount মিলান
     razorpayWebhook   POST → Razorpay webhook (X-Razorpay-Signature যাচাই)
     cashfreeWebhook   POST → Cashfree webhook (x-webhook-signature যাচাই)
     submitUtr         POST → QR + UTR ফলব্যাক জমা

   Secrets (কখনো কোডে/গিটে নয়) — ৫টিই সেট করতে হবে; যে গেটওয়ে ব্যবহার করবেন না তার জন্য "unused" লিখে দিন:
     firebase functions:secrets:set RAZORPAY_KEY_ID
     firebase functions:secrets:set RAZORPAY_KEY_SECRET
     firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
     firebase functions:secrets:set CASHFREE_APP_ID
     firebase functions:secrets:set CASHFREE_SECRET
   Cashfree পরিবেশ: functions/.env ফাইলে  CASHFREE_ENV=sandbox  (লাইভে production)
   ===================================================================== */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();
const FV = admin.firestore.FieldValue;

const KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');
const WEBHOOK_SECRET = defineSecret('RAZORPAY_WEBHOOK_SECRET');
const CF_ID = defineSecret('CASHFREE_APP_ID');
const CF_SECRET = defineSecret('CASHFREE_SECRET');
const CF_ENV = defineString('CASHFREE_ENV', { default: 'sandbox' });          // sandbox | production
const ALL_SECRETS = [KEY_ID, KEY_SECRET, WEBHOOK_SECRET, CF_ID, CF_SECRET];

/* যে সাইট থেকে ERP চলে শুধু সেগুলো (নিজের ডোমেইন বসান) */
const ALLOWED_ORIGINS = [
  'https://YOUR-PROJECT.web.app',
  'https://YOUR-PROJECT.firebaseapp.com',
  'https://your-domain.com',
  'http://localhost:5000',
  'http://localhost:5173'
];
const REGION = 'asia-south1';
const MAX_AMOUNT = 500000;                                  // ₹ — ফ্রন্টএন্ডের সাথে এক
const CF_VERSION = '2023-08-01';                            // Cashfree API version (নথি দেখে প্রয়োজনে বদলান)
const BASE = { region: REGION, maxInstances: 10, timeoutSeconds: 30, memory: '256MiB' };

/* ---------------------------------------------------------------- helpers */
const hmac = (secret, data, enc) => crypto.createHmac('sha256', secret).update(data).digest(enc);
const safeEq = (a, b) => {
  const x = Buffer.from(String(a || ''), 'utf8'), y = Buffer.from(String(b || ''), 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const readJson = req => { try { return JSON.parse(req.rawBody.toString('utf8')); } catch (e) { return null; } };
const fail = (res, code, error) => res.status(code).json({ ok: false, error });
const providerOf = b => (b && b.provider === 'cashfree' ? 'cashfree' : 'razorpay');

function guard(req, res) {                                   // CORS + method; true = রেসপন্স শেষ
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
    method, headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' }, body: payload ? JSON.stringify(payload) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.description) || ('Razorpay error ' + r.status)); e.status = r.status; throw e; }
  return j;
}
async function cf(method, path, payload) {
  const base = CF_ENV.value() === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
  const r = await fetch(base + path, {
    method,
    headers: { 'x-client-id': CF_ID.value(), 'x-client-secret': CF_SECRET.value(), 'x-api-version': CF_VERSION, 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || ('Cashfree error ' + r.status)); e.status = r.status; throw e; }
  return j;
}

/* paid চিহ্নিত — verify ও webhook দুটো চললেও একবারই লেখে */
async function markPaid(docId, paymentId, method, via) {
  const ref = db.collection('pg_orders').doc(docId);
  await db.runTransaction(async t => {
    const s = await t.get(ref);
    if (!s.exists || s.data().status === 'paid') return;
    t.update(ref, { status: 'paid', paymentId: paymentId || '', method: method || '', paidVia: via, paidAt: FV.serverTimestamp() });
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
const filled = v => { try { const s = String(v.value() || ''); return !!s && s !== 'unused'; } catch (e) { return false; } };

/* ------------------------------------------------------------ createOrder */
exports.createOrder = onRequest({ ...BASE, secrets: ALL_SECRETS }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const provider = providerOf(b);
  if (b.action === 'ping') {                                                            // সংযোগ পরীক্ষা — কোনো secret ফেরত যায় না
    const configured = provider === 'cashfree' ? filled(CF_ID) && filled(CF_SECRET) : filled(KEY_ID) && filled(KEY_SECRET);
    return res.json({ ok: true, provider, configured, env: provider === 'cashfree' ? CF_ENV.value() : undefined });
  }
  const bad = validOrderInput(b); if (bad) return fail(res, 400, bad);
  try {
    const amount = Math.round(Number(b.amount) * 100) / 100, amountPaise = Math.round(amount * 100);   // amount সবসময় সার্ভারে হিসাব
    const paid = await db.collection('pg_orders').where('receipt', '==', b.orderId).where('status', '==', 'paid').limit(1).get();
    if (!paid.empty) return fail(res, 409, 'এই Order ID-র পেমেন্ট আগেই সম্পন্ন হয়েছে');
    if (provider === 'razorpay') {
      const o = await rzp('POST', '/orders', { amount: amountPaise, currency: 'INR', receipt: String(b.orderId).slice(0, 40), notes: { orderId: b.orderId, customer: String(b.name).slice(0, 60), mobile: b.mobile } });
      await db.collection('pg_orders').doc(o.id).set({ provider, receipt: b.orderId, amountPaise, currency: 'INR', customer: String(b.name).trim(), mobile: b.mobile, status: 'created', createdAt: FV.serverTimestamp() });
      return res.json({ ok: true, provider, key_id: KEY_ID.value(), razorpay_order_id: o.id, amount: amountPaise, currency: 'INR' });
    }
    /* Cashfree: প্রতি চেষ্টায় আলাদা order_id (আমাদের receipt + সময়) */
    const cfOrderId = (String(b.orderId).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 34) + '_' + Date.now().toString(36)).slice(0, 50);
    const o = await cf('POST', '/orders', {
      order_id: cfOrderId, order_amount: amount, order_currency: 'INR', order_note: 'Order ' + b.orderId,
      customer_details: { customer_id: 'c' + b.mobile, customer_phone: b.mobile, customer_name: String(b.name).trim().slice(0, 60) }
    });
    if (!o.payment_session_id) throw new Error('Cashfree did not return payment_session_id');
    await db.collection('pg_orders').doc('cf_' + cfOrderId).set({ provider, cfOrderId, receipt: b.orderId, amountPaise, currency: 'INR', customer: String(b.name).trim(), mobile: b.mobile, status: 'created', createdAt: FV.serverTimestamp() });
    res.json({ ok: true, provider, payment_session_id: o.payment_session_id, order_id: cfOrderId, amount: amountPaise, currency: 'INR' });
  } catch (e) {
    console.error('createOrder', provider, e.message);
    fail(res, 502, 'অর্ডার তৈরি করা যায়নি, কিছুক্ষণ পরে আবার চেষ্টা করুন');
  }
});

/* ---------------------------------------------------------- verifyPayment */
exports.verifyPayment = onRequest({ ...BASE, secrets: ALL_SECRETS }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const provider = providerOf(b);
  try {
    if (provider === 'cashfree') {
      const id = String(b.cf_order_id || '');
      if (!/^[A-Za-z0-9_-]{1,50}$/.test(id)) return fail(res, 400, 'Invalid order id');
      const snap = await db.collection('pg_orders').doc('cf_' + id).get();
      if (!snap.exists) return fail(res, 404, 'Unknown order');
      const o = await cf('GET', '/orders/' + encodeURIComponent(id));                 // ক্লায়েন্টের কথা নয়, Cashfree থেকে সরাসরি অবস্থা
      if (Math.round(Number(o.order_amount) * 100) !== snap.data().amountPaise) return fail(res, 400, 'Amount mismatch');
      if (o.order_status !== 'PAID') return fail(res, 409, 'Order status: ' + o.order_status);
      await markPaid('cf_' + id, id, 'cashfree', 'verify');
      return res.json({ ok: true, status: 'paid', orderId: snap.data().receipt });
    }
    const pid = String(b.razorpay_payment_id || ''), oid = String(b.razorpay_order_id || ''), sig = String(b.razorpay_signature || '');
    if (!/^pay_[A-Za-z0-9]+$/.test(pid) || !/^order_[A-Za-z0-9]+$/.test(oid) || !/^[0-9a-f]{64}$/.test(sig)) return fail(res, 400, 'Invalid fields');
    if (!safeEq(hmac(KEY_SECRET.value(), oid + '|' + pid, 'hex'), sig)) return fail(res, 400, 'Signature mismatch');     // HMAC_SHA256(order_id|payment_id)
    const snap = await db.collection('pg_orders').doc(oid).get();
    if (!snap.exists) return fail(res, 404, 'Unknown order');
    let pay = await rzp('GET', '/payments/' + pid);
    if (pay.order_id !== oid || pay.amount !== snap.data().amountPaise || pay.currency !== 'INR') return fail(res, 400, 'Payment details mismatch');
    if (pay.status === 'authorized') pay = await rzp('POST', '/payments/' + pid + '/capture', { amount: pay.amount, currency: 'INR' });
    if (pay.status !== 'captured') return fail(res, 409, 'Payment status: ' + pay.status);
    await markPaid(oid, pay.id, pay.method, 'verify');
    res.json({ ok: true, status: 'paid', orderId: snap.data().receipt });
  } catch (e) {
    console.error('verifyPayment', provider, e.message);
    fail(res, 502, 'যাচাই করা যায়নি, আবার চেষ্টা করুন');
  }
});

/* ------------------------------------------------------- razorpayWebhook
   Razorpay Dashboard → Settings → Webhooks: URL = এই ফাংশনের URL, Secret = RAZORPAY_WEBHOOK_SECRET
   Events: payment.captured, payment.failed, order.paid                                          */
exports.razorpayWebhook = onRequest({ ...BASE, secrets: [WEBHOOK_SECRET] }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('POST only');
  const sig = req.get('x-razorpay-signature');
  if (!sig || !req.rawBody || !safeEq(hmac(WEBHOOK_SECRET.value(), req.rawBody, 'hex'), sig)) return res.status(400).send('bad signature');   // কাঁচা body-তে HMAC
  const ev = readJson(req); if (!ev) return res.status(400).send('bad json');
  try {
    const pay = ev.payload && ev.payload.payment && ev.payload.payment.entity;
    if (pay && pay.order_id) {
      const ref = db.collection('pg_orders').doc(pay.order_id), s = await ref.get();
      if (s.exists && pay.amount === s.data().amountPaise) {
        if (ev.event === 'payment.captured' || ev.event === 'order.paid') await markPaid(pay.order_id, pay.id, pay.method, 'webhook');
        else if (ev.event === 'payment.failed' && s.data().status !== 'paid') await ref.update({ status: 'failed', lastError: String(pay.error_description || '').slice(0, 200), failedAt: FV.serverTimestamp() });
      }
    }
    const eid = req.get('x-razorpay-event-id'); if (eid) await db.collection('pg_events').doc(eid).set({ provider: 'razorpay', event: ev.event, at: FV.serverTimestamp() });
    res.status(200).send('ok');
  } catch (e) { console.error('razorpayWebhook', e.message); res.status(500).send('retry'); }
});

/* -------------------------------------------------------- cashfreeWebhook
   Cashfree Dashboard → Developers → Webhooks: URL = এই ফাংশনের URL। Signature = base64(HMAC_SHA256(timestamp + rawBody, client secret)).
   (header নাম/গণনা Cashfree-র বর্তমান নথির সাথে মিলিয়ে নিন)                                      */
exports.cashfreeWebhook = onRequest({ ...BASE, secrets: [CF_ID, CF_SECRET] }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('POST only');
  const ts = req.get('x-webhook-timestamp'), sig = req.get('x-webhook-signature');
  if (!ts || !sig || !req.rawBody || !safeEq(hmac(CF_SECRET.value(), ts + req.rawBody.toString('utf8'), 'base64'), sig)) return res.status(400).send('bad signature');
  const ev = readJson(req); if (!ev) return res.status(400).send('bad json');
  try {
    const oid = String((ev.data && ev.data.order && ev.data.order.order_id) || '');
    if (/^[A-Za-z0-9_-]{1,50}$/.test(oid)) {
      const ref = db.collection('pg_orders').doc('cf_' + oid), s = await ref.get();
      if (s.exists) {
        const o = await cf('GET', '/orders/' + encodeURIComponent(oid));                // webhook-এর বিষয়বস্তু নয়, আসল অবস্থা আনি
        if (o.order_status === 'PAID' && Math.round(Number(o.order_amount) * 100) === s.data().amountPaise) await markPaid('cf_' + oid, oid, 'cashfree', 'webhook');
        else if (/FAILED|USER_DROPPED/i.test(String(ev.type || '')) && s.data().status !== 'paid') await ref.update({ status: 'failed', failedAt: FV.serverTimestamp() });
      }
    }
    res.status(200).send('ok');
  } catch (e) { console.error('cashfreeWebhook', e.message); res.status(500).send('retry'); }
});

/* -------------------------------------------------------------- submitUtr */
exports.submitUtr = onRequest({ ...BASE }, async (req, res) => {
  if (guard(req, res)) return;
  const b = readJson(req); if (!b) return fail(res, 400, 'Bad JSON');
  const bad = validOrderInput(b); if (bad) return fail(res, 400, bad);
  const utr = String(b.utr || '').replace(/\s/g, '');
  if (!/^\d{12}$/.test(utr)) return fail(res, 400, 'UTR অবশ্যই ১২ সংখ্যার');
  try {
    await db.collection('pg_utr').doc(utr).create({                                     // একই UTR দুইবার নয়
      utr, orderId: b.orderId, provider: providerOf(b), amount: Math.round(Number(b.amount) * 100) / 100, customer: String(b.name).trim(), mobile: b.mobile,
      method: 'QR_UTR', status: 'pending_review', createdAt: FV.serverTimestamp(), ip: req.get('x-forwarded-for') || ''
    });
    res.json({ ok: true, status: 'pending_review' });
  } catch (e) {
    if (e.code === 6 || /already exists/i.test(e.message)) return fail(res, 409, 'এই UTR আগে জমা হয়েছে');
    console.error('submitUtr', e.message);
    fail(res, 500, 'জমা করা যায়নি, আবার চেষ্টা করুন');
  }
});
