/* =====================================================================
   RAK-Book — Payment backend (Google Apps Script)

   সেটআপ:
   1) Google Sheet বানান → Extensions → Apps Script → এই কোড পেস্ট করুন।
   2) Project Settings → Script properties-এ যোগ করুন (কোডে লিখবেন না):
        SHEET_ID         = (আপনার Google Sheet-এর ID)
      Razorpay ব্যবহার করলে:
        RZP_KEY_ID       = rzp_test_xxxxxxxx
        RZP_KEY_SECRET   = (Razorpay test key secret)
      Cashfree ব্যবহার করলে:
        CF_APP_ID        = (Cashfree App ID)
        CF_SECRET        = (Cashfree Secret Key)
        CF_ENV           = sandbox      (লাইভে: production)
   3) Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → /exec URL কপি করুন।
      ফ্রন্টএন্ডের CREATE_ORDER_ENDPOINT, VERIFY_ENDPOINT, UTR_ENDPOINT — তিনটিতেই এই একই URL দিন।
   4) Razorpay Dashboard → Webhooks → URL = একই /exec URL; events: payment.captured, payment.failed, order.paid

   ⚠ Apps Script-এর সীমাবদ্ধতা: web app-এ HTTP header পড়া যায় না, তাই X-Razorpay-Signature
     header যাচাই সম্ভব নয়। তাই webhook এলে আমরা event-এর উপর ভরসা না করে Razorpay API থেকে
     payment নিজে আবার আনি ও amount/order মেলাই — ভুয়া webhook দিয়ে "paid" করা যায় না।
     হেডার-সিগনেচার সহ webhook চাইলে Firebase Functions সংস্করণ ব্যবহার করুন।
   ===================================================================== */

const MAX_AMOUNT = 500000;

function doPost(e) {
  try {
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    switch (b.action) {
      case 'ping':         return out_(ping_(b));
      case 'create_order': return out_(createOrder_(b));
      case 'verify':       return out_(verify_(b));
      case 'utr':          return out_(utr_(b));
      default:
        if (b.event && b.payload) return out_(webhook_(b));          // Razorpay webhook
        if (b.data && b.data.order) return out_(cfWebhook_(b));       // Cashfree webhook
        return out_({ ok: false, error: 'unknown action' });
    }
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  }
}
function doGet() { return out_({ ok: true, service: 'rakbook-payments' }); }

const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const prop_ = k => { const v = PropertiesService.getScriptProperties().getProperty(k); if (!v) throw new Error('Script property missing: ' + k); return v; };

function rzp_(method, path, payload) {
  const opt = {
    method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(prop_('RZP_KEY_ID') + ':' + prop_('RZP_KEY_SECRET')) }
  };
  if (payload) opt.payload = JSON.stringify(payload);
  const r = UrlFetchApp.fetch('https://api.razorpay.com/v1' + path, opt);
  const j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() >= 300) throw new Error((j.error && j.error.description) || ('Razorpay error ' + r.getResponseCode()));
  return j;
}

function hmacHex_(secret, data) {
  return Utilities.computeHmacSha256Signature(data, secret)
    .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}
function safeEq_(a, b) {                       // সমান-সময়ের তুলনা
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function sheet_(name, header) {
  const ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}
const isCf_ = b => b && b.provider === 'cashfree';
function cf_(method, path, payload) {
  const base = (PropertiesService.getScriptProperties().getProperty('CF_ENV') === 'production') ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
  const opt = { method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { 'x-client-id': prop_('CF_APP_ID'), 'x-client-secret': prop_('CF_SECRET'), 'x-api-version': '2023-08-01' } };
  if (payload) opt.payload = JSON.stringify(payload);
  const r = UrlFetchApp.fetch(base + path, opt), j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() >= 300) throw new Error(j.message || ('Cashfree error ' + r.getResponseCode()));
  return j;
}
function ping_(b) {                            // সংযোগ পরীক্ষা (secret ফেরত যায় না)
  const sp = PropertiesService.getScriptProperties();
  const ok = isCf_(b) ? !!(sp.getProperty('CF_APP_ID') && sp.getProperty('CF_SECRET')) : !!(sp.getProperty('RZP_KEY_ID') && sp.getProperty('RZP_KEY_SECRET'));
  return { ok: true, provider: isCf_(b) ? 'cashfree' : 'razorpay', configured: ok && !!sp.getProperty('SHEET_ID') };
}
const ORDERS_H = ['orderId(receipt)', 'razorpay_order_id', 'amountPaise', 'customer', 'mobile', 'status', 'paymentId', 'updatedAt'];

function checkInput_(b) {
  const amount = Math.round(Number(b.amount) * 100) / 100;
  if (!/^[A-Za-z0-9_\-\/.]{3,40}$/.test(String(b.orderId || ''))) throw new Error('Invalid orderId');
  if (!(amount >= 1 && amount <= MAX_AMOUNT)) throw new Error('Invalid amount');
  if (String(b.name || '').trim().length < 2 || String(b.name).length > 60) throw new Error('Invalid name');
  if (!/^[6-9]\d{9}$/.test(String(b.mobile || ''))) throw new Error('Invalid mobile');
  return amount;
}
function findRow_(sh, col, value) {            // col 1-based; ফেরত row number বা 0
  const vals = sh.getRange(2, col, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (var i = 0; i < vals.length; i++) if (String(vals[i][0]) === String(value)) return i + 2;
  return 0;
}

function createOrder_(b) {
  const amount = checkInput_(b), paise = Math.round(amount * 100);
  if (isCf_(b)) {
    const cfId = (String(b.orderId).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 34) + '_' + Date.now().toString(36)).slice(0, 50);
    const c = cf_('post', '/orders', { order_id: cfId, order_amount: amount, order_currency: 'INR', order_note: 'Order ' + b.orderId,
      customer_details: { customer_id: 'c' + b.mobile, customer_phone: b.mobile, customer_name: String(b.name).trim().slice(0, 60) } });
    if (!c.payment_session_id) throw new Error('Cashfree did not return payment_session_id');
    sheet_('Orders', ORDERS_H).appendRow([b.orderId, cfId, paise, String(b.name).trim(), b.mobile, 'created', '', new Date()]);
    return { ok: true, provider: 'cashfree', payment_session_id: c.payment_session_id, order_id: cfId, amount: paise, currency: 'INR' };
  }
  const o = rzp_('post', '/orders', { amount: paise, currency: 'INR', receipt: String(b.orderId).slice(0, 40), notes: { orderId: b.orderId, mobile: b.mobile } });
  sheet_('Orders', ORDERS_H).appendRow([b.orderId, o.id, paise, String(b.name).trim(), b.mobile, 'created', '', new Date()]);
  return { ok: true, key_id: prop_('RZP_KEY_ID'), razorpay_order_id: o.id, amount: paise, currency: 'INR' };
}

function markPaid_(orderId, pay) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sheet_('Orders', ORDERS_H), row = findRow_(sh, 2, orderId);
    if (!row) return false;
    if (String(sh.getRange(row, 6).getValue()) === 'paid') return true;
    if (Number(sh.getRange(row, 3).getValue()) !== pay.amount) return false;          // amount মেলেনি → paid নয়
    sh.getRange(row, 6, 1, 3).setValues([['paid', pay.id, new Date()]]);
    return true;
  } finally { lock.releaseLock(); }
}

function verify_(b) {
  if (isCf_(b)) {                              // Cashfree: Order status PAID + amount মিলান
    const id = String(b.cf_order_id || '');
    if (!/^[A-Za-z0-9_-]{1,50}$/.test(id)) throw new Error('Invalid order id');
    const o = cf_('get', '/orders/' + encodeURIComponent(id));
    if (o.order_status !== 'PAID') throw new Error('Order status: ' + o.order_status);
    if (!markPaid_(id, { id: id, amount: Math.round(Number(o.order_amount) * 100) })) throw new Error('Unknown order or amount mismatch');
    return { ok: true, status: 'paid' };
  }
  const pid = String(b.razorpay_payment_id || ''), oid = String(b.razorpay_order_id || ''), sig = String(b.razorpay_signature || '');
  if (!/^pay_[A-Za-z0-9]+$/.test(pid) || !/^order_[A-Za-z0-9]+$/.test(oid) || !/^[0-9a-f]{64}$/.test(sig)) throw new Error('Invalid fields');
  if (!safeEq_(hmacHex_(oid + '|' + pid, prop_('RZP_KEY_SECRET')), sig)) throw new Error('Signature mismatch');
  var pay = rzp_('get', '/payments/' + pid);
  if (pay.order_id !== oid || pay.currency !== 'INR') throw new Error('Payment details mismatch');
  if (pay.status === 'authorized') pay = rzp_('post', '/payments/' + pid + '/capture', { amount: pay.amount, currency: 'INR' });
  if (pay.status !== 'captured') throw new Error('Payment status: ' + pay.status);
  if (!markPaid_(oid, pay)) throw new Error('Unknown order or amount mismatch');
  return { ok: true, status: 'paid' };
}

function webhook_(ev) {
  const p = ev.payload && ev.payload.payment && ev.payload.payment.entity;
  if (!p || !/^pay_[A-Za-z0-9]+$/.test(String(p.id || ''))) return { ok: true, ignored: true };
  const pay = rzp_('get', '/payments/' + p.id);                              // webhook-এর বিষয়বস্তুর বদলে আসল তথ্য আনা হয়
  if (pay.status === 'captured' && pay.order_id) markPaid_(pay.order_id, pay);
  return { ok: true };
}

function cfWebhook_(ev) {                      // header যাচাই সম্ভব নয় → Cashfree API থেকে আসল অবস্থা এনে মেলাই
  const id = String((ev.data && ev.data.order && ev.data.order.order_id) || '');
  if (!/^[A-Za-z0-9_-]{1,50}$/.test(id)) return { ok: true, ignored: true };
  const o = cf_('get', '/orders/' + encodeURIComponent(id));
  if (o.order_status === 'PAID') markPaid_(id, { id: id, amount: Math.round(Number(o.order_amount) * 100) });
  return { ok: true };
}

function utr_(b) {
  const amount = checkInput_(b), utr = String(b.utr || '').replace(/\s/g, '');
  if (!/^\d{12}$/.test(utr)) throw new Error('UTR অবশ্যই ১২ সংখ্যার');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sheet_('UTR', ['utr', 'orderId', 'amount', 'customer', 'mobile', 'status', 'createdAt']);
    if (findRow_(sh, 1, "'" + utr) || findRow_(sh, 1, utr)) throw new Error('এই UTR আগে জমা হয়েছে');
    sh.appendRow(["'" + utr, b.orderId, amount, String(b.name).trim(), b.mobile, 'pending_review', new Date()]);
  } finally { lock.releaseLock(); }
  return { ok: true, status: 'pending_review' };
}
