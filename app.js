/* =====================================================================
   GARMENT STORE ERP  —  POS • Inventory • Online Store • Delivery Portal
   Single-file logic (app.js). Hosting: GitHub Pages (static).
   ===================================================================== */
import { initializeApp, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, setPersistence, browserSessionPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, writeBatch, query, where, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===================== 1. CONFIG  (EDIT THESE) ===================== */
const firebaseConfig = {
  apiKey: "AIzaSyBKNbDvA1J6eyGQ4Ud6E6xt4vYViHUzyVc",
  authDomain: "rak-book-aae40.firebaseapp.com",
  projectId: "rak-book-aae40",
  storageBucket: "rak-book-aae40.firebasestorage.app",
  messagingSenderId: "542668047376",
  appId: "1:542668047376:web:c2a255a4180e65b2c3f695"
};
const OWNER_EMAIL = "rakeshbairagya707@gmail.com";        // SOFTWARE OWNER / SUPER ADMIN email (Firebase Email/Password account; must match firestore.rules)
const STAFF_DOMAIN = "staff.garmentpos.app";    // internal fake-email domain used for Login-ID based staff accounts
const SUPER_ADMIN_EMAIL = OWNER_EMAIL.trim().toLowerCase();   // only this account sees the Admin / Subscription panel
const REMIND_DAYS = 5;                          // show "subscription expiring" reminder this many days before expiryDate
const PLANS = [                                 // subscription plans  (EDIT the prices to your real rates)
  { name: 'Trial', days: 7, price: 0 },
  { name: 'Monthly', days: 30, price: 499 },
  { name: 'Quarterly', days: 90, price: 1299 },
  { name: 'Yearly', days: 365, price: 4499 }
];
const PAYMENT = {                               // shown on the Renew screen (EDIT / fill these)
  upiId: '',                                    // e.g. 'yourname@upi'
  qrImage: '',                                  // URL of your UPI QR image (optional)
  bankInfo: '',                                 // e.g. 'A/C Name: ...\nA/C No: ...\nIFSC: ...'
  supportWhatsapp: '',                          // your WhatsApp number with country code, e.g. '919XXXXXXXXX'
  gateway: { provider: 'razorpay', enabled: false }   // future: 'razorpay' | 'cashfree' — see payWithGateway() hook below
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* ===================== 2. HELPERS ===================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Number(v) || 0;
const money = n => '₹' + num(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const sum = (a, f) => a.reduce((s, x) => s + num(f(x)), 0);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const today = () => dkey();
const addDays = (k, n) => { const d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return dkey(d); };
const fdt = ts => ts ? new Date(ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
const val = id => { const e = document.getElementById(id); return e ? e.value : ''; };
const chk = id => { const e = document.getElementById(id); return !!(e && e.checked); };
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'FREE'];
const sizeLabel = s => s === 'FREE' ? 'Free Size' : s;
const stockOf = it => sum(SIZES, s => it.sizeStock?.[s]);
const IN = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white';
const BTN = 'px-3 py-2 rounded-lg text-sm font-semibold transition';
const BP = BTN + ' bg-indigo-600 text-white hover:bg-indigo-700';
const BG = BTN + ' bg-slate-100 text-slate-700 hover:bg-slate-200';
const BR = BTN + ' bg-red-50 text-red-600 hover:bg-red-100';
const BGR = BTN + ' bg-emerald-600 text-white hover:bg-emerald-700';
const LBL = 'block text-xs font-semibold text-slate-600 mb-1';
const genSku = () => 'G' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
const base = () => location.origin + location.pathname;
const wa = (phone, text) => 'https://wa.me/' + (String(phone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')) + '?text=' + encodeURIComponent(text);

function toast(msg, type = 'ok') {
  const c = { ok: 'bg-emerald-600', err: 'bg-red-600', info: 'bg-indigo-600' }[type] || 'bg-slate-800';
  const d = document.createElement('div');
  d.className = `${c} text-white px-4 py-2 rounded-lg shadow-lg text-sm`;
  d.textContent = msg; $('#toasts').appendChild(d);
  setTimeout(() => d.remove(), 4000);
}
const busy = on => $('#loader').classList.toggle('hidden', !on);
function authMsg(c) {
  if (/wrong-password|invalid-credential|user-not-found|invalid-email/.test(c)) return 'Invalid ID or password';
  if (c.includes('too-many')) return 'Too many attempts. Try again later.';
  if (c.includes('network')) return 'Network error. Check internet.';
  if (c.includes('email-already')) return 'This Login ID already exists';
  if (c.includes('operation-not-allowed')) return 'Enable Email/Password sign-in in Firebase Authentication';
  return 'Auth error: ' + c;
}
const friendly = e => e?.code === 'permission-denied' ? 'Permission denied (check Firestore rules / your permissions)' : e?.code?.startsWith('auth/') ? authMsg(e.code) : (e?.message || 'Something went wrong');
async function run(fn) { busy(true); try { return await fn(); } catch (e) { console.error(e); toast(friendly(e), 'err'); } finally { busy(false); } }

function modal(title, body, wide) {
  closeModal();
  const m = document.createElement('div');
  m.id = 'modal'; m.className = 'fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4';
  m.innerHTML = `<div class="bg-white w-full ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-xl">
    <div class="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-white z-10"><h3 class="font-bold text-lg">${title}</h3><button onclick="A.closeModal()" class="text-3xl leading-none px-2 text-slate-500">&times;</button></div>
    <div class="p-4">${body}</div></div>`;
  document.body.appendChild(m);
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function csvDownload(name, head, rows) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const t = '\ufeff' + [head, ...rows].map(r => r.map(q).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' }));
  a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function copyText(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Link copied')).catch(() => prompt('Copy this link:', t)); }
function copyVal(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied')).catch(() => prompt('Copy this:', t)); }

/* ---- Multi-store helpers: each shop's data lives ONLY under stores/{SID}/... (strict isolation) ---- */
let SID = '';                                                      // active store id (set at login, or from the ?store= link)
const scol = n => collection(db, 'stores', SID, n);                // store-scoped collection
const sdoc = (n, id) => doc(db, 'stores', SID, n, id);             // store-scoped document
const storeLink = (id = SID) => base() + '?store=' + encodeURIComponent(id);   // unique Customer Online Store link
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'store';
const rndStr = n => { const c = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(x => c[x % c.length]).join(''); };
const genPw = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = new Uint32Array(10); crypto.getRandomValues(a); return [...a].map(x => c[x % c.length]).join(''); };
const expMs = k => new Date(k + 'T23:59:59').getTime();           // expiry = end of the expiryDate day
const subState = st => (!st || !st.licenseId || st.status === 'blocked') ? 'blocked' : (st.status === 'expired' || num(st.expiryMs) < Date.now()) ? 'expired' : 'active';
const daysLeft = st => Math.ceil((num(st?.expiryMs) - Date.now()) / 86400000);
const stateChip = x => `<span class="chip ${{ active: 'bg-emerald-100 text-emerald-700', expired: 'bg-amber-100 text-amber-700', blocked: 'bg-red-100 text-red-700' }[x] || 'bg-slate-100'}">${x}</span>`;

async function compressImage(file, max = 640) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  let scale = Math.min(1, max / Math.max(img.width, img.height)), out = '';
  for (let tries = 0; tries < 6; tries++) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * scale)); c.height = Math.max(1, Math.round(img.height * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let q = .8;
    do { out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q); q -= .1; } while (out.length * .75 > 80000 && q > .3);
    if (out.length * .75 <= 80000) break;
    scale *= .8;
  }
  URL.revokeObjectURL(url);
  return out;
}

/* ===================== 3. PERMISSIONS ===================== */
const VIEW_PERMS = [['canViewDashboard', 'Dashboard'], ['canViewInventory', 'Inventory'], ['canViewPOS', 'POS Billing'], ['canViewOrders', 'Online Orders'], ['canViewDelivery', 'Delivery Boys'], ['canViewSuppliers', 'Suppliers (মহাজন)'], ['canViewDue', 'Customer Due (বাকি)'], ['canViewExpenses', 'Expenses & Cashbook'], ['canViewReports', 'Reports'], ['canViewUsers', 'Users & Permissions (view only)']];
const SEE_PERMS = [['canViewCostPrice', 'See Cost / Purchase / Wholesale price'], ['canViewProfit', 'See Profit, Margin & P&L']];
const DO_PERMS = [['canCreateEditStock', 'Create / Edit stock'], ['canDeleteRecords', 'Delete records'], ['canCreateBill', 'Create bills / returns'], ['canManageOrders', 'Manage online orders'], ['canCollectDue', 'Collect customer due'], ['canManageExpenses', 'Manage expenses'], ['canExportData', 'Export data (CSV)']];
const ALL_KEYS = [...VIEW_PERMS, ...SEE_PERMS, ...DO_PERMS].map(x => x[0]);
const ROLES = ['Manager', 'Staff', 'Delivery Boy'];
function preset(role) {
  const o = {}; ALL_KEYS.forEach(k => o[k] = false);
  const on = (...k) => k.forEach(x => o[x] = true);
  if (role === 'Manager') { ALL_KEYS.forEach(k => o[k] = true); o.canViewUsers = false; }
  else if (role === 'Staff') on('canViewDashboard', 'canViewInventory', 'canViewPOS', 'canViewOrders', 'canViewDue', 'canCreateBill', 'canCollectDue', 'canManageOrders');
  return o;
}
const isOwner = () => !!S.user?.isOwner;
const can = k => isOwner() || S.user?.permissions?.[k] === true;

/* ===================== 4. STATE ===================== */
const DEF_SETTINGS = { storeName: 'My Garment Store', tagline: '', address: '', phone: '', email: '', gstin: '', deliveryCharge: 50, freeDelivery: 1000, pickup: true, whatsapp: '', footer: 'Exchange within 7 days with bill. No cash refund.', invoiceFormat: 'thermal', lowStock: 5 };
const S = {
  user: null, page: 'dashboard', settings: { ...DEF_SETTINGS }, loaded: {},
  items: [], customers: [], suppliers: [], sales: [], returns: [], purchases: [], expenses: [], orders: [], users: [], duePays: [], supPays: [], cash: {},
  pos: { cart: [], cust: '', billDisc: 0, discType: '₹', q: '', payMode: 'Cash', pay: { cash: 0, upi: 0, card: 0 } },
  inv: { q: '', cat: '' }, ordF: 'Pending', expTab: 'exp', cashDate: today(), dueQ: '', userF: 'all',
  rep: { tab: 'sales', from: addDays(today(), -30), to: today() },
  chart: null,
  store: null, isSuper: false, lock: null, stores: [], renewReqs: [], adm: { q: '' }, renewReqId: ''
};
const A = window.A = {};
const params = new URLSearchParams(location.search);
const storeParam = (params.get('store') || params.get('shop') || '').trim();      // ?store=STORE_ID  (or ?shop=slug)
const view = params.get('view') || (storeParam ? 'shop' : 'admin');
if (view === 'shop') SID = storeParam;
let unsubs = [], dunsubs = [], subTimer, lastKey = '';            // unsubs = session listeners, dunsubs = store-data listeners

/* ===================== 5. BOOT ===================== */
try { const c = JSON.parse(localStorage.getItem('storeCache') || '{}'); if (c.storeName) S.settings.storeName = c.storeName; } catch (e) { }
/* boot moved to the end of this file (section 23) so every const below is initialised first */

/* ===================== 6. AUTH ===================== */
async function handleUser(u) {
  unsubs.forEach(f => f()); unsubs = []; dunsubs.forEach(f => f()); dunsubs = []; S.loaded = {}; clearInterval(subTimer); lastKey = '';
  if (!u) { S.user = null; S.store = null; S.isSuper = false; S.lock = null; SID = ''; return renderLogin(); }
  busy(true);
  try {
    const email = (u.email || '').toLowerCase();
    S.isSuper = email === SUPER_ADMIN_EMAIL; S.store = null; S.lock = null; SID = '';
    if (email.endsWith('@' + STAFF_DOMAIN)) {
      // Staff / Delivery Boy: find their store through uid_map
      const m = await getDoc(doc(db, 'uid_map', u.uid));
      if (!m.exists() || !m.data().storeId) throw new Error('This account is not linked to any user');
      SID = m.data().storeId;
      const ud = await getDoc(sdoc('users', m.data().userId));
      if (!ud.exists() || !ud.data().active) throw new Error('Account is inactive or removed');
      S.user = { id: ud.id, ...ud.data() };
      const sd = await getDoc(doc(db, 'stores', SID));
      if (!sd.exists()) throw new Error('Invalid or Blocked License - Contact Support');
      S.store = { id: sd.id, ...sd.data() };
    } else {
      // Shop owner (bound to ownerEmail of a license)  and/or the Super Admin
      const qs = await getDocs(query(collection(db, 'stores'), where('ownerEmail', '==', email)));
      if (!qs.empty) { S.store = { id: qs.docs[0].id, ...qs.docs[0].data() }; SID = S.store.id; }
      else if (!S.isSuper) throw new Error('Invalid or Blocked License - Contact Support');
      S.user = S.store ? { id: 'owner', name: S.store.ownerName || 'Owner', role: 'Owner', isOwner: true, permissions: {} } : { id: 'super', name: 'Super Admin', role: 'Super Admin', isOwner: false, permissions: {} };
    }
    S.user.isDelivery = S.user.role === 'Delivery Boy';
    if (view === 'delivery' && !S.user.isDelivery) throw new Error('This link is only for Delivery Boy accounts');
    if (S.isSuper) { S.page = 'admin'; startSuper(); }
    if (S.store) watchStore(); else enterStore();
  } catch (e) { console.error(e); await signOut(auth); toast(friendly(e), 'err'); }
  finally { busy(false); }
}

function renderLogin() {
  const dv = view === 'delivery';
  $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-600 to-slate-800">
  <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
    <div class="text-center mb-4"><div class="text-4xl">${dv ? '🛵' : '👗'}</div><h1 class="text-xl font-bold mt-1">${esc(S.settings.storeName)}</h1>
    <p class="text-sm text-slate-500">${dv ? 'Delivery Boy Portal' : 'Owner / Staff Login'}</p></div>
    ${dv ? '' : `<div class="flex bg-slate-100 rounded-lg p-1 mb-4 text-sm font-semibold"><button id="tabO" onclick="A.loginTab('o')" class="flex-1 py-2 rounded-md bg-white shadow">Owner</button><button id="tabS" onclick="A.loginTab('s')" class="flex-1 py-2 rounded-md text-slate-500">Staff</button></div>`}
    <form onsubmit="event.preventDefault();A.login()" class="space-y-3">
      <div><label id="lgL" class="${LBL}">${dv ? 'Login ID / Phone' : 'Owner Email'}</label><input id="lgId" class="${IN}" autocomplete="username" required></div>
      <div><label class="${LBL}">Password</label><input id="lgPw" type="password" class="${IN}" autocomplete="current-password" required></div>
      <button class="${BP} w-full py-3">Login</button>
    </form>
    ${OWNER_EMAIL === 'owner@example.com' || firebaseConfig.apiKey === 'YOUR_API_KEY' ? '<p class="text-xs text-amber-600 mt-3">⚠ Setup needed: edit firebaseConfig and OWNER_EMAIL at the top of app.js.</p>' : ''}
  </div></div>`;
  S.loginMode = dv ? 's' : 'o';
}
A.loginTab = m => {
  S.loginMode = m;
  $('#tabO').className = 'flex-1 py-2 rounded-md ' + (m === 'o' ? 'bg-white shadow' : 'text-slate-500');
  $('#tabS').className = 'flex-1 py-2 rounded-md ' + (m === 's' ? 'bg-white shadow' : 'text-slate-500');
  $('#lgL').textContent = m === 'o' ? 'Owner Email' : 'Login ID / Phone';
  $('#lgId').type = m === 'o' ? 'email' : 'text';
};
A.login = () => run(async () => {
  const id = val('lgId').trim(), pw = val('lgPw');
  if (S.loginMode === 'o') { await setPersistence(auth, browserLocalPersistence); await signInWithEmailAndPassword(auth, id, pw); }
  else {
    await setPersistence(auth, browserSessionPersistence);
    const lid = id.toLowerCase();
    const ix = await getDoc(doc(db, 'login_index', lid));
    if (!ix.exists() || ix.data().active === false) throw new Error('Invalid ID or password');
    await signInWithEmailAndPassword(auth, `${lid}.${ix.data().ver}@${STAFF_DOMAIN}`, pw);
  }
});
A.logout = () => signOut(auth);

/* ===================== 7. DATA LISTENERS ===================== */
let warned = false;
function listen(name, key, q) {
  let first = true;
  dunsubs.push(onSnapshot(q || scol(name), snap => {
    if (key === 'cash') { S.cash = {}; snap.docs.forEach(d => S.cash[d.id] = d.data()); }
    else S[key] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (key === 'orders' && !first && !S.user.isDelivery) snap.docChanges().forEach(c => { if (c.type === 'added') toast('🛒 New online order ' + (c.doc.data().no || ''), 'info'); });
    first = false; S.loaded[key] = true; refresh();
  }, e => { console.warn(name, e.message); if (!warned) { warned = true; toast('Some data could not be loaded: ' + e.message, 'err'); } }));
}
function startApp() {
  if (S.user.isDelivery) listen('online_orders', 'orders', query(scol('online_orders'), where('assignedDeliveryBoyId', '==', S.user.id)));
  else {
    [['items', 'items'], ['customers', 'customers'], ['suppliers', 'suppliers'], ['sales', 'sales'], ['returns', 'returns'], ['purchases', 'purchases'], ['expenses', 'expenses'], ['online_orders', 'orders'], ['users', 'users'], ['dues_payments', 'duePays'], ['supplier_payments', 'supPays'], ['cash', 'cash']].forEach(([n, k]) => listen(n, k));
    dunsubs.push(onSnapshot(sdoc('meta', 'settings'), d => { S.settings = { ...DEF_SETTINGS, ...(d.data() || {}) }; try { localStorage.setItem('storeCache', JSON.stringify({ storeName: S.settings.storeName })); } catch (e) { } S.loaded.settings = true; refresh(); }));
  }
  renderShell();
}
let rt;
function refresh() {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (!S.user || (S.lock && !S.isSuper)) return;
    autoFinalize();
    if (S.user.isDelivery) { if (!$('#modal')) renderDelivery(); return; }
    updateBadges();
    if ($('#modal')) return;
    const a = document.activeElement;
    if (a && a.closest && a.closest('#content') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    renderPage();
  }, 250);
}

/* ===================== 8. ADMIN SHELL ===================== */
const NAV = [
  { id: 'dashboard', label: '📊 Dashboard', p: 'canViewDashboard' },
  { id: 'pos', label: '🧾 POS Billing', p: 'canViewPOS' },
  { id: 'inventory', label: '👕 Inventory', p: 'canViewInventory' },
  { id: 'orders', label: '🛒 Online Orders', p: 'canViewOrders', badge: true },
  { id: 'delivery', label: '🛵 Delivery Boys', p: 'canViewDelivery' },
  { id: 'suppliers', label: '🏭 Suppliers (মহাজন)', p: 'canViewSuppliers' },
  { id: 'due', label: '📒 Customer Due (বাকি খাতা)', p: 'canViewDue' },
  { id: 'expenses', label: '💸 Expenses & Cashbook', p: 'canViewExpenses' },
  { id: 'reports', label: '📈 Reports', p: 'canViewReports' },
  { id: 'users', label: '👥 Users & Permissions', p: 'canViewUsers' },
  { id: 'settings', label: '⚙️ Store Settings', owner: true },
  { id: 'admin', label: '🛡 Admin / Subscriptions', super: true }
];
const navAllowed = () => !S.store ? NAV.filter(n => n.super && S.isSuper) : NAV.filter(n => n.super ? S.isSuper : n.owner ? isOwner() : can(n.p));
function renderShell() {
  const nav = navAllowed();
  if (!nav.find(n => n.id === S.page)) S.page = nav[0]?.id || 'none';
  $('#app').innerHTML = `<div class="flex min-h-screen">
    <aside id="side" class="hidden md:flex md:flex-col w-64 bg-slate-800 text-white p-3 fixed md:sticky top-0 h-screen z-40 overflow-y-auto">
      <div class="px-2 py-3"><div class="font-bold text-lg leading-tight">${esc(shellName())}</div><div class="text-xs text-slate-400">${esc(S.user.name)} • ${esc(S.user.role)}</div></div>
      <nav class="space-y-1 flex-1">${nav.map(n => `<button class="nav-btn" data-p="${n.id}" onclick="A.go('${n.id}')">${n.label}${n.badge ? '<span id="bdg" class="ml-auto hidden bg-red-500 text-white text-xs rounded-full px-2 py-0.5"></span>' : ''}</button>`).join('')}</nav>
      <button class="nav-btn mt-2 border border-slate-600" onclick="A.logout()">🚪 Logout</button>
    </aside>
    <div class="flex-1 min-w-0">
      <header class="md:hidden sticky top-0 z-30 bg-slate-800 text-white flex items-center justify-between px-3 py-3">
        <button onclick="A.menu()" class="text-2xl">☰</button><div class="font-bold truncate px-2">${esc(shellName())}</div><span id="bdgM" class="hidden bg-red-500 text-xs rounded-full px-2 py-0.5"></span>
      </header>
      <main id="content" class="p-3 md:p-6"></main>
    </div></div>`;
  renderPage(); updateBadges();
}
A.menu = () => { const s = $('#side'); s.classList.toggle('hidden'); s.classList.toggle('flex'); };
A.go = p => { S.page = p; if (window.innerWidth < 768) { const s = $('#side'); s.classList.add('hidden'); s.classList.remove('flex'); } renderPage(); window.scrollTo(0, 0); };
function updateBadges() {
  const n = S.orders.filter(o => o.status === 'Pending').length;
  [['#bdg'], ['#bdgM']].forEach(([s]) => { const e = $(s); if (e) { e.textContent = n; e.classList.toggle('hidden', !n); } });
  document.querySelectorAll('.nav-btn[data-p]').forEach(b => b.classList.toggle('active', b.dataset.p === S.page));
}
const PAGES = {};
function renderPage() {
  if (!$('#content')) return;
  if (!navAllowed().find(n => n.id === S.page)) S.page = navAllowed()[0]?.id || 'none';
  if (!S.loaded.items && S.page !== 'settings' && S.page !== 'users') { /* still render with empty data */ }
  if (S.lock && S.page !== 'admin') { $('#content').innerHTML = lockNotice(); return; }
  const r = (PAGES[S.page] || (() => ({ html: '<p class="p-6 text-slate-500">No access to any module. Ask the owner for permissions.</p>' })))();
  $('#content').innerHTML = subBanner() + r.html;
  if (r.after) r.after();
  updateBadges();
}
const title = (t, right = '') => `<div class="flex flex-wrap items-center justify-between gap-2 mb-4"><h2 class="text-xl md:text-2xl font-bold">${t}</h2><div class="flex flex-wrap gap-2">${right}</div></div>`;
const card = (inner, cls = '') => `<div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4 ${cls}">${inner}</div>`;
const stat = (label, value, color = 'text-slate-800', sub = '') => `<div class="bg-white rounded-xl shadow-sm border border-slate-200 p-4"><div class="text-xs text-slate-500 font-semibold">${label}</div><div class="text-xl md:text-2xl font-bold ${color} mt-1">${value}</div>${sub ? `<div class="text-xs text-slate-400 mt-1">${sub}</div>` : ''}</div>`;
const linksCard = () => `${card(`<div class="font-semibold mb-2">🔗 Shareable Links</div><div class="grid md:grid-cols-2 gap-3 text-sm">
  <div><div class="text-xs text-slate-500">Customer Online Store (your unique link)</div><div class="break-all text-indigo-700">${esc(storeLink())}</div><div class="flex gap-2 mt-2"><button class="${BG}" onclick="A.copy('shop')">Copy Link</button><a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Shop online at ' + S.settings.storeName + ': ' + storeLink())}">WhatsApp Share</a></div></div>
  <div><div class="text-xs text-slate-500">Delivery Boy Portal</div><div class="break-all text-indigo-700">${esc(base())}?view=delivery</div><div class="flex gap-2 mt-2"><button class="${BG}" onclick="A.copy('delivery')">Copy Link</button><a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Delivery portal login: ' + base() + '?view=delivery')}">WhatsApp Share</a></div></div></div>`, 'mb-4')}`;
A.copy = k => copyText(k === 'shop' ? storeLink() : base() + '?view=' + k);

/* ===================== 9. DASHBOARD ===================== */
const netSales = d => sum(S.sales.filter(s => s.date === d), s => s.total) - sum(S.returns.filter(r => r.date === d), r => r.refund);
const dayProfit = d => sum(S.sales.filter(s => s.date === d), s => s.profit) + sum(S.returns.filter(r => r.date === d), r => r.profit);
PAGES.dashboard = () => {
  const t = today(), ts = S.sales.filter(s => s.date === t);
  const low = S.items.filter(i => stockOf(i) <= num(S.settings.lowStock));
  const exp = sum(S.expenses.filter(e => e.date === t), e => e.amount);
  const html = title('Dashboard') + linksCard() + `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
    ${stat("Today's Sales", money(netSales(t)), 'text-indigo-700', ts.length + ' bills')}
    ${can('canViewProfit') ? stat("Today's Profit", money(dayProfit(t) - exp), 'text-emerald-600', 'after expenses ' + money(exp)) : ''}
    ${stat('Cash Received', money(sum(ts, s => s.payments?.cash)))}
    ${stat('UPI / Card', money(sum(ts, s => num(s.payments?.upi) + num(s.payments?.card))))}
    ${stat('Pending Online Orders', S.orders.filter(o => o.status === 'Pending').length, 'text-amber-600')}
    ${stat('Active Deliveries', S.orders.filter(o => o.status === 'Out for Delivery').length, 'text-sky-600')}
    ${stat('Total Customer Due (বাকি)', money(sum(S.customers, c => c.due)), 'text-red-600')}
    ${stat('Low Stock Items', low.length, 'text-orange-600', '≤ ' + S.settings.lowStock + ' pcs')}</div>
    <div class="grid lg:grid-cols-3 gap-4"><div class="lg:col-span-2">${card('<div class="font-semibold mb-2">Last 7 Days Sales</div><div style="height:260px"><canvas id="c7"></canvas></div>')}</div>
    <div>${card(`<div class="font-semibold mb-2">⚠ Low Stock Alert</div><div class="space-y-1 max-h-64 overflow-y-auto text-sm">${low.length ? low.slice(0, 30).map(i => `<div class="flex justify-between border-b py-1"><span>${esc(i.name)}</span><b class="${stockOf(i) <= 0 ? 'text-red-600' : 'text-orange-600'}">${stockOf(i)}</b></div>`).join('') : '<div class="text-slate-400">All good 👍</div>'}</div>`)}</div></div>`;
  return {
    html, after: () => {
      if (!window.Chart || !$('#c7')) return;
      const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
      if (S.chart) S.chart.destroy();
      S.chart = new Chart($('#c7'), { type: 'bar', data: { labels: days.map(d => d.slice(5)), datasets: [{ label: 'Net Sales ₹', data: days.map(netSales), backgroundColor: '#6366f1', borderRadius: 6 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } } });
    }
  };
};

/* ===================== 10. INVENTORY ===================== */
let tmpPhoto = '';
const stockOp = (b, it, size, delta) => {
  b.update(sdoc('items', it.id), { [`sizeStock.${size}`]: increment(delta) });
  if (it.showOnline) b.update(sdoc('store_items', it.id), { [`sizeStock.${size}`]: increment(delta) });
};
async function syncMirror(id, it) {
  if (it.showOnline) await setDoc(sdoc('store_items', id), { name: it.name, category: it.category || '', brand: it.brand || '', color: it.color || '', desc: it.desc || '', mrp: num(it.mrp), price: num(it.price), photo: it.photo || '', sizeStock: it.sizeStock || {} });
  else await deleteDoc(sdoc('store_items', id)).catch(() => { });
}
PAGES.inventory = () => {
  const q = S.inv.q.toLowerCase(), cats = [...new Set(S.items.map(i => i.category).filter(Boolean))].sort();
  const list = S.items.filter(i => (!S.inv.cat || i.category === S.inv.cat) && (!q || [i.name, i.sku, i.brand, i.category, i.color].join(' ').toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
  const cost = can('canViewCostPrice');
  const html = title('Garment Inventory', can('canCreateEditStock') ? `<button class="${BP}" onclick="A.itemForm()">+ Add Garment</button>` : '') +
    card(`<div class="flex flex-wrap gap-2 mb-3"><input id="invQ" class="${IN} md:w-72" placeholder="Search name / SKU / brand / color" value="${esc(S.inv.q)}" oninput="A.invQ(this.value)">
    <select class="${IN} md:w-48" onchange="A.invCat(this.value)"><option value="">All categories</option>${cats.map(c => `<option ${S.inv.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Photo</th><th>Item</th><th>Stock by size</th>${cost ? '<th>Cost</th>' : ''}<th>MRP</th><th>Price</th><th>GST</th><th>Online</th><th></th></tr></thead><tbody id="invBody">${invRows(list, cost)}</tbody></table></div>`);
  return { html };
};
function invRows(list, cost) {
  if (!list.length) return `<tr><td colspan="9" class="text-center text-slate-400 py-8">No garments found</td></tr>`;
  return list.map(i => `<tr><td>${i.photo ? `<img src="${esc(i.photo)}" class="w-12 h-12 rounded-lg object-cover">` : '<div class="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">👕</div>'}</td>
    <td><div class="font-semibold">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.category)} ${i.brand ? '• ' + esc(i.brand) : ''} ${i.color ? '• ' + esc(i.color) : ''}<br>SKU: ${esc(i.sku)}</div></td>
    <td><div class="flex flex-wrap gap-1">${SIZES.filter(s => num(i.sizeStock?.[s]) || s === 'M').map(s => `<span class="chip ${num(i.sizeStock?.[s]) <= 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100'}">${s === 'FREE' ? 'FS' : s}: ${num(i.sizeStock?.[s])}</span>`).join('')}</div><div class="text-xs mt-1 font-semibold ${stockOf(i) <= num(S.settings.lowStock) ? 'text-orange-600' : 'text-slate-500'}">Total ${stockOf(i)}</div></td>
    ${cost ? `<td>${money(i.cost)}${i.wholesale ? `<div class="text-xs text-slate-400">WS ${money(i.wholesale)}</div>` : ''}</td>` : ''}
    <td>${money(i.mrp)}</td><td class="font-semibold">${money(i.price)}</td><td>${num(i.gst)}%</td><td>${i.showOnline ? '✅' : '—'}</td>
    <td class="whitespace-nowrap"><button class="${BG}" title="Barcode label" onclick="A.labelForm('${i.id}')">🏷</button>
    ${can('canCreateEditStock') ? `<button class="${BG}" onclick="A.adjForm('${i.id}')">±</button> <button class="${BG}" onclick="A.itemForm('${i.id}')">✏️</button>` : ''}
    ${can('canDeleteRecords') ? `<button class="${BR}" onclick="A.itemDel('${i.id}')">🗑</button>` : ''}</td></tr>`).join('');
}
A.invQ = v => { S.inv.q = v; const cost = can('canViewCostPrice'); const q = v.toLowerCase(); $('#invBody').innerHTML = invRows(S.items.filter(i => (!S.inv.cat || i.category === S.inv.cat) && (!q || [i.name, i.sku, i.brand, i.category, i.color].join(' ').toLowerCase().includes(q))), cost); };
A.invCat = v => { S.inv.cat = v; renderPage(); };
A.itemForm = id => {
  const i = id ? S.items.find(x => x.id === id) : { sizeStock: {}, gst: 5, showOnline: true, sku: genSku() };
  tmpPhoto = i.photo || '';
  const cost = can('canViewCostPrice');
  const cats = [...new Set(S.items.map(x => x.category).filter(Boolean))];
  modal(id ? 'Edit Garment' : 'Add Garment', `<div class="grid grid-cols-2 gap-3">
    <div class="col-span-2"><label class="${LBL}">Item Name *</label><input id="f_name" class="${IN}" value="${esc(i.name)}"></div>
    <div><label class="${LBL}">Category</label><input id="f_cat" list="catl" class="${IN}" value="${esc(i.category)}" placeholder="Shirt, Saree, Kurti..."><datalist id="catl">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
    <div><label class="${LBL}">Brand</label><input id="f_brand" class="${IN}" value="${esc(i.brand)}"></div>
    <div><label class="${LBL}">Color</label><input id="f_color" class="${IN}" value="${esc(i.color)}"></div>
    <div><label class="${LBL}">SKU / Barcode</label><div class="flex gap-1"><input id="f_sku" class="${IN}" value="${esc(i.sku)}"><button type="button" class="${BG}" onclick="document.getElementById('f_sku').value='${genSku()}'">Auto</button></div></div>
    ${cost ? `<div><label class="${LBL}">Cost Price ₹</label><input id="f_cost" type="number" class="${IN}" value="${num(i.cost)}"></div><div><label class="${LBL}">Wholesale Price ₹</label><input id="f_ws" type="number" class="${IN}" value="${num(i.wholesale)}"></div>` : ''}
    <div><label class="${LBL}">MRP ₹</label><input id="f_mrp" type="number" class="${IN}" value="${num(i.mrp)}"></div>
    <div><label class="${LBL}">Selling Price ₹ *</label><input id="f_price" type="number" class="${IN}" value="${num(i.price)}"></div>
    <div><label class="${LBL}">GST % (included in price)</label><select id="f_gst" class="${IN}">${[0, 5, 12, 18].map(g => `<option ${num(i.gst) === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="f_online" type="checkbox" ${i.showOnline ? 'checked' : ''}> Show in Online Store</label></div>
    <div class="col-span-2"><label class="${LBL}">Stock by size</label><div class="grid grid-cols-4 gap-2">${SIZES.map(s => `<div><div class="text-xs text-center text-slate-500">${sizeLabel(s)}</div><input id="f_s_${s}" type="number" min="0" class="${IN} text-center" value="${num(i.sizeStock?.[s])}"></div>`).join('')}</div></div>
    <div class="col-span-2"><label class="${LBL}">Description (shown online)</label><textarea id="f_desc" rows="2" class="${IN}">${esc(i.desc)}</textarea></div>
    <div class="col-span-2"><label class="${LBL}">Photo — upload (auto-compressed) or paste image URL</label>
      <input type="file" accept="image/*" class="text-sm mb-2" onchange="A.photoFile(this)">
      <input id="f_photo" class="${IN}" placeholder="https://... image URL" value="${i.photo && !i.photo.startsWith('data:') ? esc(i.photo) : ''}" oninput="A.photoUrl(this.value)">
      <div class="mt-2"><img id="f_prev" src="${esc(i.photo || '')}" class="${i.photo ? '' : 'hidden'} w-28 h-28 object-cover rounded-lg border"><button type="button" class="${BR} mt-1" onclick="A.photoClear()">Remove photo</button></div></div>
  </div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.itemSave('${id || ''}')">Save</button></div>`);
};
A.photoFile = async inp => { const f = inp.files[0]; if (!f) return; await run(async () => { tmpPhoto = await compressImage(f); $('#f_photo').value = ''; const p = $('#f_prev'); p.src = tmpPhoto; p.classList.remove('hidden'); toast('Photo compressed ~' + Math.round(tmpPhoto.length * .75 / 1024) + ' KB'); }); };
A.photoUrl = v => { tmpPhoto = v.trim(); const p = $('#f_prev'); p.src = tmpPhoto; p.classList.toggle('hidden', !tmpPhoto); };
A.photoClear = () => { tmpPhoto = ''; $('#f_photo').value = ''; $('#f_prev').classList.add('hidden'); };
A.itemSave = id => run(async () => {
  if (!can('canCreateEditStock')) throw new Error('No permission');
  const name = val('f_name').trim(); if (!name) throw new Error('Item name required');
  const sizeStock = {}; SIZES.forEach(s => sizeStock[s] = Math.max(0, Math.floor(num(val('f_s_' + s)))));
  const d = { name, category: val('f_cat').trim(), brand: val('f_brand').trim(), color: val('f_color').trim(), sku: val('f_sku').trim() || genSku(), mrp: num(val('f_mrp')), price: num(val('f_price')), gst: num(val('f_gst')), showOnline: chk('f_online'), desc: val('f_desc').trim(), photo: tmpPhoto, sizeStock, updatedAt: Date.now() };
  if (d.price <= 0) throw new Error('Selling price required');
  if (!d.mrp) d.mrp = d.price;
  if (can('canViewCostPrice')) { d.cost = num(val('f_cost')); d.wholesale = num(val('f_ws')); }
  const dup = S.items.find(x => x.sku === d.sku && x.id !== id); if (dup) throw new Error('SKU already used by ' + dup.name);
  let rid = id;
  if (id) await setDoc(sdoc('items', id), d, { merge: true });
  else { if (d.cost === undefined) { d.cost = 0; d.wholesale = 0; } d.createdAt = Date.now(); rid = (await addDoc(scol('items'), d)).id; }
  await syncMirror(rid, { ...(S.items.find(x => x.id === id) || {}), ...d });
  closeModal(); toast('Saved');
});
A.itemDel = id => { if (!confirm('Delete this garment permanently?')) return; run(async () => { await deleteDoc(sdoc('items', id)); await deleteDoc(sdoc('store_items', id)).catch(() => { }); toast('Deleted'); }); };
A.adjForm = id => {
  const i = S.items.find(x => x.id === id);
  modal('Stock Adjustment — ' + esc(i.name), `<p class="text-xs text-slate-500 mb-2">Enter + or − quantity (e.g. 5 or -2) for each size.</p><div class="grid grid-cols-4 gap-2">${SIZES.map(s => `<div><div class="text-xs text-center">${sizeLabel(s)} <b>(${num(i.sizeStock?.[s])})</b></div><input id="adj_${s}" type="number" class="${IN} text-center" value="0"></div>`).join('')}</div>
  <label class="${LBL} mt-3">Reason</label><input id="adj_r" class="${IN}" placeholder="Damaged, recount, gift...">
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.adjSave('${id}')">Apply</button></div>`);
};
A.adjSave = id => run(async () => {
  const i = S.items.find(x => x.id === id), b = writeBatch(db), ch = {};
  SIZES.forEach(s => { const d = Math.floor(num(val('adj_' + s))); if (d) { if (num(i.sizeStock?.[s]) + d < 0) throw new Error(`${sizeLabel(s)} stock cannot go below 0`); stockOp(b, i, s, d); ch[s] = d; } });
  if (!Object.keys(ch).length) throw new Error('Nothing to adjust');
  b.set(doc(scol('stock_log')), { itemId: id, name: i.name, changes: ch, reason: val('adj_r'), by: S.user.name, ts: Date.now(), date: today() });
  await b.commit(); closeModal(); toast('Stock updated');
});
A.labelForm = id => {
  const i = S.items.find(x => x.id === id);
  modal('Print Barcode Labels', `<div class="font-semibold mb-2">${esc(i.name)} <span class="text-xs text-slate-500">${esc(i.sku)}</span></div>
  <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Size</label><select id="lb_s" class="${IN}">${SIZES.map(s => `<option value="${s}">${sizeLabel(s)}</option>`).join('')}</select></div><div><label class="${LBL}">Copies</label><input id="lb_n" type="number" min="1" value="${Math.max(1, stockOf(i))}" class="${IN}"></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.labelPrint('${id}')">Print</button></div>`);
};
A.labelPrint = id => {
  const i = S.items.find(x => x.id === id), n = Math.min(200, Math.max(1, num(val('lb_n')))), s = val('lb_s');
  const one = `<div class="lbl"><b>${esc(S.settings.storeName)}</b><br>${esc(i.name)} ${i.color ? '• ' + esc(i.color) : ''} • ${sizeLabel(s)}<br><svg class="bc"></svg><br><b>MRP ${money(i.mrp || i.price)}</b> | ${money(i.price)}</div>`;
  closeModal(); printHTML(one.repeat(n), 'a4');
  document.querySelectorAll('#printArea svg.bc').forEach(sv => { try { JsBarcode(sv, i.sku, { format: 'CODE128', width: 1.4, height: 34, fontSize: 10, margin: 0 }); } catch (e) { sv.outerHTML = esc(i.sku); } });
  setTimeout(() => window.print(), 300);
};
let pageStyle;
function printHTML(html, fmt, noPrint) {
  $('#printArea').innerHTML = html;
  if (!pageStyle) { pageStyle = document.createElement('style'); document.head.appendChild(pageStyle); }
  pageStyle.textContent = fmt === 'thermal' ? '@page{size:80mm auto;margin:2mm}' : '@page{size:A4;margin:10mm}';
  if (!noPrint) setTimeout(() => window.print(), 250);
}

/* ===================== 11. POS BILLING ===================== */
PAGES.pos = () => {
  const html = title('POS Billing', `<button class="${BG}" onclick="A.recentBills()">🧾 Recent Bills</button><button class="${BG}" onclick="A.retForm()">↩ Return / Exchange</button>`) +
    `<div class="grid lg:grid-cols-5 gap-4"><div class="lg:col-span-3">${card(`<input id="posQ" class="${IN} mb-3" placeholder="🔍 Search item or scan barcode + Enter" value="${esc(S.pos.q)}" oninput="A.posQ(this.value)" onkeydown="if(event.key==='Enter')A.posScan(this.value)">
    <div id="posGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[65vh] overflow-y-auto">${posGrid()}</div>`)}</div>
    <div class="lg:col-span-2" id="posCart">${posCartHTML()}</div></div>`;
  return { html, after: () => { if (!can('canCreateBill')) toast('You can view POS but cannot create bills', 'info'); } };
};
function posGrid() {
  const q = S.pos.q.toLowerCase();
  const l = S.items.filter(i => stockOf(i) > 0 && (!q || [i.name, i.sku, i.brand, i.category, i.color].join(' ').toLowerCase().includes(q))).slice(0, 60);
  return l.length ? l.map(i => `<div class="border rounded-xl p-2 flex gap-2 bg-white">${i.photo ? `<img src="${esc(i.photo)}" class="w-14 h-14 rounded-lg object-cover">` : '<div class="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center">👕</div>'}
    <div class="min-w-0 flex-1"><div class="font-semibold text-sm truncate">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.color)} ${esc(i.brand)} • ${money(i.price)}</div>
    <div class="flex flex-wrap gap-1 mt-1">${SIZES.filter(s => num(i.sizeStock?.[s]) > 0).map(s => `<button class="sz" onclick="A.posAdd('${i.id}','${s}')">${s === 'FREE' ? 'FS' : s} <b>${i.sizeStock[s]}</b></button>`).join('')}</div></div></div>`).join('') : '<div class="text-slate-400 p-6 text-center col-span-2">No items in stock</div>';
}
A.posQ = v => { S.pos.q = v; $('#posGrid').innerHTML = posGrid(); };
A.posScan = code => {
  const c = code.trim().toLowerCase(); if (!c) return;
  const it = S.items.find(i => (i.sku || '').toLowerCase() === c);
  if (!it) return toast('No item with that barcode', 'err');
  const sz = SIZES.filter(s => num(it.sizeStock?.[s]) > 0);
  if (!sz.length) return toast('Out of stock', 'err');
  if (sz.length === 1) A.posAdd(it.id, sz[0]);
  else modal('Select size — ' + esc(it.name), `<div class="flex flex-wrap gap-2">${sz.map(s => `<button class="${BP}" onclick="A.posAdd('${it.id}','${s}');A.closeModal()">${sizeLabel(s)} (${it.sizeStock[s]})</button>`).join('')}</div>`);
  S.pos.q = ''; $('#posQ').value = ''; $('#posGrid').innerHTML = posGrid();
};
A.posAdd = (id, size) => {
  if (!can('canCreateBill')) return toast('No permission to bill', 'err');
  const it = S.items.find(i => i.id === id), st = num(it.sizeStock?.[size]);
  const ln = S.pos.cart.find(l => l.itemId === id && l.size === size);
  if (ln) { if (ln.qty + 1 > st) return toast('Only ' + st + ' in stock', 'err'); ln.qty++; }
  else S.pos.cart.push({ itemId: id, size, qty: 1, price: num(it.price), disc: 0 });
  $('#posCart').innerHTML = posCartHTML();
};
A.posQty = (i, d) => { const l = S.pos.cart[i], it = S.items.find(x => x.id === l.itemId), st = num(it?.sizeStock?.[l.size]); const q = l.qty + d; if (q > st) return toast('Only ' + st + ' in stock', 'err'); if (q <= 0) S.pos.cart.splice(i, 1); else l.qty = q; $('#posCart').innerHTML = posCartHTML(); };
A.posDisc = (i, v) => { S.pos.cart[i].disc = Math.max(0, num(v)); $('#posCart').innerHTML = posCartHTML(); };
A.posRm = i => { S.pos.cart.splice(i, 1); $('#posCart').innerHTML = posCartHTML(); };
A.posSet = (k, v) => { S.pos[k] = v; $('#posCart').innerHTML = posCartHTML(); };
A.posPay = (k, v) => { S.pos.pay[k] = num(v); $('#posCart').innerHTML = posCartHTML(); };
A.posClear = () => { S.pos.cart = []; S.pos.billDisc = 0; S.pos.cust = ''; S.pos.payMode = 'Cash'; S.pos.pay = { cash: 0, upi: 0, card: 0 }; $('#posCart').innerHTML = posCartHTML(); };
function posCalc() {
  const p = S.pos;
  const lines = p.cart.map(l => { const it = S.items.find(i => i.id === l.itemId) || {}; return { ...l, it, net: l.price * l.qty - num(l.disc) }; });
  const sub = sum(lines, l => l.net);
  let bd = p.discType === '%' ? sub * num(p.billDisc) / 100 : num(p.billDisc); bd = Math.min(Math.max(0, bd), sub);
  const total = Math.round(sub - bd), ratio = sub ? (sub - bd) / sub : 1;
  const tax = sum(lines, l => l.net * ratio * num(l.it.gst) / (100 + num(l.it.gst)));
  const m = p.payMode; let pay;
  if (m === 'Cash') pay = { cash: total, upi: 0, card: 0, due: 0 }; else if (m === 'UPI') pay = { cash: 0, upi: total, card: 0, due: 0 };
  else if (m === 'Card') pay = { cash: 0, upi: 0, card: total, due: 0 }; else if (m === 'Due') pay = { cash: 0, upi: 0, card: 0, due: total };
  else { const c = num(p.pay.cash), u = num(p.pay.upi), k = num(p.pay.card); pay = { cash: c, upi: u, card: k, due: Math.max(0, total - c - u - k) }; }
  return { lines, sub, bd, total, ratio, tax, pay };
}
function posCartHTML() {
  const c = posCalc(), p = S.pos;
  return card(`<div class="flex justify-between items-center mb-2"><div class="font-bold">Cart (${p.cart.length})</div><button class="text-xs text-red-500" onclick="A.posClear()">Clear</button></div>
  <div class="space-y-2 max-h-56 overflow-y-auto mb-3">${c.lines.length ? c.lines.map((l, i) => `<div class="border rounded-lg p-2 text-sm"><div class="flex justify-between"><b class="truncate">${esc(l.it.name)} <span class="chip bg-slate-100">${sizeLabel(l.size)}</span></b><button class="text-red-500" onclick="A.posRm(${i})">✕</button></div>
    <div class="flex items-center gap-2 mt-1"><button class="${BG} !px-2 !py-0" onclick="A.posQty(${i},-1)">−</button><b>${l.qty}</b><button class="${BG} !px-2 !py-0" onclick="A.posQty(${i},1)">+</button><span class="text-slate-500">× ${money(l.price)}</span>
    <input type="number" min="0" placeholder="disc ₹" value="${l.disc || ''}" onchange="A.posDisc(${i},this.value)" class="border rounded w-20 px-1 text-xs ml-auto"><b>${money(l.net)}</b></div></div>`).join('') : '<div class="text-slate-400 text-center py-6">Cart is empty</div>'}</div>
  <div class="grid grid-cols-2 gap-2 mb-2"><div><label class="${LBL}">Customer</label><select class="${IN}" onchange="A.posSet('cust',this.value)"><option value="">Walk-in</option>${S.customers.map(x => `<option value="${x.id}" ${p.cust === x.id ? 'selected' : ''}>${esc(x.name)} ${esc(x.phone)}</option>`).join('')}</select></div>
  <div><label class="${LBL}">Bill Discount</label><div class="flex"><input type="number" min="0" class="${IN} rounded-r-none" value="${p.billDisc || ''}" onchange="A.posSet('billDisc',this.value)"><select class="border rounded-r-lg px-1 text-sm" onchange="A.posSet('discType',this.value)"><option ${p.discType === '₹' ? 'selected' : ''}>₹</option><option ${p.discType === '%' ? 'selected' : ''}>%</option></select></div></div></div>
  <button class="${BG} w-full mb-2 text-xs" onclick="A.custForm(true)">+ New customer</button>
  <div class="border-t pt-2 text-sm space-y-1"><div class="flex justify-between"><span>Subtotal</span><span>${money(c.sub)}</span></div><div class="flex justify-between"><span>Discount</span><span>− ${money(c.bd)}</span></div><div class="flex justify-between text-xs text-slate-500"><span>incl. GST</span><span>${money(c.tax)}</span></div>
  <div class="flex justify-between text-xl font-bold text-indigo-700"><span>TOTAL</span><span>${money(c.total)}</span></div></div>
  <div class="flex flex-wrap gap-1 my-2">${['Cash', 'UPI', 'Card', 'Split', 'Due'].map(m => `<button class="sz ${p.payMode === m ? 'sel' : ''} !px-3 !py-1.5" onclick="A.posSet('payMode','${m}')">${m === 'Due' ? 'Due (বাকি)' : m}</button>`).join('')}</div>
  ${p.payMode === 'Split' ? `<div class="grid grid-cols-3 gap-2 mb-2">${['cash', 'upi', 'card'].map(k => `<div><label class="${LBL}">${k.toUpperCase()}</label><input type="number" min="0" class="${IN}" value="${p.pay[k] || ''}" onchange="A.posPay('${k}',this.value)"></div>`).join('')}</div>` : ''}
  ${c.pay.due > 0 ? `<div class="text-sm text-red-600 font-semibold mb-2">Due (বাকি): ${money(c.pay.due)} ${p.cust ? '' : '— select a customer'}</div>` : ''}
  <button class="${BGR} w-full py-3 text-base" ${can('canCreateBill') && c.lines.length ? '' : 'disabled style="opacity:.5"'} onclick="A.posCheckout()">✔ Save Bill & Print</button>`);
}
A.posCheckout = () => run(async () => {
  if (!can('canCreateBill')) throw new Error('No permission');
  const c = posCalc(), p = S.pos; if (!c.lines.length) throw new Error('Cart is empty');
  c.lines.forEach(l => { if (num(l.it.sizeStock?.[l.size]) < l.qty) throw new Error(`${l.it.name} (${sizeLabel(l.size)}) stock is insufficient`); });
  if (p.payMode === 'Split' && num(p.pay.cash) + num(p.pay.upi) + num(p.pay.card) > c.total) throw new Error('Split payments exceed total');
  const cust = S.customers.find(x => x.id === p.cust);
  if (c.pay.due > 0 && !cust) throw new Error('Select a saved customer for due (বাকি) bills');
  const t = today(), n = S.sales.filter(s => s.date === t).length + 1;
  const lines = c.lines.map(l => ({ itemId: l.itemId, name: l.it.name, size: l.size, qty: l.qty, price: l.price, mrp: num(l.it.mrp), disc: num(l.disc), net: Math.round(l.net * c.ratio * 100) / 100, gst: num(l.it.gst), cost: num(l.it.cost) }));
  const cost = sum(lines, l => l.cost * l.qty);
  const sale = { no: 'INV' + t.replace(/-/g, '').slice(2) + '-' + String(n).padStart(3, '0'), date: t, ts: Date.now(), customerId: cust?.id || '', customerName: cust?.name || 'Walk-in', customerPhone: cust?.phone || '', lines, subtotal: c.sub, billDisc: c.bd, total: c.total, tax: Math.round(c.tax * 100) / 100, payments: c.pay, cost, profit: Math.round((c.total - c.tax - cost) * 100) / 100, source: 'pos', by: S.user.name };
  const b = writeBatch(db), sref = doc(scol('sales'));
  b.set(sref, sale);
  c.lines.forEach(l => stockOp(b, l.it, l.size, -l.qty));
  if (c.pay.due > 0) b.update(sdoc('customers', cust.id), { due: increment(c.pay.due) });
  await b.commit();
  A.posClear();
  modal('✅ Bill Saved — ' + sale.no, `<div class="text-center space-y-3"><div class="text-3xl font-bold text-indigo-700">${money(sale.total)}</div>
    <div class="flex flex-wrap gap-2 justify-center"><button class="${BP}" onclick="A.printSale('${sref.id}','thermal')">🖨 Thermal</button><button class="${BP}" onclick="A.printSale('${sref.id}','a4')">🖨 A4</button>
    ${sale.customerPhone ? `<a class="${BGR}" target="_blank" href="${wa(sale.customerPhone, `Thank you for shopping at ${S.settings.storeName}! Bill ${sale.no}: ${money(sale.total)}.`)}">WhatsApp</a>` : ''}<button class="${BG}" onclick="A.closeModal()">New Bill</button></div></div>`);
  setTimeout(() => { if ($('#modal')) A.printSale(sref.id, S.settings.invoiceFormat); }, 400);
});
function invoiceHTML(s, fmt) {
  const st = S.settings, th = fmt === 'thermal';
  return `<div class="inv inv-${th ? 'thermal' : 'a4'}"><div class="c"><b style="font-size:${th ? 14 : 20}px">${esc(st.storeName)}</b><br>${esc(st.tagline)}<br>${esc(st.address)}<br>${st.phone ? 'Ph: ' + esc(st.phone) : ''} ${st.gstin ? '<br>GSTIN: ' + esc(st.gstin) : ''}</div><hr>
  <div>Bill: <b>${esc(s.no)}</b><br>Date: ${fdt(s.ts)}<br>Customer: ${esc(s.customerName)} ${esc(s.customerPhone)}</div><hr>
  <table><thead><tr><th>Item</th><th class="c">Qty</th><th class="r">Rate</th><th class="r">Amt</th></tr></thead><tbody>${s.lines.map(l => `<tr><td>${esc(l.name)} (${sizeLabel(l.size)})${l.disc ? '<br><small>disc −' + money(l.disc) + '</small>' : ''}</td><td class="c">${l.qty}</td><td class="r">${num(l.price)}</td><td class="r">${(l.price * l.qty - num(l.disc)).toFixed(2)}</td></tr>`).join('')}</tbody></table><hr>
  <table><tr><td>Subtotal</td><td class="r">${money(s.subtotal)}</td></tr>${num(s.billDisc) ? `<tr><td>Discount</td><td class="r">− ${money(s.billDisc)}</td></tr>` : ''}${num(s.delivery) ? `<tr><td>Delivery</td><td class="r">${money(s.delivery)}</td></tr>` : ''}<tr><td colspan="2" style="font-size:${th ? 14 : 16}px"><b>TOTAL</b> <b style="float:right">${money(s.total)}</b></td></tr>
  <tr><td>GST included</td><td class="r">${money(s.tax)}</td></tr></table><hr>
  <div>Paid: ${['cash', 'upi', 'card'].filter(k => num(s.payments?.[k])).map(k => k.toUpperCase() + ' ' + money(s.payments[k])).join(', ') || '-'}${num(s.payments?.due) ? '<br><b>Due (বাকি): ' + money(s.payments.due) + '</b>' : ''}</div><hr>
  <div class="c">${esc(st.footer)}<br>Thank you! Visit again 🙏</div></div>`;
}
A.printSale = (id, fmt) => { const s = S.sales.find(x => x.id === id); if (!s) return toast('Bill not found yet, try again', 'err'); printHTML(invoiceHTML(s, fmt), fmt); };
A.recentBills = () => {
  const l = [...S.sales].sort((a, b) => b.ts - a.ts).slice(0, 25);
  modal('Recent Bills', `<div class="scroll-x"><table class="tbl"><thead><tr><th>Bill</th><th>Customer</th><th>Total</th><th></th></tr></thead><tbody>${l.map(s => `<tr><td>${esc(s.no)}<div class="text-xs text-slate-400">${fdt(s.ts)}</div></td><td>${esc(s.customerName)}</td><td>${money(s.total)}</td><td class="whitespace-nowrap"><button class="${BG}" onclick="A.printSale('${s.id}','thermal')">🖨 80mm</button> <button class="${BG}" onclick="A.printSale('${s.id}','a4')">A4</button></td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-slate-400 py-6">No bills yet</td></tr>'}</tbody></table></div>`, true);
};
A.custForm = fromPos => modal('New Customer', `<div class="space-y-3"><div><label class="${LBL}">Name *</label><input id="cu_n" class="${IN}"></div><div><label class="${LBL}">Phone</label><input id="cu_p" type="tel" class="${IN}"></div><div><label class="${LBL}">Address</label><input id="cu_a" class="${IN}"></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.custSave(${fromPos ? 1 : 0})">Save</button></div>`);
A.custSave = fromPos => run(async () => {
  const name = val('cu_n').trim(); if (!name) throw new Error('Name required');
  const r = await addDoc(scol('customers'), { name, phone: val('cu_p').trim(), address: val('cu_a').trim(), due: 0, createdAt: Date.now() });
  if (fromPos) S.pos.cust = r.id; closeModal(); toast('Customer added'); if (fromPos) setTimeout(() => $('#posCart') && ($('#posCart').innerHTML = posCartHTML()), 400);
});

/* ---- Sales Return / Exchange ---- */
A.retForm = () => modal('Sales Return / Exchange', `<div class="flex gap-2"><input id="rt_no" class="${IN}" placeholder="Invoice no. e.g. INV261213-001"><button class="${BP}" onclick="A.retFind()">Find</button></div><div id="retBody" class="mt-4"></div>`, true);
const returnedQty = (saleId, itemId, size) => sum(S.returns.filter(r => r.saleId === saleId), r => sum(r.lines.filter(l => l.itemId === itemId && l.size === size), l => l.qty));
A.retFind = () => {
  const no = val('rt_no').trim().toLowerCase(), s = S.sales.find(x => (x.no || '').toLowerCase() === no);
  if (!s) return $('#retBody').innerHTML = '<div class="text-red-600">Invoice not found</div>';
  $('#retBody').innerHTML = `<div class="font-semibold mb-2">${esc(s.no)} — ${esc(s.customerName)} — ${money(s.total)}</div><table class="tbl"><thead><tr><th>Item</th><th>Sold</th><th>Returnable</th><th>Return qty</th></tr></thead><tbody>${s.lines.map((l, i) => { const rem = l.qty - returnedQty(s.id, l.itemId, l.size); return `<tr><td>${esc(l.name)} (${sizeLabel(l.size)})</td><td>${l.qty}</td><td>${rem}</td><td><input id="rq_${i}" type="number" min="0" max="${rem}" value="0" class="${IN} w-20" ${rem <= 0 ? 'disabled' : ''}></td></tr>`; }).join('')}</tbody></table>
  <div class="grid grid-cols-2 gap-3 mt-3"><div><label class="${LBL}">Refund / Settlement Mode</label><select id="rt_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Adjust Due</option><option>Exchange Credit</option></select></div><div><label class="${LBL}">Note</label><input id="rt_note" class="${IN}"></div></div>
  <p class="text-xs text-slate-500 mt-1">For exchange: choose "Exchange Credit", then make a new bill and give the credit as bill discount.</p>
  <div class="text-right mt-3"><button class="${BP}" onclick="A.retSave('${s.id}')">Process Return</button></div>`;
};
A.retSave = sid => run(async () => {
  if (!can('canCreateBill')) throw new Error('No permission');
  const s = S.sales.find(x => x.id === sid), lines = []; let refund = 0, costBack = 0, taxPart = 0;
  s.lines.forEach((l, i) => { const q = Math.floor(num(val('rq_' + i))); if (q <= 0) return; const rem = l.qty - returnedQty(sid, l.itemId, l.size); if (q > rem) throw new Error('Return qty exceeds sold qty for ' + l.name); const amt = num(l.net) / l.qty * q; refund += amt; costBack += num(l.cost) * q; taxPart += amt * num(l.gst) / (100 + num(l.gst)); lines.push({ itemId: l.itemId, name: l.name, size: l.size, qty: q }); });
  if (!lines.length) throw new Error('Enter return quantity');
  refund = Math.round(refund); const mode = val('rt_m');
  if (mode === 'Adjust Due' && !s.customerId) throw new Error('Bill has no saved customer to adjust due');
  const b = writeBatch(db);
  b.set(doc(scol('returns')), { saleId: sid, saleNo: s.no, customerName: s.customerName, lines, refund, mode, note: val('rt_note'), profit: -Math.round((refund - taxPart - costBack) * 100) / 100, date: today(), ts: Date.now(), by: S.user.name });
  lines.forEach(l => { const it = S.items.find(x => x.id === l.itemId); if (it) stockOp(b, it, l.size, l.qty); });
  if (mode === 'Adjust Due') b.update(sdoc('customers', s.customerId), { due: increment(-refund) });
  await b.commit(); closeModal(); toast('Return processed. Refund ' + money(refund));
});

/* ===================== 12. ONLINE ORDERS ===================== */
const ORD_STATUS = ['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Failed/Returned', 'Cancelled'];
const stColor = s => ({ Pending: 'bg-amber-100 text-amber-700', Confirmed: 'bg-blue-100 text-blue-700', 'Out for Delivery': 'bg-sky-100 text-sky-700', Delivered: 'bg-emerald-100 text-emerald-700', 'Failed/Returned': 'bg-red-100 text-red-700', Cancelled: 'bg-slate-200 text-slate-600' }[s] || 'bg-slate-100');
const boys = () => S.users.filter(u => u.role === 'Delivery Boy' && u.active);
const boyName = id => S.users.find(u => u.id === id)?.name || '';
const priceMismatch = o => o.lines.some(l => { const it = S.items.find(i => i.id === l.itemId); return it && num(it.price) !== num(l.price); });
PAGES.orders = () => {
  const l = S.orders.filter(o => S.ordF === 'All' || o.status === S.ordF).sort((a, b) => b.ts - a.ts), mg = can('canManageOrders');
  const html = title('Online Orders', `<a class="${BGR}" target="_blank" href="https://wa.me/?text=${encodeURIComponent('Shop online: ' + storeLink())}">Share Store Link</a><button class="${BG}" onclick="A.copy('shop')">Copy Store Link</button>`) +
    `<div class="flex flex-wrap gap-1 mb-3">${['All', ...ORD_STATUS].map(s => `<button class="sz ${S.ordF === s ? 'sel' : ''} !py-1.5" onclick="A.ordF('${s}')">${s} (${s === 'All' ? S.orders.length : S.orders.filter(o => o.status === s).length})</button>`).join('')}</div>
    <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-3">${l.map(o => card(`<div class="flex justify-between items-start"><div><div class="font-bold">${esc(o.no)}</div><div class="text-xs text-slate-500">${fdt(o.ts)}</div></div><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div>
    <div class="mt-2 text-sm"><b>${esc(o.customer?.name)}</b> • <a class="text-indigo-600" href="tel:${esc(o.customer?.phone)}">${esc(o.customer?.phone)}</a><br><span class="text-slate-600">${o.type === 'pickup' ? '🏪 Store Pickup' : '🛵 ' + esc(o.customer?.address)}</span>${o.note ? `<br><i class="text-xs">“${esc(o.note)}”</i>` : ''}</div>
    <ul class="text-sm mt-2 list-disc pl-5">${o.lines.map(x => `<li>${esc(x.name)} (${sizeLabel(x.size)}) × ${x.qty} — ${money(x.price * x.qty)}</li>`).join('')}</ul>
    <div class="flex justify-between font-bold mt-2"><span>Total ${o.delivery ? '<small class="font-normal text-slate-500">(incl. delivery ' + money(o.delivery) + ')</small>' : ''}</span><span>${money(o.total)}</span></div>
    ${priceMismatch(o) ? '<div class="text-xs text-red-600 mt-1">⚠ Price differs from current catalog — verify before confirming</div>' : ''}
    ${o.assignedDeliveryBoyId ? `<div class="text-xs mt-1">🛵 ${esc(boyName(o.assignedDeliveryBoyId))}</div>` : ''}${o.status === 'Delivered' ? `<div class="text-xs mt-1 text-emerald-700">Collected ${money(o.collected)} (${esc(o.payMode)}) ${o.finalized ? '• stock & accounts updated' : '• finalizing…'}</div>` : ''}${o.deliveryNote ? `<div class="text-xs text-red-600">Note: ${esc(o.deliveryNote)}</div>` : ''}
    ${mg ? `<div class="mt-3 space-y-2">${o.type !== 'pickup' && ['Pending', 'Confirmed', 'Out for Delivery'].includes(o.status) ? `<select class="${IN}" onchange="A.assign('${o.id}',this.value)"><option value="">— Assign delivery boy —</option>${boys().map(b => `<option value="${b.id}" ${o.assignedDeliveryBoyId === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>` : ''}
    <div class="flex flex-wrap gap-1">${o.status === 'Pending' ? `<button class="${BP}" onclick="A.ordSt('${o.id}','Confirmed')">Confirm</button>` : ''}${o.status === 'Confirmed' && o.type !== 'pickup' ? `<button class="${BP}" onclick="A.ordSt('${o.id}','Out for Delivery')">Out for Delivery</button>` : ''}${['Confirmed', 'Out for Delivery'].includes(o.status) ? `<button class="${BGR}" onclick="A.delivered('${o.id}')">${o.type === 'pickup' ? 'Picked up' : 'Delivered'}</button>` : ''}${['Out for Delivery'].includes(o.status) ? `<button class="${BR}" onclick="A.ordSt('${o.id}','Failed/Returned')">Failed</button>` : ''}${['Pending', 'Confirmed'].includes(o.status) ? `<button class="${BR}" onclick="A.ordSt('${o.id}','Cancelled')">Cancel</button>` : ''}
    <a class="${BG}" target="_blank" href="${wa(o.customer?.phone, `Hi ${o.customer?.name}, your order ${o.no} from ${S.settings.storeName} is ${o.status}.`)}">💬</a></div></div>` : ''}`)).join('') || '<div class="text-slate-400 p-8">No orders</div>'}</div>`;
  return { html };
};
A.ordF = s => { S.ordF = s; renderPage(); };
A.ordSt = (id, st) => run(async () => { if (!can('canManageOrders')) throw new Error('No permission'); await updateDoc(sdoc('online_orders', id), { status: st, updatedAt: Date.now() }); toast('Order ' + st); });
A.assign = (id, bid) => run(async () => { await updateDoc(sdoc('online_orders', id), { assignedDeliveryBoyId: bid || null, updatedAt: Date.now() }); toast(bid ? 'Assigned to ' + boyName(bid) : 'Unassigned'); });
A.delivered = id => {
  const o = S.orders.find(x => x.id === id);
  modal('Mark ' + (o.type === 'pickup' ? 'Picked up' : 'Delivered') + ' — ' + esc(o.no), `<div class="space-y-3"><div class="text-sm">Order total: <b>${money(o.total)}</b></div><div><label class="${LBL}">Amount collected ₹</label><input id="dl_a" type="number" class="${IN}" value="${num(o.total)}"></div>
  <div><label class="${LBL}">Payment mode</label><select id="dl_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option><option value="Prepaid">Already paid online</option></select></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.deliveredSave('${id}')">Confirm</button></div>`);
};
A.deliveredSave = id => run(async () => {
  const m = val('dl_m');
  await updateDoc(sdoc('online_orders', id), { status: 'Delivered', collected: m === 'Prepaid' ? 0 : num(val('dl_a')), payMode: m, deliveredAt: Date.now(), deliveredDate: today(), needsFinalize: true, updatedAt: Date.now() });
  closeModal(); toast('Marked delivered');
});
const fin = new Set();
function autoFinalize() {
  if (!S.user || S.user.isDelivery || !S.loaded.items || !can('canManageOrders')) return;
  S.orders.forEach(o => { if (o.status === 'Delivered' && !o.finalized && !fin.has(o.id)) { fin.add(o.id); finalizeOrder(o).catch(e => { fin.delete(o.id); console.error(e); }); } });
}
async function finalizeOrder(o) {
  const ref = sdoc('online_orders', o.id), cur = await getDoc(ref);
  if (!cur.exists() || cur.data().finalized) return;
  const b = writeBatch(db); let cost = 0, tax = 0;
  const lines = o.lines.map(l => {
    const it = S.items.find(i => i.id === l.itemId) || {}; cost += num(it.cost) * l.qty; tax += l.price * l.qty * num(it.gst) / (100 + num(it.gst));
    if (it.id) stockOp(b, it, l.size, -l.qty);
    return { itemId: l.itemId, name: l.name, size: l.size, qty: l.qty, price: l.price, mrp: num(l.mrp), disc: 0, net: l.price * l.qty, gst: num(it.gst), cost: num(it.cost) };
  });
  const total = num(o.total), col = Math.min(total, num(o.collected)), pm = o.payMode;
  const pay = { cash: 0, upi: 0, card: 0, due: 0 };
  if (pm === 'Prepaid') pay.upi = total; else if (pm === 'Cash') pay.cash = col; else if (pm === 'UPI') pay.upi = col; else if (pm === 'Card') pay.card = col;
  pay.due = Math.max(0, total - pay.cash - pay.upi - pay.card);
  let custId = '';
  const ph = (o.customer?.phone || '').trim();
  const ex = S.customers.find(c => c.phone && c.phone === ph);
  if (ex) custId = ex.id; else if (pay.due > 0 || ph) { const cr = doc(scol('customers')); custId = cr.id; b.set(cr, { name: o.customer?.name || 'Online customer', phone: ph, address: o.customer?.address || '', due: 0, createdAt: Date.now() }); }
  if (pay.due > 0) b.update(sdoc('customers', custId), { due: increment(pay.due) });
  const sref = doc(scol('sales'));
  const date = o.deliveredDate || today();
  b.set(sref, { no: o.no, date, ts: o.deliveredAt || Date.now(), customerId: custId, customerName: o.customer?.name || '', customerPhone: ph, lines, subtotal: num(o.subtotal), billDisc: 0, delivery: num(o.delivery), total, tax: Math.round(tax * 100) / 100, payments: pay, cost, profit: Math.round((total - tax - cost) * 100) / 100, source: 'online', deliveryBoyId: o.assignedDeliveryBoyId || '', by: S.user.name });
  b.update(ref, { finalized: true, saleId: sref.id, needsFinalize: false });
  await b.commit(); toast('Order ' + o.no + ' → stock & accounts updated', 'info');
}

/* ===================== 13. DELIVERY BOYS (admin page) ===================== */
PAGES.delivery = () => {
  const t = today();
  const html = title('Delivery Boys', isOwner() ? `<button class="${BP}" onclick="A.userForm('','Delivery Boy')">+ Add Delivery Boy</button>` : '') + linksCard() +
    card(`<div class="scroll-x"><table class="tbl"><thead><tr><th>Name</th><th>Login</th><th>Status</th><th>Active</th><th>Delivered today</th><th>Cash collected today</th><th>UPI/Card today</th><th>Total delivered</th></tr></thead><tbody>${S.users.filter(u => u.role === 'Delivery Boy').map(u => {
      const os = S.orders.filter(o => o.assignedDeliveryBoyId === u.id), dt = os.filter(o => o.status === 'Delivered' && o.deliveredDate === t);
      return `<tr><td><b>${esc(u.name)}</b><div class="text-xs text-slate-500">${esc(u.phone)}</div></td><td>${esc(u.loginId)}</td><td><span class="chip ${u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200'}">${u.active ? 'Active' : 'Inactive'}</span></td>
      <td>${os.filter(o => o.status === 'Out for Delivery').length} out / ${os.filter(o => o.status === 'Confirmed').length} assigned</td><td>${dt.length}</td><td class="font-semibold">${money(sum(dt.filter(o => o.payMode === 'Cash'), o => o.collected))}</td><td>${money(sum(dt.filter(o => o.payMode === 'UPI' || o.payMode === 'Card'), o => o.collected))}</td><td>${os.filter(o => o.status === 'Delivered').length}</td></tr>`;
    }).join('') || '<tr><td colspan="8" class="text-center py-6 text-slate-400">No delivery boys yet</td></tr>'}</tbody></table></div>`);
  return { html };
};

/* ===================== 14. SUPPLIERS ===================== */
PAGES.suppliers = () => {
  const html = title('Suppliers (মহাজন)', can('canCreateEditStock') ? `<button class="${BP}" onclick="A.supForm()">+ Supplier</button>` : '') +
    card(`<div class="mb-2 text-sm">Total payable: <b class="text-red-600">${money(sum(S.suppliers, s => s.balance))}</b></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Supplier</th><th>Phone</th><th>Balance (we owe)</th><th></th></tr></thead><tbody>${S.suppliers.map(s => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.phone)}</td><td class="${num(s.balance) > 0 ? 'text-red-600 font-semibold' : ''}">${money(s.balance)}</td><td class="whitespace-nowrap"><button class="${BP}" onclick="A.purForm('${s.id}')">+ Purchase</button> <button class="${BG}" onclick="A.supPayForm('${s.id}')">Pay</button> <button class="${BG}" onclick="A.supLedger('${s.id}')">Ledger</button>${can('canDeleteRecords') ? ` <button class="${BR}" onclick="A.del('suppliers','${s.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center py-6 text-slate-400">No suppliers</td></tr>'}</tbody></table></div>`);
  return { html };
};
A.del = (col, id) => { if (!can('canDeleteRecords')) return toast('No permission', 'err'); if (confirm('Delete permanently?')) run(async () => { await deleteDoc(sdoc(col, id)); toast('Deleted'); }); };
A.supForm = () => modal('New Supplier', `<div class="space-y-3"><div><label class="${LBL}">Name *</label><input id="su_n" class="${IN}"></div><div><label class="${LBL}">Phone</label><input id="su_p" class="${IN}"></div><div><label class="${LBL}">Opening balance owed ₹</label><input id="su_b" type="number" class="${IN}" value="0"></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supSave()">Save</button></div>`);
A.supSave = () => run(async () => { const n = val('su_n').trim(); if (!n) throw new Error('Name required'); await addDoc(scol('suppliers'), { name: n, phone: val('su_p'), balance: num(val('su_b')), createdAt: Date.now() }); closeModal(); toast('Supplier added'); });
let purLines = [];
A.purForm = sid => {
  purLines = [{ itemId: '', size: 'M', qty: 1, cost: 0 }];
  modal('Purchase Bill', `<div id="purBody">${purHTML(sid)}</div>`, true);
};
function purHTML(sid) {
  const sp = S.suppliers.find(s => s.id === sid), tot = sum(purLines, l => l.qty * l.cost);
  return `<div class="font-semibold mb-2">Supplier: ${esc(sp.name)}</div><div class="space-y-2">${purLines.map((l, i) => `<div class="grid grid-cols-12 gap-1 items-center"><select class="${IN} col-span-5" onchange="A.purSet('${sid}',${i},'itemId',this.value)"><option value="">Select item</option>${S.items.map(it => `<option value="${it.id}" ${l.itemId === it.id ? 'selected' : ''}>${esc(it.name)} ${esc(it.color)}</option>`).join('')}</select>
  <select class="${IN} col-span-2" onchange="A.purSet('${sid}',${i},'size',this.value)">${SIZES.map(s => `<option value="${s}" ${l.size === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
  <input type="number" min="1" class="${IN} col-span-2" value="${l.qty}" onchange="A.purSet('${sid}',${i},'qty',this.value)"><input type="number" min="0" class="${IN} col-span-2" placeholder="cost" value="${l.cost || ''}" onchange="A.purSet('${sid}',${i},'cost',this.value)"><button class="text-red-500 col-span-1" onclick="A.purRm('${sid}',${i})">✕</button></div>`).join('')}</div>
  <button class="${BG} mt-2" onclick="A.purAdd('${sid}')">+ line</button>
  <div class="grid grid-cols-2 gap-3 mt-3"><div><label class="${LBL}">Paid now ₹</label><input id="pu_paid" type="number" class="${IN}" value="0"></div><div><label class="${LBL}">Mode</label><select id="pu_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div></div>
  <div class="flex justify-between items-center mt-4"><b>Bill total: ${money(tot)}</b><div class="flex gap-2"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.purSave('${sid}')">Save Purchase</button></div></div>`;
}
const keepPaid = () => { const p = val('pu_paid'), m = val('pu_m'); return () => { if ($('#pu_paid')) { $('#pu_paid').value = p; $('#pu_m').value = m; } }; };
A.purSet = (sid, i, k, v) => { const r = keepPaid(); purLines[i][k] = ['qty', 'cost'].includes(k) ? num(v) : v; if (k === 'itemId') { const it = S.items.find(x => x.id === v); if (it && can('canViewCostPrice')) purLines[i].cost = num(it.cost); } $('#purBody').innerHTML = purHTML(sid); r(); };
A.purAdd = sid => { const r = keepPaid(); purLines.push({ itemId: '', size: 'M', qty: 1, cost: 0 }); $('#purBody').innerHTML = purHTML(sid); r(); };
A.purRm = (sid, i) => { const r = keepPaid(); purLines.splice(i, 1); if (!purLines.length) purLines.push({ itemId: '', size: 'M', qty: 1, cost: 0 }); $('#purBody').innerHTML = purHTML(sid); r(); };
A.purSave = sid => run(async () => {
  const ls = purLines.filter(l => l.itemId && l.qty > 0); if (!ls.length) throw new Error('Add at least one item');
  const total = sum(ls, l => l.qty * l.cost), paid = Math.min(total, num(val('pu_paid'))), b = writeBatch(db);
  b.set(doc(scol('purchases')), { supplierId: sid, supplierName: S.suppliers.find(s => s.id === sid).name, lines: ls.map(l => ({ ...l, name: S.items.find(i => i.id === l.itemId)?.name })), total, paid, payMode: val('pu_m'), date: today(), ts: Date.now(), by: S.user.name });
  ls.forEach(l => { const it = S.items.find(i => i.id === l.itemId); stockOp(b, it, l.size, l.qty); if (l.cost > 0) b.update(sdoc('items', it.id), { cost: l.cost }); });
  b.update(sdoc('suppliers', sid), { balance: increment(total - paid) });
  await b.commit(); closeModal(); toast('Purchase saved, stock & cost updated');
});
A.supPayForm = sid => modal('Pay Supplier', `<div class="space-y-3"><div><label class="${LBL}">Amount ₹</label><input id="sp_a" type="number" class="${IN}"></div><div><label class="${LBL}">Mode</label><select id="sp_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.supPaySave('${sid}')">Save</button></div>`);
A.supPaySave = sid => run(async () => { const a = num(val('sp_a')); if (a <= 0) throw new Error('Enter amount'); const b = writeBatch(db); b.set(doc(scol('supplier_payments')), { supplierId: sid, amount: a, mode: val('sp_m'), date: today(), ts: Date.now() }); b.update(sdoc('suppliers', sid), { balance: increment(-a) }); await b.commit(); closeModal(); toast('Payment recorded'); });
A.supLedger = sid => {
  const cost = can('canViewCostPrice');
  const e = [...S.purchases.filter(p => p.supplierId === sid).map(p => ({ ts: p.ts, t: 'Purchase' + (cost ? ' (' + p.lines.map(l => `${esc(l.name)} ${l.size}×${l.qty}`).join(', ') + ')' : ''), dr: p.total, cr: p.paid })), ...S.supPays.filter(p => p.supplierId === sid).map(p => ({ ts: p.ts, t: 'Payment (' + p.mode + ')', dr: 0, cr: p.amount }))].sort((a, b) => a.ts - b.ts);
  modal('Supplier Ledger — ' + esc(S.suppliers.find(s => s.id === sid).name), `<div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Details</th><th>Bill</th><th>Paid</th></tr></thead><tbody>${e.map(x => `<tr><td>${fdt(x.ts)}</td><td>${x.t}</td><td>${money(x.dr)}</td><td>${money(x.cr)}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center py-4 text-slate-400">No entries</td></tr>'}</tbody></table></div>`, true);
};

/* ===================== 15. CUSTOMER DUE ===================== */
PAGES.due = () => {
  const q = S.dueQ.toLowerCase(), l = S.customers.filter(c => !q || (c.name + c.phone).toLowerCase().includes(q)).sort((a, b) => num(b.due) - num(a.due));
  const html = title('Customer Due (বাকি খাতা)', `<button class="${BP}" onclick="A.custForm(false)">+ Customer</button>`) +
    card(`<div class="flex flex-wrap items-center gap-3 mb-3"><input class="${IN} md:w-72" placeholder="Search customer" value="${esc(S.dueQ)}" oninput="A.dueQ(this.value)"><div class="text-sm">Total due: <b class="text-red-600">${money(sum(S.customers, c => c.due))}</b></div></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Customer</th><th>Phone</th><th>Due (বাকি)</th><th></th></tr></thead><tbody id="dueBody">${dueRows(l)}</tbody></table></div>`);
  return { html };
};
function dueRows(l) {
  return l.map(c => `<tr><td><b>${esc(c.name)}</b><div class="text-xs text-slate-500">${esc(c.address)}</div></td><td>${esc(c.phone)}</td><td class="${num(c.due) > 0 ? 'text-red-600 font-bold' : ''}">${money(c.due)}</td><td class="whitespace-nowrap">${can('canCollectDue') && num(c.due) > 0 ? `<button class="${BGR}" onclick="A.collectForm('${c.id}')">Collect</button> ` : ''}${num(c.due) > 0 && c.phone ? `<a class="${BG}" target="_blank" href="${wa(c.phone, `Dear ${c.name}, your pending due at ${S.settings.storeName} is ${money(c.due)}. Kindly pay at your earliest. Thank you.`)}">💬 Remind</a> ` : ''}<button class="${BG}" onclick="A.custHist('${c.id}')">History</button>${can('canDeleteRecords') ? ` <button class="${BR}" onclick="A.del('customers','${c.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-slate-400 py-6">No customers</td></tr>';
}
A.dueQ = v => { S.dueQ = v; const q = v.toLowerCase(); $('#dueBody').innerHTML = dueRows(S.customers.filter(c => !q || (c.name + c.phone).toLowerCase().includes(q)).sort((a, b) => num(b.due) - num(a.due))); };
A.collectForm = id => { const c = S.customers.find(x => x.id === id); modal('Collect Due — ' + esc(c.name), `<div class="space-y-3"><div class="text-sm">Pending: <b class="text-red-600">${money(c.due)}</b></div><div><label class="${LBL}">Amount ₹ (partial or full)</label><input id="cd_a" type="number" class="${IN}" value="${num(c.due)}"></div><div><label class="${LBL}">Mode</label><select id="cd_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.collectSave('${id}')">Collect</button></div>`); };
A.collectSave = id => run(async () => {
  if (!can('canCollectDue')) throw new Error('No permission'); const c = S.customers.find(x => x.id === id), a = num(val('cd_a'));
  if (a <= 0 || a > num(c.due)) throw new Error('Amount must be between 1 and ' + c.due);
  const b = writeBatch(db); b.set(doc(scol('dues_payments')), { customerId: id, name: c.name, amount: a, mode: val('cd_m'), date: today(), ts: Date.now(), by: S.user.name }); b.update(sdoc('customers', id), { due: increment(-a) }); await b.commit(); closeModal(); toast('Collected ' + money(a));
});
A.custHist = id => {
  const c = S.customers.find(x => x.id === id);
  const e = [...S.sales.filter(s => s.customerId === id).map(s => ({ ts: s.ts, t: 'Bill ' + s.no + ' (' + money(s.total) + ')', due: num(s.payments?.due), paid: 0 })), ...S.duePays.filter(p => p.customerId === id).map(p => ({ ts: p.ts, t: 'Payment received (' + p.mode + ')', due: 0, paid: p.amount }))].sort((a, b) => b.ts - a.ts);
  modal('History — ' + esc(c.name), `<div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Details</th><th>Due added</th><th>Paid</th></tr></thead><tbody>${e.map(x => `<tr><td>${fdt(x.ts)}</td><td>${esc(x.t)}</td><td class="text-red-600">${x.due ? money(x.due) : ''}</td><td class="text-emerald-600">${x.paid ? money(x.paid) : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="text-center py-4 text-slate-400">No history</td></tr>'}</tbody></table></div>`, true);
};

/* ===================== 16. EXPENSES & CASHBOOK ===================== */
const cashDay = d => ({
  inn: sum(S.sales.filter(s => s.date === d), s => s.payments?.cash) + sum(S.duePays.filter(p => p.date === d && p.mode === 'Cash'), p => p.amount),
  out: sum(S.expenses.filter(e => e.date === d && e.mode === 'Cash'), e => e.amount) + sum(S.supPays.filter(p => p.date === d && p.mode === 'Cash'), p => p.amount) + sum(S.purchases.filter(p => p.date === d && p.payMode === 'Cash'), p => p.paid) + sum(S.returns.filter(r => r.date === d && r.mode === 'Cash'), r => r.refund)
});
function openingCash(d, depth = 0) { if (S.cash[d] !== undefined) return num(S.cash[d].opening); if (depth > 45) return 0; const p = addDays(d, -1), c = cashDay(p); return openingCash(p, depth + 1) + c.inn - c.out; }
PAGES.expenses = () => {
  const tabs = `<div class="flex gap-2 mb-3"><button class="sz ${S.expTab === 'exp' ? 'sel' : ''} !py-2 !px-4" onclick="A.expTab('exp')">Expenses</button><button class="sz ${S.expTab === 'cash' ? 'sel' : ''} !py-2 !px-4" onclick="A.expTab('cash')">Daily Cashbook</button></div>`;
  if (S.expTab === 'cash') {
    const d = S.cashDate, c = cashDay(d), op = openingCash(d), s = S.sales.filter(x => x.date === d);
    return {
      html: title('Daily Cashbook') + tabs + card(`<div class="flex flex-wrap gap-2 items-end mb-4"><div><label class="${LBL}">Date</label><input type="date" class="${IN}" value="${d}" onchange="A.cashDate(this.value)"></div>${can('canManageExpenses') ? `<button class="${BG}" onclick="A.openingForm()">Set Opening Cash</button>` : ''}</div>
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3">${stat('Opening Cash', money(op))}${stat('Cash Sales', money(sum(s, x => x.payments?.cash)), 'text-emerald-600')}${stat('Due Collected (cash)', money(sum(S.duePays.filter(p => p.date === d && p.mode === 'Cash'), p => p.amount)), 'text-emerald-600')}
    ${stat('Cash Expenses', money(sum(S.expenses.filter(e => e.date === d && e.mode === 'Cash'), e => e.amount)), 'text-red-600')}${stat('Supplier / Refund cash out', money(c.out - sum(S.expenses.filter(e => e.date === d && e.mode === 'Cash'), e => e.amount)), 'text-red-600')}${stat('Closing Cash', money(op + c.inn - c.out), 'text-indigo-700')}</div>`)
    };
  }
  const l = [...S.expenses].sort((a, b) => b.ts - a.ts).slice(0, 200);
  return {
    html: title('Daily Shop Expenses', can('canManageExpenses') ? `<button class="${BP}" onclick="A.expForm()">+ Expense</button>` : '') + tabs +
      card(`<div class="text-sm mb-2">Today: <b>${money(sum(S.expenses.filter(e => e.date === today()), e => e.amount))}</b></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Mode</th><th>Amount</th><th></th></tr></thead><tbody>${l.map(e => `<tr><td>${esc(e.date)}</td><td>${esc(e.title)}</td><td>${esc(e.category)}</td><td>${esc(e.mode)}</td><td class="font-semibold">${money(e.amount)}</td><td>${can('canDeleteRecords') ? `<button class="${BR}" onclick="A.del('expenses','${e.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="text-center py-6 text-slate-400">No expenses</td></tr>'}</tbody></table></div>`)
  };
};
A.expTab = t => { S.expTab = t; renderPage(); };
A.cashDate = d => { S.cashDate = d || today(); renderPage(); };
A.expForm = () => modal('Add Expense', `<div class="space-y-3"><div><label class="${LBL}">Title *</label><input id="ex_t" class="${IN}" placeholder="Tea, electricity, rent, packing..."></div><div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Amount ₹ *</label><input id="ex_a" type="number" class="${IN}"></div><div><label class="${LBL}">Mode</label><select id="ex_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option></select></div><div><label class="${LBL}">Category</label><select id="ex_c" class="${IN}"><option>Rent</option><option>Salary</option><option>Electricity</option><option>Transport</option><option>Packing</option><option>Food/Tea</option><option>Other</option></select></div><div><label class="${LBL}">Date</label><input id="ex_d" type="date" class="${IN}" value="${today()}"></div></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.expSave()">Save</button></div>`);
A.expSave = () => run(async () => { if (!can('canManageExpenses')) throw new Error('No permission'); const a = num(val('ex_a')); if (!val('ex_t').trim() || a <= 0) throw new Error('Title and amount required'); await addDoc(scol('expenses'), { title: val('ex_t').trim(), amount: a, mode: val('ex_m'), category: val('ex_c'), date: val('ex_d') || today(), ts: Date.now(), by: S.user.name }); closeModal(); toast('Expense saved'); });
A.openingForm = () => modal('Opening Cash — ' + S.cashDate, `<label class="${LBL}">Opening cash ₹</label><input id="oc" type="number" class="${IN}" value="${openingCash(S.cashDate)}"><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.openingSave()">Save</button></div>`);
A.openingSave = () => run(async () => { await setDoc(sdoc('cash', S.cashDate), { opening: num(val('oc')) }); closeModal(); toast('Saved'); });

/* ===================== 17. REPORTS ===================== */
function reportData() {
  const { tab, from, to } = S.rep, inR = d => d >= from && d <= to, prof = can('canViewProfit');
  if (tab === 'sales') { const l = S.sales.filter(s => inR(s.date)).sort((a, b) => a.ts - b.ts); return { head: ['Date', 'Bill', 'Customer', 'Source', 'Total', 'Cash', 'UPI', 'Card', 'Due', ...(prof ? ['Profit'] : [])], rows: l.map(s => [s.date, s.no, s.customerName, s.source, num(s.total), num(s.payments?.cash), num(s.payments?.upi), num(s.payments?.card), num(s.payments?.due), ...(prof ? [num(s.profit)] : [])]), foot: ['', '', '', 'TOTAL', sum(l, s => s.total), sum(l, s => s.payments?.cash), sum(l, s => s.payments?.upi), sum(l, s => s.payments?.card), sum(l, s => s.payments?.due), ...(prof ? [sum(l, s => s.profit)] : [])] }; }
  if (tab === 'pl') { const sl = S.sales.filter(s => inR(s.date)), rt = S.returns.filter(r => inR(r.date)), ex = S.expenses.filter(e => inR(e.date)); const rev = sum(sl, s => s.total) - sum(rt, r => r.refund), gp = sum(sl, s => s.profit) + sum(rt, r => r.profit), exp = sum(ex, e => e.amount); return { head: ['Particular', 'Amount ₹'], rows: [['Gross Sales', sum(sl, s => s.total)], ['Less: Returns/Refunds', -sum(rt, r => r.refund)], ['Net Revenue', rev], ['Cost of goods + tax adj. (Revenue − Gross Profit)', rev - gp], ['Gross Profit (excl. GST)', gp], ['Expenses', -exp]], foot: ['NET PROFIT', gp - exp] }; }
  if (tab === 'stock') { const l = S.items.map(i => [i.name, i.sku, stockOf(i), num(i.cost), stockOf(i) * num(i.cost), stockOf(i) * num(i.price)]); return { head: ['Item', 'SKU', 'Stock', 'Cost', 'Value @Cost', 'Value @Price'], rows: l, foot: ['TOTAL', '', sum(l, r => r[2]), '', sum(l, r => r[4]), sum(l, r => r[5])] }; }
  if (tab === 'exp') { const l = S.expenses.filter(e => inR(e.date)).sort((a, b) => a.ts - b.ts); return { head: ['Date', 'Title', 'Category', 'Mode', 'Amount'], rows: l.map(e => [e.date, e.title, e.category, e.mode, num(e.amount)]), foot: ['', '', '', 'TOTAL', sum(l, e => e.amount)] }; }
  const l = S.orders.filter(o => o.status === 'Delivered' && inR(o.deliveredDate || '')).sort((a, b) => a.deliveredAt - b.deliveredAt);
  return { head: ['Date', 'Order', 'Delivery Boy', 'Customer', 'Mode', 'Order Total', 'Collected'], rows: l.map(o => [o.deliveredDate, o.no, boyName(o.assignedDeliveryBoyId) || '-', o.customer?.name, o.payMode, num(o.total), num(o.collected)]), foot: ['', '', '', '', 'TOTAL', sum(l, o => o.total), sum(l, o => o.collected)] };
}
PAGES.reports = () => {
  const tabs = [['sales', 'Sales', true], ['pl', 'Profit & Loss', can('canViewProfit')], ['stock', 'Stock Valuation', can('canViewCostPrice')], ['exp', 'Expenses', true], ['del', 'Delivery Collection', true]].filter(t => t[2]);
  if (!tabs.find(t => t[0] === S.rep.tab)) S.rep.tab = 'sales';
  const r = reportData(), noRange = S.rep.tab === 'stock';
  const f = v => typeof v === 'number' ? (Math.abs(v) < 1e9 ? v.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : v) : esc(v);
  const html = title('Reports', `${can('canExportData') ? `<button class="${BG}" onclick="A.repCsv()">⬇ CSV / Excel</button>` : ''}<button class="${BG}" onclick="A.repPrint()">🖨 PDF / Print</button>`) +
    card(`<div class="flex flex-wrap gap-1 mb-3">${tabs.map(t => `<button class="sz ${S.rep.tab === t[0] ? 'sel' : ''} !py-1.5" onclick="A.repTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
    ${noRange ? '' : `<div class="flex flex-wrap gap-2 mb-3 items-end"><div><label class="${LBL}">From</label><input type="date" class="${IN}" value="${S.rep.from}" onchange="A.repRange('from',this.value)"></div><div><label class="${LBL}">To</label><input type="date" class="${IN}" value="${S.rep.to}" onchange="A.repRange('to',this.value)"></div></div>`}
    <div class="scroll-x"><table class="tbl"><thead><tr>${r.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map(c => `<td>${f(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.head.length}" class="text-center py-6 text-slate-400">No data</td></tr>`}</tbody><tfoot><tr class="font-bold bg-slate-50">${r.foot.map(c => `<td class="px-2.5 py-2">${f(c)}</td>`).join('')}</tr></tfoot></table></div>`);
  return { html };
};
A.repTab = t => { S.rep.tab = t; renderPage(); };
A.repRange = (k, v) => { S.rep[k] = v; renderPage(); };
A.repCsv = () => { if (!can('canExportData')) return toast('No export permission', 'err'); const r = reportData(); csvDownload('report-' + S.rep.tab + '-' + today(), r.head, [...r.rows, r.foot]); };
A.repPrint = () => { const r = reportData(); printHTML(`<div class="inv inv-a4"><h2>${esc(S.settings.storeName)} — ${esc(S.rep.tab.toUpperCase())} report</h2><div>${S.rep.from} to ${S.rep.to}</div><table><thead><tr>${r.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}<tr>${r.foot.map(c => `<th>${esc(c)}</th>`).join('')}</tr></tbody></table></div>`, 'a4'); };

/* ===================== 18. USERS & PERMISSIONS ===================== */
PAGES.users = () => {
  const o = isOwner(), l = S.users.filter(u => S.userF === 'all' || u.role === S.userF);
  const html = title('Users & Permissions', o ? `<button class="${BP}" onclick="A.userForm()">+ Add User</button>` : '') + (o ? '' : '<div class="text-sm text-amber-600 mb-2">View only — only the owner can change users.</div>') +
    card(`<div class="flex gap-1 mb-3">${['all', ...ROLES].map(r => `<button class="sz ${S.userF === r ? 'sel' : ''}" onclick="A.userF('${r}')">${r === 'all' ? 'All' : r}</button>`).join('')}</div><div class="scroll-x"><table class="tbl"><thead><tr><th>Name</th><th>Login ID</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${l.map(u => `<tr><td><b>${esc(u.name)}</b><div class="text-xs text-slate-500">${esc(u.phone)}</div></td><td>${esc(u.loginId)}</td><td>${esc(u.role)}</td><td><span class="chip ${u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">${u.active ? 'Active' : 'Inactive'}</span></td>
    <td class="whitespace-nowrap">${o ? `<button class="${BG}" onclick="A.userForm('${u.id}')">Edit</button> <button class="${BG}" onclick="A.userToggle('${u.id}')">${u.active ? 'Deactivate' : 'Activate'}</button> <button class="${BG}" onclick="A.pwForm('${u.id}')">Reset PW</button> <button class="${BR}" onclick="A.userDel('${u.id}')">🗑</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center py-6 text-slate-400">No users</td></tr>'}</tbody></table></div>`);
  return { html };
};
A.userF = r => { S.userF = r; renderPage(); };
const permBox = (list, p) => list.map(([k, l]) => `<label class="flex items-center gap-2 text-sm py-0.5"><input type="checkbox" id="pm_${k}" ${p[k] ? 'checked' : ''}> ${l}</label>`).join('');
A.userForm = (id, role) => {
  if (!isOwner()) return toast('Owner only', 'err');
  const u = id ? S.users.find(x => x.id === id) : { name: '', loginId: '', phone: '', role: role || 'Staff', active: true, permissions: preset(role || 'Staff') };
  modal(id ? 'Edit User' : 'Add User', `<div class="grid grid-cols-2 gap-3"><div class="col-span-2"><label class="${LBL}">Full Name *</label><input id="u_n" class="${IN}" value="${esc(u.name)}"></div>
  <div><label class="${LBL}">Login ID / Phone *</label><input id="u_l" class="${IN}" value="${esc(u.loginId)}" ${id ? 'disabled' : ''} placeholder="e.g. rahul or 98xxxxxx"></div><div><label class="${LBL}">Phone</label><input id="u_p" class="${IN}" value="${esc(u.phone)}"></div>
  ${id ? '' : `<div><label class="${LBL}">Password * (min 6)</label><input id="u_pw" type="text" class="${IN}"></div>`}
  <div><label class="${LBL}">Role</label><select id="u_r" class="${IN}" onchange="A.applyPreset(this.value)">${ROLES.map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
  <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="u_a" type="checkbox" ${u.active ? 'checked' : ''}> Active</label></div></div>
  <div id="permBox" class="mt-4 grid md:grid-cols-3 gap-4 text-sm"><div><div class="font-bold mb-1">👁 Can see</div>${permBox(VIEW_PERMS, u.permissions)}</div><div><div class="font-bold mb-1">🔒 Sensitive data</div>${permBox(SEE_PERMS, u.permissions)}</div><div><div class="font-bold mb-1">✍ Can do</div>${permBox(DO_PERMS, u.permissions)}</div></div>
  <p class="text-xs text-slate-500 mt-2">Delivery Boy role is always limited to their own assigned orders (no cost, profit, stock, supplier or expense access).</p>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.userSave('${id || ''}')">Save</button></div>`, true);
};
A.applyPreset = r => { const p = preset(r); ALL_KEYS.forEach(k => { const e = $('#pm_' + k); if (e) e.checked = !!p[k]; }); };
async function createAuthAccount(loginId, ver, pw) {
  let sec; try { sec = getApp('secondary'); } catch (e) { sec = initializeApp(firebaseConfig, 'secondary'); }
  const a = getAuth(sec), cred = await createUserWithEmailAndPassword(a, `${loginId}.${ver}@${STAFF_DOMAIN}`, pw);
  await signOut(a); return cred.user.uid;
}
A.userSave = id => run(async () => {
  if (!isOwner()) throw new Error('Owner only');
  const name = val('u_n').trim(); if (!name) throw new Error('Name required');
  const permissions = {}; ALL_KEYS.forEach(k => permissions[k] = chk('pm_' + k));
  const d = { name, phone: val('u_p').trim(), role: val('u_r'), active: chk('u_a'), permissions };
  if (id) {
    const u = S.users.find(x => x.id === id), b = writeBatch(db);
    b.update(sdoc('users', id), d); b.update(doc(db, 'login_index', u.loginId), { active: d.active }); await b.commit();
  } else {
    const lid = val('u_l').trim().toLowerCase().replace(/[^a-z0-9._-]/g, ''), pw = val('u_pw');
    if (!lid) throw new Error('Login ID required (letters, numbers, . _ -)'); if (pw.length < 6) throw new Error('Password must be at least 6 characters');
    if ((await getDoc(doc(db, 'login_index', lid))).exists()) throw new Error('Login ID already exists');
    const authUid = await createAuthAccount(lid, 1, pw), uref = doc(scol('users')), b = writeBatch(db);
    b.set(uref, { ...d, loginId: lid, authUid, ver: 1, createdAt: Date.now() }); b.set(doc(db, 'uid_map', authUid), { userId: uref.id, storeId: SID }); b.set(doc(db, 'login_index', lid), { userId: uref.id, storeId: SID, ver: 1, active: d.active });
    await b.commit();
  }
  closeModal(); toast('User saved');
});
A.userToggle = id => run(async () => { const u = S.users.find(x => x.id === id), b = writeBatch(db); b.update(sdoc('users', id), { active: !u.active }); b.update(doc(db, 'login_index', u.loginId), { active: !u.active }); await b.commit(); toast(u.active ? 'Deactivated' : 'Activated'); });
A.pwForm = id => modal('Reset Password', `<label class="${LBL}">New password (min 6)</label><input id="np" class="${IN}"><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.pwSave('${id}')">Reset</button></div>`);
A.pwSave = id => run(async () => {
  const pw = val('np'); if (pw.length < 6) throw new Error('Min 6 characters');
  const u = S.users.find(x => x.id === id), ver = num(u.ver) + 1, authUid = await createAuthAccount(u.loginId, ver, pw), b = writeBatch(db);
  b.set(doc(db, 'uid_map', authUid), { userId: id, storeId: SID }); b.delete(doc(db, 'uid_map', u.authUid)); b.update(sdoc('users', id), { authUid, ver }); b.update(doc(db, 'login_index', u.loginId), { ver });
  await b.commit(); closeModal(); toast('Password reset. Old password no longer works.');
});
A.userDel = id => { if (!confirm('Delete this user? They will lose access immediately.')) return; run(async () => { const u = S.users.find(x => x.id === id), b = writeBatch(db); b.delete(sdoc('users', id)); b.delete(doc(db, 'uid_map', u.authUid)); b.delete(doc(db, 'login_index', u.loginId)); await b.commit(); toast('User deleted'); }); };

/* ===================== 19. STORE SETTINGS & BACKUP ===================== */
PAGES.settings = () => {
  const s = S.settings, f = (id, l, v, t = 'text') => `<div><label class="${LBL}">${l}</label><input id="${id}" type="${t}" class="${IN}" value="${esc(v)}"></div>`;
  return {
    html: title('Store Settings & Client Handover') + linksCard() + licenseCard() + card(`<div class="grid md:grid-cols-2 gap-3">
    ${f('s_name', 'Store Name', s.storeName)}${f('s_tag', 'Tagline', s.tagline)}${f('s_addr', 'Address', s.address)}${f('s_ph', 'Phone', s.phone)}${f('s_em', 'Email', s.email)}${f('s_gst', 'GSTIN / License No.', s.gstin)}
    ${f('s_dc', 'Online Delivery Charge ₹', s.deliveryCharge, 'number')}${f('s_fd', 'Free Delivery above ₹ (0 = never)', s.freeDelivery, 'number')}${f('s_wa', 'WhatsApp number for orders (with country code)', s.whatsapp)}${f('s_ls', 'Low-stock alert threshold', s.lowStock, 'number')}
    <div><label class="${LBL}">Default invoice format</label><select id="s_fmt" class="${IN}"><option value="thermal" ${s.invoiceFormat === 'thermal' ? 'selected' : ''}>Thermal 80mm</option><option value="a4" ${s.invoiceFormat === 'a4' ? 'selected' : ''}>A4</option></select></div>
    <div class="flex items-end"><label class="flex items-center gap-2 text-sm font-semibold"><input id="s_pk" type="checkbox" ${s.pickup ? 'checked' : ''}> Allow Store Pickup</label></div>
    <div class="md:col-span-2"><label class="${LBL}">Invoice Footer / Exchange Policy</label><textarea id="s_ft" rows="2" class="${IN}">${esc(s.footer)}</textarea></div></div>
    <div class="mt-4 flex justify-end"><button class="${BP}" onclick="A.setSave()">Save Settings</button></div>`, 'mb-4') +
      card(`<div class="font-semibold mb-2">💾 Data Backup / Export</div><div class="flex flex-wrap gap-2"><button class="${BG}" onclick="A.backupJson()">⬇ Full Backup (JSON)</button><button class="${BG}" onclick="A.backupCsv('items')">Items CSV</button><button class="${BG}" onclick="A.backupCsv('sales')">Sales CSV</button><button class="${BG}" onclick="A.backupCsv('customers')">Customers CSV</button><button class="${BG}" onclick="A.backupCsv('expenses')">Expenses CSV</button></div><p class="text-xs text-slate-500 mt-2">Take a backup regularly and keep it safe (Google Drive / pen drive).</p>`)
  };
};
A.setSave = () => run(async () => {
  const d = { storeName: val('s_name').trim() || 'My Garment Store', tagline: val('s_tag'), address: val('s_addr'), phone: val('s_ph'), email: val('s_em'), gstin: val('s_gst'), deliveryCharge: num(val('s_dc')), freeDelivery: num(val('s_fd')), whatsapp: val('s_wa').replace(/\D/g, ''), lowStock: num(val('s_ls')) || 5, invoiceFormat: val('s_fmt'), pickup: chk('s_pk'), footer: val('s_ft') };
  await setDoc(sdoc('meta', 'settings'), d);
  await setDoc(sdoc('store_public', 'settings'), { storeName: d.storeName, tagline: d.tagline, address: d.address, phone: d.phone, deliveryCharge: d.deliveryCharge, freeDelivery: d.freeDelivery, pickup: d.pickup, whatsapp: d.whatsapp });
  toast('Settings saved & store updated');
});
const COLS = ['items', 'customers', 'suppliers', 'sales', 'returns', 'purchases', 'expenses', 'online_orders', 'dues_payments', 'supplier_payments', 'cash', 'stock_log', 'users'];
A.backupJson = () => run(async () => {
  const out = { exportedAt: new Date().toISOString(), settings: S.settings };
  for (const c of COLS) out[c] = (await getDocs(scol(c))).docs.map(d => ({ _id: d.id, ...d.data() }));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })); a.download = 'store-backup-' + today() + '.json'; a.click(); toast('Backup downloaded');
});
A.backupCsv = k => {
  const rows = S[k] || []; if (!rows.length) return toast('No data', 'err');
  const keys = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(x => x !== 'photo');
  csvDownload(k + '-' + today(), keys, rows.map(r => keys.map(x => typeof r[x] === 'object' && r[x] !== null ? JSON.stringify(r[x]) : r[x])));
};
A.closeModal = closeModal;

/* ===================== 20. DELIVERY BOY PORTAL ===================== */
function renderDelivery() {
  const t = today(), all = [...S.orders].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const active = all.filter(o => ['Confirmed', 'Out for Delivery', 'Pending'].includes(o.status)), done = all.filter(o => !['Confirmed', 'Out for Delivery', 'Pending'].includes(o.status));
  const dt = all.filter(o => o.status === 'Delivered' && o.deliveredDate === t);
  const maps = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a || '');
  const oc = o => `<div class="bg-white rounded-2xl shadow p-4"><div class="flex justify-between"><b>${esc(o.no)}</b><span class="chip ${stColor(o.status)}">${esc(o.status)}</span></div>
    <div class="mt-2"><div class="font-semibold">${esc(o.customer?.name)}</div><div class="text-sm text-slate-600">${esc(o.customer?.address)}</div></div>
    <ul class="text-sm mt-2 list-disc pl-5">${o.lines.map(x => `<li>${esc(x.name)} (${sizeLabel(x.size)}) × ${x.qty}</li>`).join('')}</ul>
    <div class="mt-2 text-sm">Collect: <b class="text-lg text-indigo-700">${o.payMode === 'Prepaid' ? '₹0 (prepaid)' : money(o.total)}</b> <span class="text-slate-500">(COD)</span></div>
    ${o.note ? `<div class="text-xs italic mt-1">“${esc(o.note)}”</div>` : ''}
    <div class="grid grid-cols-2 gap-2 mt-3"><a class="${BP} text-center py-3" href="tel:${esc(o.customer?.phone)}">📞 Call</a><a class="${BG} text-center py-3" target="_blank" href="${maps(o.customer?.address)}">📍 Map</a></div>
    ${o.status === 'Confirmed' || o.status === 'Pending' ? `<button class="${BP} w-full mt-2 py-3" onclick="A.dStart('${o.id}')">🛵 Start / Out for Delivery</button>` : ''}
    ${o.status === 'Out for Delivery' ? `<div class="grid grid-cols-2 gap-2 mt-2"><button class="${BGR} py-3" onclick="A.dDone('${o.id}')">✔ Delivered</button><button class="${BR} py-3" onclick="A.dFail('${o.id}')">✖ Failed / Return</button></div>` : ''}
    ${o.status === 'Delivered' ? `<div class="text-sm text-emerald-700 mt-2">Collected ${money(o.collected)} (${esc(o.payMode)})</div>` : ''}${o.deliveryNote ? `<div class="text-sm text-red-600 mt-1">${esc(o.deliveryNote)}</div>` : ''}</div>`;
  $('#app').innerHTML = `<div class="min-h-screen bg-slate-100 pb-10"><header class="bg-indigo-700 text-white px-4 py-3 flex justify-between items-center sticky top-0 z-30"><div><div class="font-bold">🛵 ${esc(S.user.name)}</div><div class="text-xs opacity-80">${esc(S.settings.storeName)} • Delivery</div></div><button class="${BTN} bg-white/20" onclick="A.logout()">Logout</button></header>
  <div class="p-3 max-w-xl mx-auto space-y-3"><div class="grid grid-cols-3 gap-2 text-center"><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-xl font-bold text-sky-600">${active.length}</div><div class="text-xs text-slate-500">Pending</div></div><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-xl font-bold text-emerald-600">${dt.length}</div><div class="text-xs text-slate-500">Delivered today</div></div><div class="bg-white rounded-xl p-3 shadow-sm"><div class="text-lg font-bold text-indigo-700">${money(sum(dt.filter(o => o.payMode === 'Cash'), o => o.collected))}</div><div class="text-xs text-slate-500">Cash today</div></div></div>
  <h3 class="font-bold pt-2">Active Orders</h3>${active.map(oc).join('') || '<div class="text-center text-slate-400 py-6">No active orders</div>'}<h3 class="font-bold pt-2">History</h3>${done.slice(0, 30).map(oc).join('') || '<div class="text-center text-slate-400">—</div>'}</div></div>`;
}
A.dStart = id => run(async () => { await updateDoc(sdoc('online_orders', id), { status: 'Out for Delivery', updatedAt: Date.now() }); toast('Marked out for delivery'); });
A.dDone = id => { const o = S.orders.find(x => x.id === id); modal('Delivered — ' + esc(o.no), `<div class="space-y-3"><div><label class="${LBL}">Amount collected ₹</label><input id="dd_a" type="number" class="${IN}" value="${num(o.total)}"></div><div><label class="${LBL}">Payment mode</label><select id="dd_m" class="${IN}"><option>Cash</option><option>UPI</option><option>Card</option><option value="Prepaid">Already paid (₹0)</option></select></div></div><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BGR}" onclick="A.dDoneSave('${id}')">Confirm</button></div>`); };
A.dDoneSave = id => run(async () => { const m = val('dd_m'); await updateDoc(sdoc('online_orders', id), { status: 'Delivered', collected: m === 'Prepaid' ? 0 : num(val('dd_a')), payMode: m, deliveredAt: Date.now(), deliveredDate: today(), needsFinalize: true, updatedAt: Date.now() }); closeModal(); toast('Delivery recorded'); });
A.dFail = id => modal('Failed / Returned', `<label class="${LBL}">Reason</label><textarea id="df_n" rows="3" class="${IN}" placeholder="Customer not reachable, refused, wrong address..."></textarea><div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BR}" onclick="A.dFailSave('${id}')">Confirm</button></div>`);
A.dFailSave = id => run(async () => { await updateDoc(sdoc('online_orders', id), { status: 'Failed/Returned', deliveryNote: val('df_n'), updatedAt: Date.now() }); closeModal(); toast('Marked failed/returned'); });

/* ===================== 21. CUSTOMER STOREFRONT ===================== */
const SH = { items: [], st: { storeName: 'Online Store', deliveryCharge: 50, freeDelivery: 0, pickup: true, whatsapp: '' }, cat: '', q: '', sel: {}, cart: [], blocked: null, subs: [] };
try { SH.cart = JSON.parse(localStorage.getItem('shopCart_' + SID) || '[]'); } catch (e) { }
const saveCart = () => { try { localStorage.setItem('shopCart_' + SID, JSON.stringify(SH.cart)); } catch (e) { } };
function shopOff(t, m) { SH.blocked = { t, m }; SH.subs.forEach(f => f()); SH.subs = []; renderShop(); }
function startShop() {
  if (!SID) return shopOff('Invalid store link', 'Please ask the shop for their correct online store link.');
  renderShop();
  // public directory entry decides whether this store is open (active + not expired)
  onSnapshot(doc(db, 'store_directory', SID), d => {
    if (!d.exists()) return shopOff('Store not found', 'This store link is not valid.');
    const x = d.data(); SH.st.storeName = x.storeName || SH.st.storeName; document.title = SH.st.storeName;
    if (x.status !== 'active' || num(x.expiryMs) < Date.now()) return shopOff('Store Temporarily Unavailable', 'This store is not taking orders right now. Please try again later.');
    if (SH.blocked || !SH.subs.length) { SH.blocked = null; startShopData(); renderShop(); }
  }, () => shopOff('Store Temporarily Unavailable', 'This store is not taking orders right now. Please try again later.'));
}
function startShopData() {
  SH.subs.forEach(f => f()); SH.subs = [];
  SH.subs.push(onSnapshot(scol('store_items'), s => { SH.items = s.docs.map(d => ({ id: d.id, ...d.data() })); shopRefresh(); }, e => e.code === 'permission-denied' ? shopOff('Store Temporarily Unavailable', 'This store is not taking orders right now. Please try again later.') : toast('Could not load catalog: ' + e.message, 'err')));
  SH.subs.push(onSnapshot(sdoc('store_public', 'settings'), d => { if (d.exists()) { SH.st = { ...SH.st, ...d.data() }; document.title = SH.st.storeName; } renderShop(); }, () => { }));
}
const shStock = (it, s) => num(it?.sizeStock?.[s]);
function shopRefresh() { const g = $('#shGrid'); if (g) { g.innerHTML = shopGrid(); } const c = $('#shCnt'); if (c) c.textContent = SH.cart.reduce((a, l) => a + l.qty, 0); const cc = $('#shCats'); if (cc) cc.innerHTML = shopCats(); }
function shopCats() { const cats = [...new Set(SH.items.map(i => i.category).filter(Boolean))].sort(); return ['', ...cats].map(c => `<button class="sz ${SH.cat === c ? 'sel' : ''} !py-1.5 !px-4 whitespace-nowrap" onclick="A.shCat('${esc(c).replace(/'/g, '')}')">${c || 'All'}</button>`).join(''); }
function shopGrid() {
  const q = SH.q.toLowerCase(), l = SH.items.filter(i => (!SH.cat || i.category === SH.cat) && (!q || [i.name, i.brand, i.category, i.color].join(' ').toLowerCase().includes(q)));
  return l.map(i => { const sizes = SIZES.filter(s => shStock(i, s) > 0), sel = SH.sel[i.id]; const off = i.mrp > i.price ? Math.round((1 - i.price / i.mrp) * 100) : 0;
    return `<div class="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col"><div class="relative aspect-square bg-slate-100">${i.photo ? `<img loading="lazy" src="${esc(i.photo)}" class="w-full h-full object-cover" onerror="this.style.display='none'">` : '<div class="w-full h-full flex items-center justify-center text-5xl">👗</div>'}${off ? `<span class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">${off}% OFF</span>` : ''}${!sizes.length ? '<div class="absolute inset-0 bg-white/70 flex items-center justify-center font-bold text-slate-600">Out of stock</div>' : ''}</div>
    <div class="p-3 flex-1 flex flex-col"><div class="font-semibold text-sm leading-tight">${esc(i.name)}</div><div class="text-xs text-slate-500">${esc(i.brand)} ${i.color ? '• ' + esc(i.color) : ''}</div>
    <div class="mt-1"><span class="font-bold text-indigo-700">${money(i.price)}</span> ${i.mrp > i.price ? `<s class="text-xs text-slate-400">${money(i.mrp)}</s>` : ''}</div>
    <div class="flex flex-wrap gap-1 mt-2">${sizes.map(s => `<button class="sz ${sel === s ? 'sel' : ''}" onclick="A.shSize('${i.id}','${s}')">${s === 'FREE' ? 'Free' : s}</button>`).join('')}</div>
    <button class="${BP} mt-auto w-full mt-3" ${sizes.length ? '' : 'disabled style="opacity:.4"'} onclick="A.shAdd('${i.id}')">Add to Cart</button></div></div>`; }).join('') || '<div class="col-span-full text-center text-slate-400 py-16">No products available right now</div>';
}
function renderShop() {
  const st = SH.st;
  if (SH.blocked) { $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-6"><div class="bg-white rounded-2xl shadow p-8 max-w-md text-center"><div class="text-5xl">🏬</div><h1 class="text-xl font-bold mt-3">${esc(SH.blocked.t)}</h1><p class="text-sm text-slate-500 mt-2">${esc(SH.blocked.m)}</p></div></div>`; return; }
  $('#app').innerHTML = `<div class="min-h-screen pb-16"><header class="bg-white shadow-sm sticky top-0 z-30"><div class="max-w-6xl mx-auto px-3 py-3 flex items-center gap-3"><div class="min-w-0"><div class="font-bold text-lg truncate">${esc(st.storeName)}</div><div class="text-xs text-slate-500 truncate">${esc(st.tagline || '')}</div></div>
  <input class="${IN} flex-1 max-w-md ml-auto" placeholder="🔍 Search clothes" value="${esc(SH.q)}" oninput="A.shQ(this.value)"><button class="${BP} relative" onclick="A.shCart()">🛒 <span id="shCnt" class="font-bold">${SH.cart.reduce((a, l) => a + l.qty, 0)}</span></button></div>
  <div id="shCats" class="max-w-6xl mx-auto px-3 pb-2 flex gap-2 overflow-x-auto">${shopCats()}</div></header>
  <main class="max-w-6xl mx-auto p-3"><div id="shGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">${shopGrid()}</div></main>
  <footer class="text-center text-xs text-slate-500 py-6">${esc(st.address || '')}<br>${st.phone ? 'Call: ' + esc(st.phone) : ''}</footer></div>`;
}
A.shCat = c => { SH.cat = c; shopRefresh(); }; A.shQ = v => { SH.q = v; const g = $('#shGrid'); if (g) g.innerHTML = shopGrid(); };
A.shSize = (id, s) => { SH.sel[id] = s; $('#shGrid').innerHTML = shopGrid(); };
A.shAdd = id => {
  const it = SH.items.find(i => i.id === id), s = SH.sel[id]; if (!s) return toast('Please select a size', 'err');
  const l = SH.cart.find(x => x.id === id && x.size === s), q = (l ? l.qty : 0) + 1;
  if (q > shStock(it, s)) return toast('Only ' + shStock(it, s) + ' left in this size', 'err');
  if (l) l.qty = q; else SH.cart.push({ id, size: s, qty: 1 }); saveCart(); shopRefresh(); toast('Added to cart');
};
function cartCalc() { const lines = SH.cart.map(l => ({ ...l, it: SH.items.find(i => i.id === l.id) })).filter(l => l.it); const sub = sum(lines, l => l.it.price * l.qty); return { lines, sub }; }
A.shCart = () => {
  const { lines, sub } = cartCalc();
  modal('🛒 Your Cart', lines.length ? `<div class="space-y-2">${lines.map((l, i) => `<div class="flex items-center gap-2 border rounded-lg p-2">${l.it.photo ? `<img src="${esc(l.it.photo)}" class="w-12 h-12 rounded object-cover">` : ''}<div class="flex-1 min-w-0"><div class="text-sm font-semibold truncate">${esc(l.it.name)}</div><div class="text-xs text-slate-500">Size ${sizeLabel(l.size)} • ${money(l.it.price)}</div></div><button class="${BG} !px-2" onclick="A.shQty(${i},-1)">−</button><b>${l.qty}</b><button class="${BG} !px-2" onclick="A.shQty(${i},1)">+</button></div>`).join('')}</div>
  <div class="flex justify-between font-bold mt-3 text-lg"><span>Subtotal</span><span>${money(sub)}</span></div><button class="${BGR} w-full py-3 mt-3" onclick="A.shCheckout()">Proceed to Checkout</button>` : '<div class="text-center text-slate-400 py-8">Your cart is empty</div>');
};
A.shQty = (i, d) => { const l = SH.cart[i], it = SH.items.find(x => x.id === l.id), q = l.qty + d; if (q > shStock(it, l.size)) return toast('Stock limit reached', 'err'); if (q <= 0) SH.cart.splice(i, 1); else l.qty = q; saveCart(); shopRefresh(); A.shCart(); };
function shTotals(type) { const { sub } = cartCalc(), st = SH.st; const free = num(st.freeDelivery) > 0 && sub >= num(st.freeDelivery); const delivery = type === 'pickup' ? 0 : free ? 0 : num(st.deliveryCharge); return { sub, delivery, total: sub + delivery }; }
A.shCheckout = () => {
  const st = SH.st; let saved = {}; try { saved = JSON.parse(localStorage.getItem('shopCust') || '{}'); } catch (e) { }
  modal('Checkout', `<div class="space-y-3"><div class="flex gap-2"><label class="flex-1 border rounded-lg p-2 text-sm"><input type="radio" name="ot" value="delivery" checked onchange="A.shTot()"> 🛵 Home Delivery</label>${st.pickup ? `<label class="flex-1 border rounded-lg p-2 text-sm"><input type="radio" name="ot" value="pickup" onchange="A.shTot()"> 🏪 Store Pickup</label>` : ''}</div>
  <div><label class="${LBL}">Your Name *</label><input id="co_n" class="${IN}" value="${esc(saved.n)}"></div><div><label class="${LBL}">Mobile Number *</label><input id="co_p" type="tel" class="${IN}" value="${esc(saved.p)}"></div>
  <div id="co_ab"><label class="${LBL}">Delivery Address *</label><textarea id="co_a" rows="2" class="${IN}">${esc(saved.a)}</textarea></div><div><label class="${LBL}">Note (optional)</label><input id="co_nt" class="${IN}"></div>
  <div id="co_tot" class="bg-slate-50 rounded-lg p-3 text-sm"></div><div class="text-xs text-slate-500">Payment: Cash / UPI on delivery or pickup.</div>
  <button class="${BGR} w-full py-3" onclick="A.shPlace()">Place Order</button></div>`);
  A.shTot();
};
const otype = () => document.querySelector('input[name=ot]:checked')?.value || 'delivery';
A.shTot = () => { const t = shTotals(otype()); $('#co_ab').style.display = otype() === 'pickup' ? 'none' : ''; $('#co_tot').innerHTML = `<div class="flex justify-between"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="flex justify-between"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'FREE'}</span></div><div class="flex justify-between font-bold text-base"><span>Total</span><span>${money(t.total)}</span></div>`; };
A.shPlace = () => run(async () => {
  const type = otype(), name = val('co_n').trim(), phone = val('co_p').trim(), addr = val('co_a').trim();
  if (!name || !/^\+?\d[\d\s-]{8,14}$/.test(phone)) throw new Error('Enter your name and a valid mobile number');
  if (type === 'delivery' && addr.length < 8) throw new Error('Enter full delivery address');
  const { lines } = cartCalc(); if (!lines.length) throw new Error('Cart is empty');
  lines.forEach(l => { if (shStock(l.it, l.size) < l.qty) throw new Error(`${l.it.name} (${sizeLabel(l.size)}) is no longer available in that quantity`); });
  const t = shTotals(type), no = 'ON' + dkey().replace(/-/g, '').slice(2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const order = { no, source: 'online', status: 'Pending', type, customer: { name, phone, address: type === 'pickup' ? 'Store pickup' : addr }, note: val('co_nt').trim(), lines: lines.map(l => ({ itemId: l.id, name: l.it.name, size: l.size, qty: l.qty, price: num(l.it.price), mrp: num(l.it.mrp) })), subtotal: t.sub, delivery: t.delivery, total: t.total, payMode: 'COD', date: today(), ts: Date.now(), storeId: SID };
  await addDoc(scol('online_orders'), order);
  try { localStorage.setItem('shopCust', JSON.stringify({ n: name, p: phone, a: addr })); } catch (e) { }
  SH.cart = []; saveCart(); shopRefresh();
  const msg = `New order ${no}\n${order.lines.map(l => `${l.name} (${sizeLabel(l.size)}) x${l.qty}`).join('\n')}\nTotal: ${money(t.total)}\n${type === 'pickup' ? 'Store pickup' : 'Deliver to: ' + addr}\nName: ${name}, Ph: ${phone}`;
  modal('🎉 Order Placed!', `<div class="text-center space-y-3"><div class="text-lg">Your order number</div><div class="text-2xl font-bold text-indigo-700">${esc(no)}</div><div>Total ${money(t.total)} • ${type === 'pickup' ? 'Pickup from store' : 'Home delivery'}</div><div class="text-sm text-slate-500">We will confirm your order shortly.</div>
  ${SH.st.whatsapp ? `<a class="${BGR} inline-block" target="_blank" href="https://wa.me/${esc(SH.st.whatsapp)}?text=${encodeURIComponent(msg)}">Send order on WhatsApp</a>` : ''}<div><button class="${BG}" onclick="A.closeModal()">Continue shopping</button></div></div>`);
});

/* =====================================================================
   22. LICENSE • SUBSCRIPTION • ACCESS CONTROL • SUPER ADMIN PANEL
   ===================================================================== */
const shellName = () => S.store ? S.settings.storeName : 'Software Admin Panel';

/* ---- subscription watcher: live store doc + timer so expiry is caught even without a Firestore change ---- */
function watchStore() {
  unsubs.push(onSnapshot(doc(db, 'stores', SID), d => {
    if (!d.exists()) { toast('Invalid or Blocked License - Contact Support', 'err'); signOut(auth); return; }
    S.store = { id: d.id, ...d.data() };
    storeTick(true);
  }, e => console.warn('store', e.message)));
  subTimer = setInterval(() => storeTick(false), 30000);
}
function storeTick(fromSnap) {
  if (!S.store) return;
  const key = subState(S.store) + '|' + !!S.store.activated;
  if (key !== lastKey) { lastKey = key; enterStore(); } else if (fromSnap) refresh();
}
/* decides what this login may see: activation -> blocked -> expired(locked) -> full app */
function enterStore() {
  dunsubs.forEach(f => f()); dunsubs = []; S.loaded = {};
  const st = S.store ? subState(S.store) : 'none';
  S.lock = S.store && st !== 'active' ? st : null;
  if (S.store && !S.isSuper) {
    if (!S.store.activated && S.user.isOwner) return renderActivation();
    if (st === 'blocked') return renderBlocked();
    if (st === 'expired') return renderExpired();
  }
  if (S.store && !S.lock) startApp(); else renderShell();   // Super Admin without a store (or with a locked store) gets only the Admin panel
}

/* ---- lock / activation screens ---- */
function lockShell(inner) {
  $('#app').innerHTML = `<div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-600 to-slate-800"><div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">${inner}</div></div>`;
}
const supportBtn = (txt = 'Hi, I need help with my license.') => PAYMENT.supportWhatsapp ? `<a class="${BGR} inline-block mt-4" target="_blank" href="${wa(PAYMENT.supportWhatsapp, txt + (S.store ? ' Store: ' + S.store.storeName + ', License: ' + S.store.licenseId : ''))}">💬 Contact Support</a>` : '';
function renderBlocked() {
  lockShell(`<div class="text-center"><div class="text-5xl">🚫</div><h1 class="text-xl font-bold mt-2">Invalid or Blocked License - Contact Support</h1><p class="text-sm text-slate-500 mt-2">${esc(S.store?.storeName || '')}</p>${supportBtn()}<button class="${BG} w-full mt-4" onclick="A.logout()">Logout</button></div>`);
}
function renderExpired() {
  const s = S.store;
  lockShell(`<div class="text-center mb-4"><div class="text-5xl">⏳</div><h1 class="text-xl font-bold mt-2">Subscription Expired / Renew Plan</h1><p class="text-sm text-slate-500">${esc(s.storeName)} • expired on ${esc(s.expiryDate)}</p></div>
  ${S.user.isOwner ? renewHTML() : '<p class="text-sm text-center text-slate-600">Dashboard, billing, stock and orders are locked. Please ask the shop owner to renew the subscription.</p>'}
  <button class="${BG} w-full mt-4" onclick="A.logout()">Logout</button>`);
}
function renderActivation() {
  lockShell(`<div class="text-center mb-4"><div class="text-4xl">🔑</div><h1 class="text-xl font-bold mt-1">Activate Your License</h1><p class="text-sm text-slate-500 mt-1">${esc(S.store.storeName)} • ${esc(S.store.ownerEmail)}</p></div>
  <form onsubmit="event.preventDefault();A.activate()" class="space-y-3"><div><label class="${LBL}">License ID * (given by your software provider)</label><input id="act_id" class="${IN} uppercase" placeholder="RB-2026-XXXX" autocomplete="off" required></div><button class="${BP} w-full py-3">Verify &amp; Activate</button></form>
  <button class="${BG} w-full mt-3" onclick="A.logout()">Logout</button>`);
}
A.activate = () => run(async () => {
  const id = val('act_id').trim().toUpperCase();
  if (id !== String(S.store.licenseId).toUpperCase()) throw new Error('Invalid License ID for this email');
  // binds the license to this email + this Firebase account (rules only allow this once, with a matching licenseProof)
  await updateDoc(doc(db, 'stores', SID), { activated: true, ownerUid: auth.currentUser.uid, activatedAt: Date.now(), licenseProof: S.store.licenseId });
  toast('License activated ✔');
});
const lockNotice = () => card(`<div class="text-center py-8"><div class="text-5xl">🔒</div><div class="text-lg font-bold mt-2">${S.lock === 'blocked' ? 'Invalid or Blocked License - Contact Support' : 'Subscription Expired / Renew Plan'}</div><p class="text-sm text-slate-500 mt-1">Your own store modules are locked. Renew or unblock it from the customers list in the Admin panel.</p></div>`);
const subBanner = () => {
  if (!S.store || S.lock || !S.user || S.user.isDelivery) return '';
  const d = daysLeft(S.store); if (d > REMIND_DAYS) return '';
  return `<div class="bg-amber-50 border border-amber-300 text-amber-800 rounded-xl p-3 mb-4 flex flex-wrap items-center justify-between gap-2 text-sm"><span>⏰ Subscription expires in <b>${d}</b> day${d === 1 ? '' : 's'} (${esc(S.store.expiryDate)}). Renew to avoid interruption.</span>${isOwner() ? `<button class="${BP}" onclick="A.renewForm()">Renew Now</button>` : ''}</div>`;
};

/* ---- customer: license info card (read-only) ---- */
const licenseCard = () => {
  const s = S.store; if (!s) return '';
  const st = subState(s);
  return card(`<div class="font-semibold mb-3">🔑 License &amp; Subscription <span class="text-xs font-normal text-slate-500">(read-only — managed by your software provider)</span></div>
  <div class="grid md:grid-cols-2 gap-3 text-sm">${[['License ID', s.licenseId], ['Store ID', s.storeId], ['Login Email', s.ownerEmail], ['Phone / WhatsApp', s.phoneNumber], ['Plan', s.planName], ['Started', s.startDate], ['Expires', s.expiryDate + (st === 'active' ? ' (' + daysLeft(s) + ' days left)' : '')], ['Status', st.toUpperCase()]].map(([k, v]) => `<div><div class="text-xs text-slate-500">${k}</div><div class="font-semibold break-all">${esc(v)}</div></div>`).join('')}
  <div class="md:col-span-2"><div class="text-xs text-slate-500">Customer Online Store Link</div><div class="break-all text-indigo-700">${esc(storeLink())}</div></div></div>
  <div class="mt-3 flex flex-wrap gap-2"><button class="${BP}" onclick="A.renewForm()">Renew / Upgrade Plan</button><button class="${BG}" onclick="A.copy('shop')">Copy Store Link</button></div>`, 'mb-4');
};

/* ---- renew / payment flow (manual UPI/QR/bank now; payment-gateway ready) ---- */
function renewHTML() {
  const s = S.store, P = PAYMENT, pl = PLANS.filter(p => p.price > 0);
  return `<div class="space-y-3 text-sm">
    <div class="bg-slate-50 rounded-lg p-3">License ID: <b>${esc(s.licenseId)}</b><br>Current plan: ${esc(s.planName)} • Expiry: <b>${esc(s.expiryDate)}</b></div>
    <div class="font-semibold">Choose a plan</div>
    <div class="grid grid-cols-2 gap-2">${pl.map((p, i) => `<label class="border rounded-lg p-3 cursor-pointer block"><input type="radio" name="rn_plan" value="${esc(p.name)}" ${i === 0 ? 'checked' : ''}> <b>${esc(p.name)}</b><div class="text-xs text-slate-500">${p.days} days</div><div class="font-bold text-indigo-700">${money(p.price)}</div></label>`).join('')}</div>
    <div class="border rounded-lg p-3 space-y-1"><div class="font-semibold">Payment instructions</div>
      ${P.upiId ? `<div>UPI ID: <b>${esc(P.upiId)}</b> <button class="${BG} !py-0.5" data-v="${esc(P.upiId)}" onclick="A.cpv(this.dataset.v)">Copy</button></div>` : ''}
      ${P.qrImage ? `<img src="${esc(P.qrImage)}" class="w-40 h-40 object-contain border rounded">` : ''}
      ${P.bankInfo ? `<div class="whitespace-pre-line">${esc(P.bankInfo)}</div>` : ''}
      ${!P.upiId && !P.qrImage && !P.bankInfo ? '<div class="text-amber-600">Payment details are not set up yet — please contact support.</div>' : ''}
      <div class="text-xs text-slate-600">Write your License ID <b>${esc(s.licenseId)}</b> in the payment note / remarks, then submit the transaction reference below.</div></div>
    <div><label class="${LBL}">Payment reference / UTR / Transaction ID *</label><input id="rn_ref" class="${IN}"></div>
    <button class="${BP} w-full py-3" onclick="A.renewSubmit()">Submit Payment Details</button>
    ${P.gateway.enabled ? `<button class="${BGR} w-full py-3" onclick="A.payGateway()">💳 Pay Online (${esc(P.gateway.provider)})</button>` : ''}
    ${P.supportWhatsapp ? `<a class="${BG} block text-center" target="_blank" href="${wa(P.supportWhatsapp, `Hi, I want to renew my plan. Store: ${s.storeName}, License ID: ${s.licenseId}`)}">💬 Contact Support on WhatsApp</a>` : ''}</div>`;
}
A.renewForm = () => { if (!isOwner() || !S.store) return toast('Owner only', 'err'); modal('Renew Subscription', renewHTML()); };
A.renewSubmit = () => run(async () => {
  const name = document.querySelector('input[name=rn_plan]:checked')?.value, ref = val('rn_ref').trim(), p = PLANS.find(x => x.name === name);
  if (!p) throw new Error('Select a plan'); if (!ref) throw new Error('Enter the payment reference / transaction ID');
  await addDoc(collection(db, 'renewal_requests'), { storeId: SID, licenseId: S.store.licenseId, storeName: S.store.storeName, ownerEmail: S.store.ownerEmail, phoneNumber: S.store.phoneNumber, planName: p.name, days: p.days, amount: p.price, refNo: ref, status: 'pending', ts: Date.now() });
  closeModal(); toast('Payment details submitted. Your plan will be renewed after verification.', 'info');
});
/* ---- PAYMENT GATEWAY HOOK (Razorpay / Cashfree) — future integration point ----
   1) set PAYMENT.gateway.enabled = true  2) implement payWithGateway(plan): create the order on YOUR server (Cloud Function),
   open the gateway checkout, and let the SERVER (payment webhook) extend stores/{storeId}.expiryDate / expiryMs / status.
   Never extend a subscription from the browser. Until then the manual UPI / QR / bank flow above is used. */
async function payWithGateway(plan) { throw new Error('Online payment gateway is not enabled yet'); }
A.payGateway = () => run(async () => { const p = PLANS.find(x => x.name === document.querySelector('input[name=rn_plan]:checked')?.value); if (!p) throw new Error('Select a plan'); await payWithGateway(p); });
A.cpv = copyVal;

/* ---- Super Admin: live lists ---- */
const expSent = new Set();
function startSuper() {
  unsubs.push(onSnapshot(collection(db, 'stores'), snap => { S.stores = snap.docs.map(d => ({ id: d.id, ...d.data() })); autoExpire(); S.loaded.stores = true; refresh(); }, e => toast('Could not load customers: ' + e.message, 'err')));
  unsubs.push(onSnapshot(collection(db, 'renewal_requests'), snap => { S.renewReqs = snap.docs.map(d => ({ id: d.id, ...d.data() })); refresh(); }, e => console.warn('renewals', e.message)));
}
function autoExpire() {   // keeps the stored status + public directory in sync once the date has passed
  S.stores.forEach(s => {
    if (s.status === 'active' && num(s.expiryMs) < Date.now() && !expSent.has(s.id)) {
      expSent.add(s.id);
      const b = writeBatch(db); b.update(doc(db, 'stores', s.id), { status: 'expired' }); b.set(doc(db, 'store_directory', s.id), { status: 'expired' }, { merge: true });
      b.commit().catch(e => { expSent.delete(s.id); console.warn(e); });
    }
  });
}

/* ---- Super Admin: page ---- */
const admList = () => { const q = S.adm.q.toLowerCase().trim(); return S.stores.filter(s => !q || [s.storeName, s.ownerName, s.ownerEmail, s.phoneNumber, s.licenseId, s.storeId].join(' ').toLowerCase().includes(q)).sort((a, b) => num(b.createdAt) - num(a.createdAt)); };
function admRows(l) {
  return l.map(s => {
    const st = subState(s);
    return `<tr><td><b>${esc(s.storeName)}</b><div class="text-xs text-slate-500">${esc(s.storeId)}</div></td><td>${esc(s.ownerName)}</td><td class="break-all">${esc(s.ownerEmail)}</td><td>${esc(s.phoneNumber)}</td>
    <td class="font-mono text-xs">${esc(s.licenseId)}<div class="${s.activated ? 'text-emerald-600' : 'text-slate-400'}">${s.activated ? '✔ activated' : 'not activated yet'}</div></td>
    <td><div class="text-xs break-all max-w-[190px] text-indigo-700">${esc(storeLink(s.id))}</div><button class="${BG} !py-0.5 mt-1" data-v="${esc(storeLink(s.id))}" onclick="A.cpv(this.dataset.v)">Copy</button></td>
    <td>${esc(s.planName)}</td><td class="whitespace-nowrap">${esc(s.expiryDate)}${st === 'active' ? `<div class="text-xs ${daysLeft(s) <= 7 ? 'text-amber-600' : 'text-slate-400'}">${daysLeft(s)} day(s) left</div>` : ''}</td><td>${stateChip(st)}</td>
    <td class="whitespace-nowrap"><button class="${BP}" onclick="A.admRenew('${s.id}')">Renew</button> <button class="${BG}" onclick="A.admEdit('${s.id}')">Edit</button> <button class="${BG}" onclick="A.admInfo('${s.id}')">Share</button> <button class="${st === 'blocked' ? BGR : BR}" onclick="A.admBlock('${s.id}')">${st === 'blocked' ? 'Unblock' : 'Block'}</button></td></tr>`;
  }).join('') || '<tr><td colspan="10" class="text-center text-slate-400 py-8">No customers found</td></tr>';
}
PAGES.admin = () => {
  const cnt = k => S.stores.filter(s => subState(s) === k).length, soon = S.stores.filter(s => subState(s) === 'active' && daysLeft(s) <= 7).length;
  const pend = S.renewReqs.filter(r => r.status === 'pending').sort((a, b) => b.ts - a.ts);
  const html = title('🛡 Admin / Subscription Management', `<button class="${BP}" onclick="A.admForm()">+ Add New Customer / Give Subscription</button>`) +
    `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${stat('Total Customers', S.stores.length)}${stat('Active', cnt('active'), 'text-emerald-600', soon + ' expiring within 7 days')}${stat('Expired', cnt('expired'), 'text-amber-600')}${stat('Blocked', cnt('blocked'), 'text-red-600')}</div>` +
    (pend.length ? card(`<div class="font-semibold mb-2">💳 Pending Renewal Requests (${pend.length})</div><div class="space-y-2">${pend.map(r => `<div class="flex flex-wrap items-center justify-between gap-2 border rounded-lg p-2 text-sm"><div><b>${esc(r.storeName)}</b> • ${esc(r.planName)} • ${money(r.amount)}<div class="text-xs text-slate-500">Ref: ${esc(r.refNo)} • ${esc(r.licenseId)} • ${fdt(r.ts)}</div></div><div class="flex gap-2"><button class="${BGR}" onclick="A.admRenew('${esc(r.storeId)}','${r.id}')">Approve &amp; Renew</button><button class="${BG}" onclick="A.reqDismiss('${r.id}')">Dismiss</button></div></div>`).join('')}</div>`, 'mb-4') : '') +
    card(`<input class="${IN} md:w-96 mb-3" placeholder="🔍 Search name / phone / email / License ID" value="${esc(S.adm.q)}" oninput="A.admQ(this.value)">
    <div class="scroll-x"><table class="tbl"><thead><tr><th>Store</th><th>Customer</th><th>Email</th><th>Phone</th><th>License ID</th><th>Online Store Link</th><th>Plan</th><th>Expiry</th><th>Status</th><th></th></tr></thead><tbody id="admBody">${admRows(admList())}</tbody></table></div>`);
  return { html };
};
A.admQ = v => { S.adm.q = v; $('#admBody').innerHTML = admRows(admList()); };
A.reqDismiss = id => run(async () => { await updateDoc(doc(db, 'renewal_requests', id), { status: 'rejected' }); toast('Request dismissed'); });
A.admPlan = (v, id) => { const p = PLANS.find(x => x.name === v); if (p && $('#' + id)) $('#' + id).value = p.days; };
const payOpts = cur => ['Paid', 'Pending', 'Free / Trial'].map(o => `<option ${o === cur ? 'selected' : ''}>${o}</option>`).join('');

/* ---- Super Admin: add customer / give subscription ---- */
async function createOwnerAccount(email, pw) {
  let sec; try { sec = getApp('secondary'); } catch (e) { sec = initializeApp(firebaseConfig, 'secondary'); }
  const a = getAuth(sec), cred = await createUserWithEmailAndPassword(a, email, pw);
  await signOut(a); return cred.user.uid;
}
A.admForm = () => {
  if (!S.isSuper) return toast('Super Admin only', 'err');
  modal('Add New Customer / Give Subscription', `<div class="grid grid-cols-2 gap-3">
    <div><label class="${LBL}">Customer Name (Owner) *</label><input id="ad_on" class="${IN}"></div>
    <div><label class="${LBL}">Store Name *</label><input id="ad_sn" class="${IN}"></div>
    <div><label class="${LBL}">Owner Email (login) *</label><input id="ad_em" type="email" class="${IN}"></div>
    <div><label class="${LBL}">Phone / WhatsApp Number *</label><input id="ad_ph" type="tel" class="${IN}"></div>
    <div><label class="${LBL}">Subscription Plan</label><select id="ad_pl" class="${IN}" onchange="A.admPlan(this.value,'ad_d')">${PLANS.map(p => `<option>${esc(p.name)}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Validity (days)</label><input id="ad_d" type="number" min="1" class="${IN}" value="${PLANS[0].days}"></div>
    <div><label class="${LBL}">Login Password (auto-generated, editable)</label><input id="ad_pw" class="${IN}" value="${genPw()}"></div>
    <div><label class="${LBL}">Payment Status</label><select id="ad_ps" class="${IN}">${payOpts('Paid')}</select></div>
    <div class="col-span-2"><label class="${LBL}">Payment Note (optional)</label><input id="ad_pn" class="${IN}" placeholder="Paid via UPI / Cash, Transaction ID..."></div></div>
    <p class="text-xs text-slate-500 mt-2">On submit: a unique License ID + Store ID + Online Store Link are created and the subscription is set Active. A login account is created for the email (if it does not already exist).</p>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admSave()">Create &amp; Activate</button></div>`, true);
};
A.admSave = () => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const ownerName = val('ad_on').trim(), storeName = val('ad_sn').trim(), email = val('ad_em').trim().toLowerCase(), phone = val('ad_ph').trim(), planName = val('ad_pl'), days = Math.floor(num(val('ad_d'))), pw = val('ad_pw');
  if (!ownerName || !storeName) throw new Error('Customer name and store name are required');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.endsWith('@' + STAFF_DOMAIN)) throw new Error('Enter a valid owner email');
  if (!/^\+?\d[\d\s-]{8,14}$/.test(phone)) throw new Error('Enter a valid phone / WhatsApp number');
  if (days < 1) throw new Error('Validity must be at least 1 day');
  if (S.stores.some(x => x.ownerEmail === email)) throw new Error('A license already exists for this email — use Renew / Edit');
  const isMe = email === SUPER_ADMIN_EMAIL;
  if (!isMe && pw.length < 6) throw new Error('Password must be at least 6 characters');
  let licenseId; do { licenseId = 'RB-' + new Date().getFullYear() + '-' + (1000 + Math.floor(Math.random() * 9000)); } while (S.stores.some(x => x.licenseId === licenseId));
  let storeId; do { storeId = slugify(storeName) + '-' + rndStr(4); } while (S.stores.some(x => x.id === storeId));
  let note = '', ownerUid = '';
  if (isMe) { ownerUid = auth.currentUser.uid; note = 'self'; }
  else { try { ownerUid = await createOwnerAccount(email, pw); note = 'created'; } catch (e) { if (String(e.code || '').includes('email-already-in-use')) note = 'existing'; else throw e; } }
  const start = today(), expiry = addDays(start, days), wph = phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1');
  const store = { licenseId, storeId, storeSlug: storeId, storeName, ownerName, ownerEmail: email, phoneNumber: phone, planName, startDate: start, expiryDate: expiry, expiryMs: expMs(expiry), status: 'active', paymentStatus: val('ad_ps'), paymentNote: val('ad_pn').trim(), activated: isMe, ownerUid, createdAt: Date.now() };
  const b = writeBatch(db);
  b.set(doc(db, 'stores', storeId), store);
  b.set(doc(db, 'store_directory', storeId), { storeId, storeName, status: 'active', expiryMs: store.expiryMs });
  b.set(doc(db, 'stores', storeId, 'meta', 'settings'), { ...DEF_SETTINGS, storeName, phone, email, whatsapp: wph });
  b.set(doc(db, 'stores', storeId, 'store_public', 'settings'), { storeName, tagline: '', address: '', phone, deliveryCharge: DEF_SETTINGS.deliveryCharge, freeDelivery: DEF_SETTINGS.freeDelivery, pickup: true, whatsapp: wph });
  await b.commit();
  S.stores.push({ id: storeId, ...store });
  modal('✅ Customer Created', summaryHTML({ id: storeId, ...store }, note === 'created' ? pw : '', note));
});
const shareText = (s, pw, note) => ['*Garment Store ERP — Account Ready* ✅', 'Store: ' + s.storeName, 'License ID: ' + s.licenseId, 'Login Email: ' + s.ownerEmail, pw ? 'Password: ' + pw : (note === 'existing' ? 'Password: (use your existing password)' : null), 'Login Link: ' + base(), 'Online Store Link: ' + storeLink(s.id), 'Plan: ' + s.planName, 'Valid Till: ' + s.expiryDate].filter(Boolean).join('\n');
function summaryHTML(s, pw, note) {
  const rows = [['License ID', s.licenseId], ['Login Email', s.ownerEmail], ...(pw ? [['Login Password (shown only now)', pw]] : []), ['Online Store Link', storeLink(s.id)], ['Valid Till (' + s.planName + ')', s.expiryDate]], txt = shareText(s, pw, note);
  return `<div class="space-y-2"><div class="text-center"><div class="font-bold text-lg">${esc(s.storeName)}</div><div class="text-sm text-slate-500">${esc(s.ownerName)} • ${esc(s.phoneNumber)}</div></div>
  ${rows.map(([k, v]) => `<div class="flex items-center gap-2 border rounded-lg p-2"><div class="min-w-0 flex-1"><div class="text-xs text-slate-500">${esc(k)}</div><div class="font-semibold break-all text-sm">${esc(v)}</div></div><button class="${BG}" data-v="${esc(v)}" onclick="A.cpv(this.dataset.v)">Copy</button></div>`).join('')}
  ${note === 'existing' ? '<div class="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">A login for this email already existed, so its password was NOT changed. The customer must use their existing password (or Firebase “Forgot password”). They still must verify the License ID on first login.</div>' : ''}
  ${note === 'self' ? '<div class="text-xs text-slate-500">This is your own email — log in with your normal password. Your license is already activated.</div>' : ''}
  <div class="flex flex-wrap gap-2 pt-2"><button class="${BP}" data-v="${esc(txt)}" onclick="A.cpv(this.dataset.v)">Copy All</button><a class="${BGR}" target="_blank" href="${wa(s.phoneNumber, txt)}">WhatsApp Share</a><button class="${BG}" onclick="A.closeModal()">Close</button></div></div>`;
}
A.admInfo = id => { const s = S.stores.find(x => x.id === id); if (s) modal('Share — ' + esc(s.storeName), summaryHTML(s, '', 'info')); };

/* ---- Super Admin: renew / edit / block ---- */
A.admRenew = (id, reqId) => {
  const s = S.stores.find(x => x.id === id); if (!s) return;
  const rq = reqId ? S.renewReqs.find(x => x.id === reqId) : null; S.renewReqId = reqId || '';
  const p = PLANS.find(x => x.name === (rq?.planName || s.planName)) || PLANS[1], st = subState(s), from = num(s.expiryMs) > Date.now() ? s.expiryDate : today();
  modal('Renew — ' + esc(s.storeName), `<div class="text-sm mb-3">Current expiry: <b>${esc(s.expiryDate)}</b> ${stateChip(st)}<br><span class="text-xs text-slate-500">New days are added after ${esc(from)}${num(s.expiryMs) > Date.now() ? ' (remaining days are kept)' : ' (already expired — counted from today)'}.</span></div>
  ${rq ? `<div class="bg-indigo-50 rounded-lg p-2 text-sm mb-3">Customer submitted: <b>${esc(rq.planName)}</b> • ${money(rq.amount)} • Ref: <b>${esc(rq.refNo)}</b></div>` : ''}
  <div class="grid grid-cols-2 gap-3"><div><label class="${LBL}">Plan</label><select id="rw_pl" class="${IN}" onchange="A.admPlan(this.value,'rw_d')">${PLANS.map(x => `<option ${x.name === p.name ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div><label class="${LBL}">Add days</label><input id="rw_d" type="number" min="1" class="${IN}" value="${p.days}"></div>
  <div><label class="${LBL}">Payment Status</label><select id="rw_ps" class="${IN}">${payOpts('Paid')}</select></div>
  <div><label class="${LBL}">Payment Note</label><input id="rw_pn" class="${IN}" value="${esc(rq ? 'Ref: ' + rq.refNo : '')}"></div></div>
  <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admRenewSave('${id}')">Renew</button></div>`);
};
A.admRenewSave = id => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const s = S.stores.find(x => x.id === id), days = Math.floor(num(val('rw_d'))); if (days < 1) throw new Error('Days must be at least 1');
  const wasLive = num(s.expiryMs) > Date.now(), exp = addDays(wasLive ? s.expiryDate : today(), days), status = s.status === 'blocked' ? 'blocked' : 'active';
  const upd = { planName: val('rw_pl'), expiryDate: exp, expiryMs: expMs(exp), status, paymentStatus: val('rw_ps'), paymentNote: val('rw_pn').trim(), lastRenewedAt: Date.now() };
  if (!wasLive) upd.startDate = today();
  const b = writeBatch(db);
  b.update(doc(db, 'stores', id), upd); b.set(doc(db, 'store_directory', id), { storeId: id, storeName: s.storeName, status, expiryMs: upd.expiryMs }, { merge: true });
  if (S.renewReqId) b.update(doc(db, 'renewal_requests', S.renewReqId), { status: 'approved', approvedAt: Date.now() });
  await b.commit(); expSent.delete(id); S.renewReqId = ''; closeModal(); toast('Renewed till ' + exp);
});
A.admEdit = id => {
  const s = S.stores.find(x => x.id === id); if (!s) return;
  modal('Edit — ' + esc(s.storeName), `<div class="grid grid-cols-2 gap-3">
    <div><label class="${LBL}">Customer Name *</label><input id="ed_on" class="${IN}" value="${esc(s.ownerName)}"></div>
    <div><label class="${LBL}">Store Name *</label><input id="ed_sn" class="${IN}" value="${esc(s.storeName)}"></div>
    <div><label class="${LBL}">Owner Email (bound to license)</label><input class="${IN} bg-slate-100" value="${esc(s.ownerEmail)}" disabled></div>
    <div><label class="${LBL}">Phone / WhatsApp *</label><input id="ed_ph" class="${IN}" value="${esc(s.phoneNumber)}"></div>
    <div><label class="${LBL}">Plan</label><select id="ed_pl" class="${IN}">${[...new Set([...PLANS.map(p => p.name), s.planName])].map(n => `<option ${n === s.planName ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Expiry Date</label><input id="ed_ex" type="date" class="${IN}" value="${esc(s.expiryDate)}"></div>
    <div><label class="${LBL}">Status</label><select id="ed_st" class="${IN}">${['active', 'expired', 'blocked'].map(o => `<option ${o === s.status ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div><label class="${LBL}">Payment Status</label><select id="ed_ps" class="${IN}">${payOpts(s.paymentStatus)}</select></div>
    <div class="col-span-2"><label class="${LBL}">Payment Note</label><input id="ed_pn" class="${IN}" value="${esc(s.paymentNote)}"></div>
    <label class="col-span-2 flex items-center gap-2 text-sm"><input id="ed_rs" type="checkbox"> Reset activation (customer must verify the License ID again — use if their login account was recreated)</label></div>
    <div class="flex justify-end gap-2 mt-4"><button class="${BG}" onclick="A.closeModal()">Cancel</button><button class="${BP}" onclick="A.admEditSave('${id}')">Save</button></div>`, true);
};
A.admEditSave = id => run(async () => {
  if (!S.isSuper) throw new Error('Super Admin only');
  const ownerName = val('ed_on').trim(), storeName = val('ed_sn').trim(), phone = val('ed_ph').trim(), ex = val('ed_ex'), status = val('ed_st');
  if (!ownerName || !storeName || !phone || !ex) throw new Error('Name, store name, phone and expiry date are required');
  const upd = { ownerName, storeName, phoneNumber: phone, planName: val('ed_pl'), expiryDate: ex, expiryMs: expMs(ex), status, paymentStatus: val('ed_ps'), paymentNote: val('ed_pn').trim() };
  if (chk('ed_rs')) { upd.activated = false; upd.ownerUid = ''; }
  const b = writeBatch(db);
  b.update(doc(db, 'stores', id), upd); b.set(doc(db, 'store_directory', id), { storeId: id, storeName, status, expiryMs: upd.expiryMs }, { merge: true });
  await b.commit(); expSent.delete(id); closeModal(); toast('Customer updated');
});
A.admBlock = id => {
  const s = S.stores.find(x => x.id === id), blocked = s.status === 'blocked';
  if (!confirm((blocked ? 'Unblock ' : 'Block ') + s.storeName + '?' + (blocked ? '' : '\nThey will be locked out of the app and their online store will show "Temporarily Unavailable".'))) return;
  run(async () => {
    const status = blocked ? 'active' : 'blocked', b = writeBatch(db);
    b.update(doc(db, 'stores', id), { status }); b.set(doc(db, 'store_directory', id), { status }, { merge: true });
    await b.commit(); expSent.delete(id); toast(blocked ? 'Unblocked' : 'Blocked');
  });
};

/* ===================== 23. BOOT (last, so every const above is initialised before it runs) ===================== */
if (view === 'shop') startShop(); else { onAuthStateChanged(auth, handleUser); }
