// ═══════════════════════════════════
// ADMIN CONFIG
// Only this email sees the admin panel
// ═══════════════════════════════════
const ADMIN_EMAIL = atob('eTMxOXByYXZlZW5AZ21haWwuY29t');

function isAdmin() {
  return currentAuthUser?.email === ADMIN_EMAIL;
}

// Admin edit mode — lets admin view any store
// as the owner for testing purposes
let _adminEditHandle = null;

function adminIsOwner(handle) {
  return isAdmin() && _adminEditHandle === handle;
}

// ═══════════════════════════════════
// SUPABASE
// ═══════════════════════════════════
const PROXY_BASE = 'https://thenukkad.store/api';

// Short store link: thenukkad.store/<handle>
// (404.html forwards it to /?store=<handle>)
function storeLink(handle) {
  return window.location.origin + '/' + handle;
}

// Paths that are real on the site, so they can't be store links
const RESERVED_HANDLES = ['api', 'src', 'supabase', 'dev', 'admin', 'index', 'www'];

async function proxyFetch(path) {
  const res = await fetch(PROXY_BASE + path, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) throw new Error(
    'Proxy error: ' + res.status);
  return res.json();
}

const { createClient } = supabase;
const sb = createClient(
  'https://pgrmaugomtcccplbphke.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBncm1hdWdvbXRjY2NwbGJwaGtlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3NjgxODEsImV4cCI6MjA5MDM0NDE4MX0.nHyA2fFl2DtheJ1CpTaW2QIQPFNQZ1p9RcLuMyDZ43Y'
);

// ═══════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════
const BG = [
  ['#3d6b4a','#5a9968','#c8902a','#4a7c59'],
  ['#6b3a1f','#a05c30','#4a7c59','#7c4a2d'],
  ['#3a6b8a','#5a9ab0','#c8902a','#4a7a9b'],
  ['#1a0f0a','#3a1f0f','#6b3a1f','#4a2f1e'],
  ['#a04040','#c4784a','#6aaf7a','#c05a5a'],
  ['#3a1f0f','#6b3a1f','#3a6b8a','#4a2f1e'],
];

const SEEDS = [
  {handle:'naturesglow',brand_name:"Nature's Glow",emoji:'🌿',category:'💆 Hair & Skincare',tagline:'Natural hair & skincare — safe, effective, herbal',city:'Mumbai',whatsapp:'9876543210',bg_idx:0,
    products:[
      {name:'Hair Growth Oil',price:'299',description:'Bhringraj & Amla blend that nourishes roots and reduces hair fall naturally.',image_url:null},
      {name:'Anti-Fungal Oil',price:'329',description:'Tea tree & neem infused oil for dandruff, scalp infections, and itchiness.',image_url:null},
      {name:'Neem Purifying Soap',price:'149',description:'Deep cleansing neem bar for acne-prone skin. Kills bacteria, clears breakouts.',image_url:null},
      {name:'Detan Glow Soap',price:'159',description:'Removes tan and restores natural skin tone with kojic acid and turmeric.',image_url:null},
      {name:'Coffee Detox Soap',price:'169',description:'Exfoliating coffee bar that lifts dead skin cells and boosts circulation.',image_url:null},
      {name:'Multani Mitti Powder',price:'149',description:"Fuller's earth that deep cleanses pores and controls oil naturally.",image_url:null},
    ]
  },
  {handle:'ridaskitchen',brand_name:"Rida's Kitchen",emoji:'🍳',category:'🍳 Home-cooked Food',tagline:'Homemade tiffins & weekend specials — fresh, no preservatives',city:'Pune',whatsapp:'9123456780',bg_idx:1,
    products:[
      {name:'Dal Makhani',price:'180',description:'Slow-cooked overnight dal with home-ground masalas. Rich, creamy, deeply flavourful.',image_url:null},
      {name:'Paneer Butter Masala',price:'200',description:'Rich tomato-cream gravy with fresh cottage cheese. Restaurant taste, home made.',image_url:null},
      {name:'Wheat Roti (10 pcs)',price:'80',description:'Soft whole wheat rotis pressed fresh. Perfect with any sabzi or dal.',image_url:null},
      {name:'Shahi Kheer',price:'120',description:'Creamy milk pudding with saffron, cardamom, and dry fruits. Slow-simmered.',image_url:null},
    ]
  },
  {handle:'sweetsbysana',brand_name:'Sweets by Sana',emoji:'🧁',category:'🧁 Baked Goods',tagline:'Custom cakes & cupcakes baked fresh to order 🎂',city:'Bangalore',whatsapp:'9988776655',bg_idx:2,
    products:[
      {name:'Chocolate Truffle Cake',price:'650',description:'Rich dark chocolate layers with ganache frosting. Moist and decadent. Half kg.',image_url:null},
      {name:'Red Velvet Cupcakes',price:'280',description:'Moist red velvet with cream cheese frosting. Box of 6. Perfect for gifting.',image_url:null},
      {name:'Mango Cheesecake',price:'550',description:'No-bake cheesecake with fresh Alphonso mango pulp. Chilled and served cold.',image_url:null},
    ]
  }
];

/*
  SUPABASE TABLE REQUIRED — run this in Supabase SQL editor:

  create table orders (
    id uuid default gen_random_uuid() primary key,
    store_id uuid references stores(id) on delete cascade,
    store_handle text not null,
    store_name text not null,
    buyer_id uuid references seller_profiles(id),
    buyer_name text not null,
    buyer_phone text not null,
    buyer_area text,
    buyer_city text,
    product_name text not null,
    product_price text not null,
    status text default 'pending',
    created_at timestamptz default now()
  );

  Row-level security: see supabase/security.sql.
  Never use "using (true)" policies here: they make
  every buyer's name and phone number public.
*/

/*
  Run this in Supabase SQL editor to support logo uploads:
  ALTER TABLE stores ADD COLUMN IF NOT EXISTS logo_url TEXT;

  Run to support Our Story editing:
  ALTER TABLE stores ADD COLUMN IF NOT EXISTS story TEXT;

  Run to support order pause/resume:
  ALTER TABLE stores ADD COLUMN IF NOT EXISTS is_accepting_orders BOOLEAN DEFAULT true;

  Run to support profile photo upload:
  ALTER TABLE seller_profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
*/

/*
  Run in Supabase SQL editor:
  ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]';
*/

/*
  Run in Supabase SQL editor:
  ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_hidden
  BOOLEAN DEFAULT false;
*/

// ═══════════════════════════════════
// HTML SAFETY
// Anything typed by a buyer or seller must go
// through these before it is put into innerHTML.
// ═══════════════════════════════════
function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Only http(s), uploaded-preview (data:/blob:) image URLs
function safeUrl(u) {
  const s = String(u ?? '').trim();
  return /^(https?:|data:image\/|blob:)/i.test(s) ? esc(s) : '';
}

// For url('...') inside a style attribute
function cssUrl(u) {
  return safeUrl(u).replace(/&#39;/g, '%27')
    .replace(/\(/g, '%28').replace(/\)/g, '%29');
}

// A JS string argument inside an onclick="..." attribute
function jsArg(v) {
  return esc(JSON.stringify(String(v ?? '')));
}

// Always format Indian numbers for wa.me (+91)
function waPhone(raw) {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91'))
    return digits;
  if (digits.length === 10)
    return '91' + digits;
  return digits;
}


// ── WhatsApp handoff + order persistence ──
// Phones/tablets: navigate the current tab (a new tab leaves a blank
// about:blank tab behind in Chrome). Desktop: keep opening a new tab.
function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPadOS
}
function openWhatsApp(url) {
  if (isMobileDevice()) window.location.href = url;
  else window.open(url, '_blank');
}

const PENDING_ORDERS_KEY = 'nukkad_pending_orders';
const PENDING_MAX_ATTEMPTS = 5;
const PENDING_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function newOrderId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  });
}
function readPendingOrders() {
  try { return JSON.parse(localStorage.getItem(PENDING_ORDERS_KEY) || '[]'); }
  catch (e) { return []; }
}
function writePendingOrders(list) {
  try {
    if (list.length) localStorage.setItem(PENDING_ORDERS_KEY, JSON.stringify(list));
    else localStorage.removeItem(PENDING_ORDERS_KEY);
  } catch (e) { console.error('Pending orders storage error:', e); }
}
function dropPendingOrder(id) {
  writePendingOrders(readPendingOrders().filter(o => o.row.id !== id));
}

// Insert one order row. Returns true if it is saved (a duplicate id
// counts as saved). Never throws.
async function insertOrderRow(row) {
  try {
    let { error } = await sb.from('orders').insert(row);
    // id column is not a uuid — retry once without the client id
    if (error && error.code === '22P02') {
      const { id, ...noId } = row;
      ({ error } = await sb.from('orders').insert(noId));
    }
    if (!error || error.code === '23505') return true;
    console.error('Order save failed:', error);
  } catch (e) {
    console.error('Order save failed:', e);
  }
  return false;
}

// Queue the order locally first, then save it. It leaves the queue
// only once saved, so a closed tab or dead network can't lose it.
async function saveOrder(row) {
  const list = readPendingOrders();
  list.push({ row, attempts: 0, createdAt: Date.now() });
  writePendingOrders(list);
  const ok = await insertOrderRow(row);
  if (ok) dropPendingOrder(row.id);
  return ok;
}

// Wait for the save, but never keep the buyer from WhatsApp for long.
// Only needed on phones, where we navigate away from the page.
async function saveOrderBeforeLeaving(row) {
  const saving = saveOrder(row);
  if (isMobileDevice()) {
    await Promise.race([saving, new Promise(r => setTimeout(r, 1500))]);
  }
}

let _flushingOrders = false;
async function flushPendingOrders() {
  if (_flushingOrders || navigator.onLine === false) return;
  _flushingOrders = true;
  try {
    for (const item of readPendingOrders()) {
      const stale = Date.now() - item.createdAt > PENDING_MAX_AGE || item.attempts >= PENDING_MAX_ATTEMPTS;
      if (stale) { dropPendingOrder(item.row.id); continue; }
      if (await insertOrderRow(item.row)) { dropPendingOrder(item.row.id); continue; }
      writePendingOrders(readPendingOrders().map(o =>
        o.row.id === item.row.id ? { ...o, attempts: o.attempts + 1 } : o));
    }
  } finally { _flushingOrders = false; }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') flushPendingOrders();
});
setTimeout(flushPendingOrders, 3000);

// ═══════════════════════════════════
// STATE
// ═══════════════════════════════════
let USER = {name:'',email:'',phone:'',area:'',city:''};
let NS = {brand_name:'',emoji:'🌿',category:'',tagline:'',city:'',whatsapp:'',handle:'',bg_idx:0};
let NSProducts = [];
let pc = 0;
let curStore = null;
let allStores = [];
let filteredStores = [];
let productImageFiles = {}; // { prodId: File }

// ═══════════════════════════════════
// INIT
// ═══════════════════════════════════
// Landing page sample-store cards: every live store, so Praveen can
// demo any of them without logging in. Fetched once, never blocks render;
// the two cards in home.html stay if the fetch fails.
async function loadSampleStoreCards() {
  try {
    const rows = await proxyFetch(
      '/rest/v1/stores?select=handle,brand_name,logo_url,deleted_at,products(count)');
    if (!Array.isArray(rows)) return;
    const live = rows.filter(r => r.handle && !r.deleted_at);
    if (!live.length) return;
    // Biggest stores first: the best ones to show
    const count = r => (r.products && r.products[0] && r.products[0].count) || 0;
    live.sort((a, b) => count(b) - count(a));
    const wrap = document.getElementById('lp-sample-cards');
    if (!wrap) return;
    wrap.textContent = '';
    live.forEach(r => {
      const name = r.brand_name || r.handle;
      const card = document.createElement('a');
      card.className = 'lp-sample-card';
      card.dataset.handle = r.handle;
      card.href = '/?store=' + encodeURIComponent(r.handle);
      card.addEventListener('click', e => {
        e.preventDefault();
        ensureStoreLoaded(r.handle)
          .then(st => { if (st) openStore(r.handle); else showToast('Store not found'); })
          .catch(() => showToast('Could not load store'));
      });
      const logoEl = document.createElement('span');
      logoEl.className = 'lp-sample-logo';
      logoEl.textContent = [...name.trim()][0]?.toUpperCase() || '?';
      const nameEl = document.createElement('span');
      nameEl.className = 'lp-sample-name';
      nameEl.textContent = name;
      card.append(logoEl, nameEl);
      if (r.logo_url) {
        const img = new Image();
        img.alt = name;
        img.decoding = 'async'; // decode off the main thread
        // Not lazy: a lazy image that isn't on the page yet may never load
        img.onload = () => { logoEl.textContent = ''; logoEl.appendChild(img); };
        img.src = safeUrl(r.logo_url)
          .replace(/&amp;/g, '&').replace(/&#39;/g, '%27');
      }
      wrap.appendChild(card);
    });
  } catch (e) {
    console.warn('Sample stores:', e);
  }
}

const initializeApp = async () => {
  buildEmojiPicker();
  loadSampleStoreCards();

  // Handle password reset redirect
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('reset') === 'true') {
    window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    // Wait for Supabase session to load, then show reset form
    setTimeout(() => { openAuthModal('reset'); }, 500);
  }

  const params = new URLSearchParams(
    window.location.search);
  const customerParam = params.get('customer');
  const storeParam = params.get('store');
  const productParam = params.get('product');

  if (storeParam && !params.get('page')) {
    // Direct store link — fetch store WITHOUT
    // waiting for auth or loadStores.
    // iOS Safari/Chrome bug: getSession() returns
    // null on first load. Public store data does
    // NOT need auth — fetch immediately.
    // Run auth and loadStores in background.
    loadStores().catch(console.warn);
    initAuth().catch(console.warn);

    // Small delay to let Supabase client init
    await new Promise(r => setTimeout(r, 100));

    try {
      // Use Cloudflare Worker proxy
      // Safari sees thenukkad.store — first party
      // ITP cannot block it
      const stores = await proxyFetch(
        '/rest/v1/stores?handle=eq.' +
        encodeURIComponent(storeParam) +
        '&select=*'
      );
      const freshStore = Array.isArray(stores)
        ? stores[0] : null;

      if (!freshStore) {
        await loadStores();
        await initAuth();
        showToast('Store not found');
        showPg('home');
        return;
      }

      // Fetch products via proxy
      const products = await proxyFetch(
        '/rest/v1/products?store_handle=eq.' +
        encodeURIComponent(storeParam) +
        '&select=*&order=created_at.asc'
      );
      freshStore.products = Array.isArray(products)
        ? products.filter(p => !p.is_hidden) : [];

      // Update cache
      const ei = allStores.findIndex(
        s => s.handle === storeParam);
      if (ei > -1) allStores[ei] = freshStore;
      else allStores.push(freshStore);

      // Open store immediately
      await openStore(storeParam);
      if (productParam) {
        openProductDetail(storeParam, productParam);
      }

      // Load auth in background
      loadStores().catch(console.warn);
      initAuth().catch(console.warn);

    } catch(e) {
      console.error('Store link error:', e);
      // Fallback to direct Supabase
      try {
        const { data: freshStore } = await sb
          .from('stores')
          .select('*, products(*)')
          .eq('handle', storeParam)
          .single();
        if (freshStore) {
          freshStore.products =
            freshStore.products || [];
          const ei = allStores.findIndex(
            s => s.handle === storeParam);
          if (ei > -1) allStores[ei] = freshStore;
          else allStores.push(freshStore);
          await openStore(storeParam);
          if (productParam) {
            openProductDetail(
              storeParam, productParam);
          }
        } else {
          showPg('home');
        }
      } catch(e2) {
        showToast('Could not load store');
        showPg('home');
      }
    }

  } else if (customerParam) {
    await loadStores();
    await initAuth();
    await loadCustomerProfile(customerParam);

  } else {
    await loadStores();
    await initAuth();

    const lastRaw = localStorage.getItem(
      'nukkad_last_page');
    const last = lastRaw
      ? JSON.parse(lastRaw) : null;

    if (last && last.page === 'store' &&
        last.store) {
      const s = allStores.find(
        x => x.handle === last.store);
      if (s) {
        await openStore(last.store);
      } else {
        showPg('home');
      }
    } else if (last && last.page &&
               last.page !== 'create' &&
               last.page !== 'market') {
      showPg(last.page);
    } else {
      showPg('home');
    }

    if (window.location.search) {
      history.replaceState(
        { page: last?.page || 'home' },
        '',
        window.location.pathname
      );
    }
  }
};

if (document.readyState === 'complete') {
  window.setTimeout(initializeApp, 0);
} else {
  window.addEventListener('load', initializeApp, { once: true });
}

window.addEventListener('popstate', (e) => {
  // Photo viewer open — back only closes the viewer
  if (ivHandlePopState(e)) return;
  const state = e.state || {};
  const page = state.page || 'home';

  // Going back from product detail → restore store
  if (page === 'product' && state.store) {
    document.getElementById('product-detail').classList.remove('open');
    document.getElementById('chat-fab').classList.add('visible');
    window.scrollTo(0,0);
    return;
  }

  // Going back to store page
  if (page === 'store' && state.store) {
    document.getElementById('product-detail').classList.remove('open');
    openStore(state.store);
    window.scrollTo(0,0);
    return;
  }

  // All other pages
  document.querySelectorAll('.pg').forEach(p => p.classList.remove('on'));
  document.getElementById('pg-' + page)?.classList.add('on');
  document.getElementById('bottom-nav').style.display = page === 'create' ? 'none' : 'flex';
  document.querySelectorAll('.bn').forEach(b => b.classList.remove('on'));
  const bn = document.getElementById('bn-' + page);
  if (bn) bn.classList.add('on');
  document.getElementById('product-detail').classList.remove('open');
  document.getElementById('chat-fab').classList.remove('visible');
  closeChatWidget();
  window.scrollTo(0, 0);
  // Returning to admin panel — always reload fresh
  if (page === 'admin') loadAdminData({ reset: true });
});

async function loadCustomerProfile(profileId) {
  showPg('customer');
  try {
    const { data, error } = await sb.from('seller_profiles').select('*').eq('id', profileId).single();
    if (error || !data) {
      document.getElementById('cp-name').textContent = 'Profile not found';
      return;
    }
    const initial = data.name ? data.name.charAt(0).toUpperCase() : '?';
    document.getElementById('cp-avatar').textContent = initial;
    document.getElementById('cp-name').textContent = data.name || 'Customer';
    document.getElementById('cp-phone').textContent = data.phone || '—';
    const loc = [data.area, data.city].filter(Boolean).join(', ');
    document.getElementById('cp-location').textContent = loc || '—';
    document.title = (data.name || 'Customer') + ' — Nukkad';

    // Load order history for this customer profile
    try {
      const { data: orders } = await sb
        .from('orders')
        .select('*')
        .eq('buyer_id', profileId)
        .order('created_at', { ascending: false });

      const section = document.getElementById('cp-orders-section');
      const list = document.getElementById('cp-orders-list');

      if (orders && orders.length > 0) {
        section.style.display = 'block';
        list.innerHTML = orders.map(o => {
          const date = new Date(o.created_at).toLocaleDateString('en-IN', {
            day:'numeric', month:'short', year:'numeric'
          });
          return `<div class="oh-card">
            <div class="oh-left">
              <div class="oh-product">${esc(o.product_name)}</div>
              <div class="oh-store">from ${esc(o.store_name)}</div>
              <div class="oh-price">₹${esc(o.product_price)}</div>
              <div class="oh-date">${date}</div>
            </div>
            <span class="oh-status ${esc(o.status)}">${
              o.status === 'accepted' ? '✓ Confirmed' :
              o.status === 'declined' ? 'Declined' : 'Pending'
            }</span>
          </div>`;
        }).join('');
      } else {
        section.style.display = 'block';
        list.innerHTML = '<div class="oh-empty">No orders yet 🛍️</div>';
      }
    } catch(err) {
      console.error('Customer orders error:', err);
    }
  } catch(e) {
    console.error('loadCustomerProfile error:', e);
  }
}

async function loadMyOrders() {
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  const profileId = saved.profileId;
  const list = document.getElementById('my-orders-list');
  if (!list) return;

  if (!profileId) {
    list.innerHTML = '<div class="oh-empty">Log in to see your orders</div>';
    return;
  }

  try {
    const { data: orders, error } = await sb
      .from('orders')
      .select('*')
      .eq('buyer_id', profileId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (orders && orders.length > 0) {
      list.innerHTML = orders.map(o => {
        const date = new Date(o.created_at).toLocaleDateString('en-IN', {
          day:'numeric', month:'short', year:'numeric'
        });
        return `<div class="oh-card">
          <div class="oh-left">
            <div class="oh-product">${esc(o.product_name)}</div>
            <div class="oh-store">from ${esc(o.store_name)}</div>
            <div class="oh-price">₹${esc(o.product_price)}</div>
            <div class="oh-date">${date}</div>
          </div>
          <span class="oh-status ${esc(o.status)}">${
            o.status === 'accepted' ? '✓ Confirmed' :
            o.status === 'declined' ? 'Declined' : 'Pending'
          }</span>
        </div>`;
      }).join('');
    } else {
      list.innerHTML = '<div class="oh-empty">No orders yet — start shopping! 🛍️</div>';
    }
  } catch(err) {
    console.error('My orders error:', err);
    list.innerHTML = '<div class="oh-empty">Could not load orders</div>';
  }
}

async function loadStores() {
  try {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(
        new Error('timeout')), 8000));
    const fetchReq = sb
      .from('stores')
      .select('*, products(*)')
      .order('created_at', { ascending: false });
    const { data: storesData, error } =
      await Promise.race([fetchReq, timeout]);
    if (error) throw error;
    // Real stores only: Explore is public, so no demo (SEEDS) stores.
    // Deleted stores only reach the admin; they belong in the admin panel
    allStores = (storesData || []).filter(s => !s.deleted_at);
  } catch(e) {
    console.error('Supabase load error:', e);
    allStores = []; // never show demo stores as if they were real
  }
  filteredStores = [...allStores];
  renderMarket(filteredStores);
}

// ═══════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════
function showPg(name) {
  // Remember position for refresh
  if (name === 'create' || name === 'admin') {
    localStorage.removeItem('nukkad_last_page');
  } else {
    localStorage.setItem('nukkad_last_page',
      JSON.stringify({ page: name }));
  }
  history.pushState({page: name}, '', '/?page=' + name);  // ← ADDED THIS
  document.querySelectorAll('.pg').forEach(p => p.classList.remove('on'));
  document.getElementById('pg-' + name).classList.add('on');
  document.getElementById('bottom-nav').style.display = name === 'create' ? 'none' : 'flex';
  document.querySelectorAll('.bn').forEach(b => b.classList.remove('on'));
  const bn = document.getElementById('bn-' + name);
  if (bn) bn.classList.add('on');
  closePanel();
  document.getElementById('product-detail').classList.remove('open');
  // Hide Ask FAB on all pages except store profile
  const fab = document.getElementById('chat-fab');
  if (fab) fab.classList.remove('visible');
  const cartFab = document.getElementById('cart-fab');
  if (cartFab) cartFab.classList.remove('visible');
  const footer = document.getElementById('site-footer');
  if (footer) footer.style.display = (name === 'home' || name === 'market') ? 'block' : 'none';
  window.scrollTo(0, 0);
}

function openPanel() {
  const fab = document.getElementById('chat-fab');
  if (fab) fab.classList.remove('visible');
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  closeProfileEdit();
  document.getElementById('pp-edit-btn').style.display =
    currentAuthUser ? 'inline-block' : 'none';

  if (!currentAuthUser) {
    // NOT logged in — show login prompt panel
    document.getElementById('pp-av').textContent = '👤';
    document.getElementById('nav-av-btn') && (document.getElementById('nav-av-btn').textContent = '👤');
    document.getElementById('pp-name').textContent = 'Not logged in';
    document.getElementById('pp-email').textContent = '';
    document.getElementById('pp-phone').textContent = '—';
    document.getElementById('pp-area').textContent = '—';
    document.getElementById('pp-city').textContent = '—';
    document.getElementById('pp-store-wrap').innerHTML = `
      <div class="pp-no-store" style="text-align:center;padding:1.5rem 1rem;">
        <div style="font-size:2.5rem;margin-bottom:0.8rem">🔒</div>
        <div style="font-weight:700;color:var(--ink);margin-bottom:0.4rem">Please log in first</div>
        <div style="font-size:0.8rem;color:var(--ink-light);margin-bottom:1.2rem">Log in to manage your store</div>
        <button class="btn-primary" style="font-size:0.85rem;padding:0.7rem 1.5rem;margin:0 auto" onclick="closePanel();openAuthModal('login')">Log In</button>
        <div style="margin-top:0.8rem;font-size:0.78rem;color:var(--ink-light)">New here? <span style="color:var(--earth);font-weight:600;cursor:pointer" onclick="closePanel();openAuthModal('signup')">Sign up free</span></div>
      </div>`;
    document.getElementById('profile-panel').classList.add('open');
    document.getElementById('panel-overlay').classList.add('open');
    return;
  }

  // LOGGED IN
  const initial = saved.name ? saved.name.charAt(0).toUpperCase() : currentAuthUser.email.charAt(0).toUpperCase();
  document.getElementById('pp-av').textContent = initial;
  const ppAv = document.getElementById('pp-av');
  if (saved.avatar_url) {
    ppAv.innerHTML = `<img src="${safeUrl(saved.avatar_url)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
  }
  const ppUploadBtn = document.getElementById('pp-avatar-upload-btn');
  if (ppUploadBtn) ppUploadBtn.style.display = 'flex';
  document.getElementById('nav-av-btn') && (document.getElementById('nav-av-btn').textContent = initial);
  document.getElementById('pp-name').textContent = saved.name || currentAuthUser.email;
  document.getElementById('pp-email').textContent = saved.email || currentAuthUser.email;
  document.getElementById('pp-phone').textContent = saved.phone || '—';
  document.getElementById('pp-area').textContent = saved.area || '—';
  document.getElementById('pp-city').textContent = saved.city || '—';

  const storeWrap = document.getElementById('pp-store-wrap');
  storeWrap.innerHTML = '<div style="font-size:0.8rem;color:var(--ink-light);padding:0.5rem 0">Loading your stores...</div>';
  loadMyStores(storeWrap);

  document.getElementById('profile-panel').classList.add('open');
  document.getElementById('panel-overlay').classList.add('open');
}

function closePanel() {
  document.getElementById('profile-panel').classList.remove('open');
  document.getElementById('panel-overlay').classList.remove('open');
}

// ═══════════════════════════════════
// EDIT PERSONAL DETAILS (My Account)
// ═══════════════════════════════════
function openProfileEdit() {
  if (!currentAuthUser) return;
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  document.getElementById('pe-name').value  = saved.name  || '';
  document.getElementById('pe-phone').value = saved.phone || '';
  document.getElementById('pe-area').value  = saved.area  || '';
  document.getElementById('pe-city').value  = saved.city  || '';
  document.getElementById('pp-details-view').style.display = 'none';
  document.getElementById('pp-details-edit').style.display = 'block';
  document.getElementById('pp-edit-btn').style.visibility = 'hidden';
}

function closeProfileEdit() {
  document.getElementById('pp-details-view').style.display = 'block';
  document.getElementById('pp-details-edit').style.display = 'none';
  document.getElementById('pp-edit-btn').style.visibility = 'visible';
  ['pe-name','pe-phone'].forEach(id =>
    document.getElementById(id).style.borderColor = '');
}

async function saveProfileEdit() {
  if (!currentAuthUser) return;
  const nameEl  = document.getElementById('pe-name');
  const phoneEl = document.getElementById('pe-phone');
  const name  = nameEl.value.trim();
  const phone = phoneEl.value.replace(/[\s-]/g, '');
  const area  = document.getElementById('pe-area').value.trim();
  const city  = document.getElementById('pe-city').value.trim();

  nameEl.style.borderColor = name ? '' : 'var(--rose)';
  phoneEl.style.borderColor = phone ? '' : 'var(--rose)';
  if (!name || !phone) {
    (name ? phoneEl : nameEl).focus();
    showToast('Please fill your name & WhatsApp number');
    return;
  }

  const email = currentAuthUser.email;
  const btn = document.getElementById('pe-save-btn');
  btn.textContent = 'Saving…'; btn.disabled = true;
  const { error } = await sb.from('seller_profiles').upsert(
    { email, name, phone, area, city },
    { onConflict: 'email' }
  );
  btn.textContent = 'Save'; btn.disabled = false;

  if (error) {
    console.error('Profile save error:', error);
    showToast('Save failed: ' + (error.message || error.code || 'unknown error'));
    return;
  }

  // Keep auth metadata in sync — it's the fallback on next login
  sb.auth.updateUser({ data: { name, phone, area, city } })
    .then(({ error: metaErr }) => {
      if (metaErr) console.warn('Auth metadata update failed:', metaErr);
    });

  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  Object.assign(saved, { name, phone, area, city, email });
  localStorage.setItem('nukkad_user', JSON.stringify(saved));
  USER = saved;

  document.getElementById('pp-name').textContent  = name;
  document.getElementById('pp-phone').textContent = phone;
  document.getElementById('pp-area').textContent  = area || '—';
  document.getElementById('pp-city').textContent  = city || '—';
  const initial = name.charAt(0).toUpperCase();
  if (!saved.avatar_url) document.getElementById('pp-av').textContent = initial;
  const navAv = document.getElementById('nav-av-btn');
  if (navAv) navAv.textContent = initial;

  closeProfileEdit();
  showToast('Details saved!');
}

function goMyStore() {
  if (!currentAuthUser) {
    showToast('Please log in to access your store 🔒');
    setTimeout(() => openAuthModal('login'), 600);
    return;
  }
  const slug = localStorage.getItem('nukkad_store_slug');
  if (slug) {
    openMyStore(null, slug);
  } else {
    openPanel();
  }
  document.querySelectorAll('.bn').forEach(b => b.classList.remove('on'));
  document.getElementById('bn-mystore').classList.add('on');
}

function showProfile() {
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  document.getElementById('pf-name').textContent = saved.name || '—';
  document.getElementById('pf-email').textContent = saved.email || '—';
  document.getElementById('pf-phone').textContent = saved.phone || '—';
  const addr = [saved.area, saved.city].filter(Boolean).join(', ');
  document.getElementById('pf-address').textContent = addr || '—';
  loadMyOrders();
  openPanel();
}
function goHome() { showPg('home'); }

// ═══════════════════════════════════
// MARKETPLACE
// ═══════════════════════════════════
function renderMarket(stores) {
  const grid = document.getElementById('stores-grid');
  document.getElementById('mkt-count').textContent = stores.length + ' stores';
  if (!stores.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🏪</div><div class="empty-title serif">No stores yet</div><p class="empty-sub">Be the first to create a store on Nukkad!</p><button class="btn-primary" onclick="startCreate()">Create My Store →</button></div>`;
    return;
  }
  grid.innerHTML = stores.map(s => {
    const bgColors = BG[s.bg_idx ?? 0];
    const bg = `linear-gradient(145deg, ${bgColors[0]}, ${bgColors[1]}, ${bgColors[2]}, ${bgColors[3]})`;
    const n = (s.products || []).filter(p => !p.is_hidden).length;
    return `<div class="store-card" onclick="openStore(${jsArg(s.handle)})">
      <div class="sc-cover" style="background:${bg}"><div class="sc-avatar">${s.logo_url ? `<img src="${safeUrl(s.logo_url)}" alt="${esc(s.brand_name)}" loading="lazy">` : esc(s.emoji)}</div></div>
      <div class="sc-body">
        <div class="sc-name">${esc(s.brand_name)}</div>
        <div class="sc-tagline">${esc(s.tagline)}</div>
        <div class="sc-tags">
          <span class="sc-tag">${esc(s.category)}</span>
          ${s.city ? `<span class="sc-tag">📍 ${esc(s.city)}</span>` : ''}
        </div>
        <div class="sc-prods">🛍️ ${n} product${n !== 1 ? 's' : ''}</div>
        <div class="sc-wa-badge">💬 Orders via WhatsApp</div>
      </div>
    </div>`;
  }).join('');
}

function doFilter(cat, el) {
  document.querySelectorAll('.fchip').forEach(c => c.classList.remove('on'));
  el.classList.add('on');
  if (cat === 'all') { filteredStores = [...allStores]; renderMarket(filteredStores); return; }
  const map = {hair:'hair',food:'food',baked:'baked',clothing:'clothing',decor:'decor',jewellery:'jewellery',herbal:'herbal'};
  filteredStores = allStores.filter(s => s.category.toLowerCase().includes(map[cat]||cat));
  renderMarket(filteredStores);
}

function doSearch() {
  const q = document.getElementById('search-inp').value.trim().toLowerCase();
  if (!q) { filteredStores = [...allStores]; renderMarket(filteredStores); return; }
  // Every word must match somewhere: "cake thane" finds a Thane baker
  const words = q.split(/\s+/);
  filteredStores = allStores.filter(s => {
    const text = [s.brand_name, s.handle, s.tagline, s.category, s.city,
      ...(s.products || []).filter(p => !p.is_hidden).map(p => p.name)]
      .filter(Boolean).join(' ').toLowerCase();
    return words.every(w => text.includes(w));
  });
  renderMarket(filteredStores);
}

// ═══════════════════════════════════
// STORE VIEW
// ═══════════════════════════════════
// Seller story snippets by category — gives stores a human voice on day 1
const STORE_STORIES = {
  'Hair & Skincare': 'Started mixing oils in my kitchen after struggling with hair fall for years. Every product is something I made for myself first — tested, trusted, then shared.',
  'Home-cooked Food': 'Cooking has been my love language since childhood. During the pandemic I started packing tiffins for neighbours, and the response was overwhelming. This is that kitchen, now open to you.',
  'Baked Goods': 'Every order is baked fresh, the morning it ships. No freezer stock, no shortcuts — just real ingredients and a very warm oven.',
  'Handmade Clothing': 'I learnt to stitch watching my grandmother. Every piece takes 2–4 days to make. When you wear it, you carry a little of that patience with you.',
  'Home Decor': 'I make things I would want in my own home — things with texture, warmth, and a story. Nothing mass-produced, nothing disposable.',
  'Jewellery': 'Each piece starts as a sketch at 6am, before the house wakes up. I work in small batches so every order gets the attention it deserves.',
  'Herbal Products': 'My grandmother had a remedy for everything. I spent years learning those recipes — and now I make them available to anyone who wants to go back to basics.',
};

async function openStore(handle) {
  const s = allStores.find(x => x.handle === handle);
  if (!s) return;
  curStore = s;

  // Clear cart if opening a different store
  if (_cartStoreHandle && _cartStoreHandle !== handle) {
    _cart = [];
    _cartStoreHandle = null;
    const fab = document.getElementById('cart-fab');
    if (fab) fab.classList.remove('visible');
  }

  // Remember store position for refresh
  localStorage.setItem('nukkad_last_page',
    JSON.stringify({ page: 'store', store: handle }));

  // Fetch live status from Supabase (real-time toggle)
  try {
    // Capped so a slow network never blocks opening —
    // we fall back to the data already in memory
    const { data: freshStore, error: fetchErr } = await withTimeout(sb
      .from('stores')
      .select('logo_url, story, cover_photos')
      .eq('handle', handle)
      .single(), 3000);
    if (fetchErr) {
      console.warn('Store fetch error:', fetchErr.message);
    }
    if (freshStore) {
      if (freshStore.logo_url) s.logo_url = freshStore.logo_url;
      if (freshStore.story) s.story = freshStore.story;
      if (freshStore.cover_photos) s.cover_photos = freshStore.cover_photos;
      curStore = s;
    }
  } catch(e) {
    console.warn('Could not fetch live store data:', e);
  }

  // Cover
  const bgColors = BG[s.bg_idx ?? 0];
  const gradientStr = `linear-gradient(135deg, ${bgColors[0]}, ${bgColors[1]}, ${bgColors[2]}, ${bgColors[3]}, ${bgColors[0]})`;
  document.getElementById('sv-cover').style.background = gradientStr;
  document.getElementById('sv-cover').style.backgroundSize = '300% 300%';

  // Render cover wall
  // (bubbles or photos depending on store)
  renderCoverWall(s);

  // Avatar + name + location
  const avEl = document.getElementById('sv-av');
  if (s.logo_url) {
    avEl.innerHTML = `<img src="${safeUrl(s.logo_url)}" alt="${esc(s.brand_name)}">`;
  } else {
    avEl.textContent = s.emoji;
  }
  document.getElementById('sv-name').textContent = s.brand_name;
  const locParts = [s.area, s.city].filter(Boolean);
  document.getElementById('sv-location').textContent = locParts.length ? '📍 ' + locParts.join(', ') : '';

  // Tagline
  document.getElementById('sv-tagline').textContent = '';

  // Badges
  document.getElementById('sv-badges').innerHTML = '';

  // Story section — use store's own story or fallback by category
  const rawCat = (s.category || '').replace(/^[\p{Emoji}\s]+/u,'').trim();
  const storyText = s.story || STORE_STORIES[rawCat] || 'Every product here is made with care, in small batches, by hand. Thank you for supporting a home-based business.';
  document.getElementById('sv-story-text').textContent = storyText;
  document.getElementById('sv-story').style.display = 'flex';

  // Products — photo-first
  const allProds = s.products || [];
  const _ownerEmail = currentAuthUser ? currentAuthUser.email : null;
  const _isOwner = _ownerEmail && s.owner_email && _ownerEmail === s.owner_email;

  // ── Owner detection ──────────────────────────
  // Use email match (_isOwner) as primary check.
  // Fall back to slug/my_stores array for cases
  // where owner_email is missing from old stores.
  const mySlug = localStorage.getItem('nukkad_store_slug');
  const myStores = JSON.parse(localStorage.getItem('nukkad_my_stores') || '[]');
  const finalOwner = _isOwner ||
    mySlug === handle ||
    myStores.includes(handle) ||
    adminIsOwner(handle);

  // Show all products to owner, hide is_hidden products from buyers
  const prods = finalOwner
    ? allProds
    : allProds.filter(p => !p.is_hidden);

  const hiddenCount = finalOwner
    ? allProds.filter(p => p.is_hidden).length
    : 0;
  document.getElementById('sv-prod-title').textContent = hiddenCount > 0
    ? `Products (${prods.length} · ${hiddenCount} hidden)`
    : `Products (${prods.length})`;

  document.getElementById('sv-prod-grid').innerHTML = prods.map((p,i) => {
    const pId = p.id || `seed_${i}`;
    const imgHtml = p.image_url
      ? `<div class="sv-prod-img"><div class="img-blur-bg" style="background-image:url('${cssUrl(p.image_url)}')"></div><img src="${safeUrl(p.image_url)}" alt="${esc(p.name)}" loading="lazy"></div>`
      : `<div class="sv-prod-img" style="font-size:3rem;">${esc(s.emoji)}</div>`;
    return `<div class="sv-prod-card" onclick="openProductDetail(${jsArg(handle)},${jsArg(pId)})" style="${p.is_hidden && finalOwner ? 'opacity:0.45;' : ''}">
      ${imgHtml}
      <div class="sv-prod-body">
        <div class="sv-prod-name">${esc(p.name)}</div>
        <div class="sv-prod-desc">${esc(p.description)}</div>
        <div class="sv-prod-footer">
          <span class="sv-prod-price">₹${esc(p.price)}</span>
          ${finalOwner
            ? `<button class="sv-edit-btn" onclick="openEditProduct(event,${jsArg(handle)},${jsArg(pId)})">✏️ Edit</button>`
            : `<div style="display:flex;gap:0.35rem;"><div class="sv-cart-ctl" data-product-name="${esc(p.name)}"><button class="sv-cart-btn" id="cart-btn-${esc(pId)}" onclick="addToCart(event,${esc(JSON.stringify(p))},${jsArg(handle)})">Add</button><div class="sv-qty"><button class="sv-qty-btn" aria-label="Remove one" onclick="cardStep(event,this,-1)">−</button><span class="sv-qty-num"></span><button class="sv-qty-btn" aria-label="Add one" onclick="cardStep(event,this,1)">+</button></div></div></div>`
          }
        </div>
      </div>
    </div>`;
  }).join('');
  updateCartButtons(); // cart kept when reopening the same store

  if (finalOwner) {
    document.getElementById('sv-prod-grid').innerHTML += `<div class="sv-prod-card" onclick="showAddProductModal()" style="display:flex;align-items:center;justify-content:center;min-height:240px;border:2px dashed var(--border);background:transparent;cursor:pointer;"><div style="text-align:center;color:var(--ink-light);"><div style="font-size:2rem;margin-bottom:0.4rem">+</div><div style="font-size:0.82rem;font-weight:600;">Add product</div></div></div>`;
  }

  if (prods.length === 0 && !finalOwner) {
    document.getElementById('sv-prod-grid').innerHTML =
      `<div style="grid-column:1/-1;text-align:center;
                   padding:2.5rem 1rem;color:var(--ink-faint);">
        <div style="font-size:2.5rem;margin-bottom:0.6rem">🌿</div>
        <div style="font-size:0.9rem;font-weight:600;
                    color:var(--ink-light);margin-bottom:0.3rem">
          Setting up catalog
        </div>
        <div style="font-size:0.8rem;">
          This seller is adding their products — check back soon!
        </div>
      </div>`;
  }

  // Add product button
  document.getElementById('sv-add-prod-btn').style.display = finalOwner ? 'block' : 'none';

  // Cover edit button
  const coverEditBtn = document.getElementById('cover-edit-btn');
  if (coverEditBtn) {
    coverEditBtn.style.display = finalOwner ? 'block' : 'none';
  }

  // Logo upload button
  const uploadBtn = document.getElementById('sv-avatar-upload-btn');
  if (uploadBtn) {
    uploadBtn.style.display = finalOwner ? 'flex' : 'none';
  }

  // Dashboard is now in slide panel —
  // no inline dashboard on store page
  // Just pre-load the data silently for owners
  if (finalOwner) {
    loadSellerDashboard(handle);
  }

  // Dashboard button (opens slide panel)
  const dashBtn = document.getElementById('sv-dash-btn');
  if (dashBtn) {
    dashBtn.style.display = finalOwner ? 'inline-flex' : 'none';
  }

  // Story card button (owner only)
  const storyCardBtn = document.getElementById('sv-story-card-btn');
  if (storyCardBtn) {
    storyCardBtn.style.display = finalOwner ? 'inline-flex' : 'none';
  }

  // Story edit button
  const storyEditBtn = document.getElementById('sv-story-edit-btn');
  if (storyEditBtn) {
    storyEditBtn.style.display = finalOwner ? 'inline-block' : 'none';
  }

  // Reset enquiry form
  document.getElementById('enq-sheet-form').style.display = 'block';
  document.getElementById('enq-success').style.display = 'none';
  // Pre-fill enquiry form from buyer localStorage
  const _buyer = getBuyer();
  const _eqName = document.getElementById('eq-name');
  const _eqPhone = document.getElementById('eq-phone');
  const _eqProd = document.getElementById('eq-prod');
  const _eqNote = document.getElementById('eq-note');
  if (_eqName) _eqName.value = _buyer?.name || '';
  if (_eqPhone) _eqPhone.value = _buyer?.phone || '';
  if (_eqProd) _eqProd.value = '';
  if (_eqNote) _eqNote.value = '';

  history.pushState({page:'store', store: handle}, '', `/${handle}`);
  document.querySelectorAll('.pg').forEach(p => p.classList.remove('on'));
  document.getElementById('pg-store').classList.add('on');
  document.getElementById('bottom-nav').style.display = 'flex';
  document.getElementById('product-detail').classList.remove('open');
  document.getElementById('chat-fab').classList.add('visible');
  window.scrollTo(0,0);
}

// ═══════════════════════════════════
// AVATAR UPLOAD
// ═══════════════════════════════════

function triggerAvatarUpload() {
  document.getElementById('sv-avatar-file-input').click();
}

async function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file || !curStore) return;
  if (!file.type.startsWith('image/')) {
    showToast('Please select an image file');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('Image must be under 5MB');
    return;
  }
  const prevLogo = curStore.logo_url || null;
  let avatarSettled = false; // upload finished — don't let a late preview overwrite
  const previewReader = new FileReader();
  previewReader.onload = (ev) => {
    if (avatarSettled) return;
    document.getElementById('sv-av').innerHTML =
      `<img src="${safeUrl(ev.target.result)}" alt="">`;
  };
  previewReader.readAsDataURL(file);
  showToast('Processing logo…');
  let logoFile = file;
  try {
    logoFile = await processProductImage(file, 400, 0.90);
  } catch(err) {
    console.warn('Logo processing failed:', err);
  }
  showToast('Uploading logo…');
  try {
    const fileName = `logos/${curStore.handle}_logo_${Date.now()}.jpg`;
    const { data: uploadData, error: uploadError } = await sb.storage
      .from('product-images')
      .upload(fileName, logoFile, { upsert: true });
    if (uploadError) throw uploadError;
    const { data: urlData } = sb.storage
      .from('product-images')
      .getPublicUrl(fileName);
    const logoUrl = urlData.publicUrl;
    const { data: updateData, error: updateError } = await sb
      .from('stores')
      .update({ logo_url: logoUrl })
      .eq('handle', curStore.handle)
      .select('handle');
    if (updateError) throw updateError;
    if (!updateData || updateData.length === 0) {
      throw new Error('Not saved: you may not have permission for this store');
    }
    curStore.logo_url = logoUrl;
    avatarSettled = true;
    const avEl = document.getElementById('sv-av');
    avEl.innerHTML = `<img src="${safeUrl(logoUrl)}"
          alt="${esc(curStore.brand_name)}"
          style="width:100%;height:100%;
                 object-fit:cover;
                 border-radius:50%;">`;
    const storeIdx = allStores.findIndex(s => s.handle === curStore.handle);
    if (storeIdx > -1) allStores[storeIdx].logo_url = logoUrl;
    showToast('Logo updated! 🎉');
  } catch(err) {
    console.error('Avatar upload error:', err);
    avatarSettled = true;
    const avRevert = document.getElementById('sv-av');
    if (prevLogo) {
      avRevert.innerHTML = `<img src="${safeUrl(prevLogo)}" alt="">`;
    } else {
      avRevert.textContent = curStore.emoji;
    }
    showToast(String(err.message).startsWith('Not saved')
      ? err.message : 'Upload failed — please try again');
  }
  event.target.value = '';
}

// ═══════════════════════════════════
// COVER WALL SYSTEM
// ═══════════════════════════════════

let _coverPhotos    = []; // current store cover URLs
let _coverSlotIdx   = -1; // which slot is being replaced
let _coverAnimFrame = null;

// ── RENDER COVER ──────────────────
function renderCoverWall(store) {
  const wall = document.getElementById('sv-cover-wall');
  if (!wall) return;
  wall.innerHTML = '';

  // Cancel any running animation
  if (_coverAnimFrame) {
    cancelAnimationFrame(_coverAnimFrame);
    _coverAnimFrame = null;
  }

  const photos = store.cover_photos || [];

  if (photos.length > 0) {
    renderPhotoCover(wall, photos);
  } else {
    renderBubbleCover(wall, store.emoji || '🌿', store);
  }
}

// ── BUBBLE ANIMATION (default) ────
function renderBubbleCover(wall, emoji) {
  // Create 12 bubbles with random properties
  const bubbleCount = 12;
  for (let i = 0; i < bubbleCount; i++) {
    const size = 28 + Math.random() * 64; // 28-92px
    const left = 4 + Math.random() * 88;  // 4-92%
    const delay = Math.random() * -18;    // stagger
    const duration = 9 + Math.random() * 14; // 9-23s
    const opacityStart = 0.12 + Math.random() * 0.32;
    const opacityMid   = 0.2  + Math.random() * 0.35;

    const bub = document.createElement('div');
    bub.className = 'cover-bubble';
    // Calculate travel distance:
    // cover height (260px) + bubble size + buffer
    // Use negative px value to go upward
    const coverH = wall.offsetHeight || 260;
    const travel = -(coverH + size + 20);

    bub.style.cssText = `
      width:${size}px;
      height:${size}px;
      left:${left}%;
      bottom:${-size}px;
      font-size:${size * 0.55}px;
      background:rgba(255,255,255,${0.04 + Math.random() * 0.08});
      border:1px solid rgba(255,255,255,${0.1 + Math.random() * 0.15});
      animation-duration:${duration}s;
      animation-delay:${delay}s;
      --bub-opacity-start:${opacityStart};
      --bub-opacity-mid:${opacityMid};
      --bub-travel:${travel}px;
    `;
    if (curStore?.logo_url) {
      const img = document.createElement('img');
      img.src = curStore.logo_url;
      img.style.cssText = `
        width:100%;
        height:100%;
        object-fit:cover;
        border-radius:50%;
        opacity:0.85;
      `;
      bub.textContent = '';
      bub.appendChild(img);
    } else {
      bub.textContent = emoji;
    }
    wall.appendChild(bub);
  }
}

// ── PHOTO DRIFT ANIMATION ─────────
function renderPhotoCover(wall, photos) {
  if (!photos || photos.length === 0) return;

  const coverH = wall.offsetHeight || 260;
  // Each photo is square, height = cover height
  const photoSize = coverH;
  const gap = 12;

  // Create a film strip track
  // We duplicate the photos so the scroll
  // loops seamlessly — original + clone
  const track = document.createElement('div');
  track.style.cssText = `
    position:absolute;
    top:0;left:0;
    display:flex;
    align-items:stretch;
    height:100%;
    animation:filmScroll linear infinite;
    animation-duration:${photos.length * 4}s;
    will-change:transform;
  `;

  // Build the photo set twice for seamless loop
  const allPhotos = [...photos, ...photos];

  allPhotos.forEach((url, i) => {
    const img = document.createElement('img');
    img.src = url;
    img.style.cssText = `
      width:${photoSize}px;
      height:${photoSize}px;
      object-fit:cover;
      flex-shrink:0;
      margin-right:${gap}px;
      border-radius:0;
      display:block;
    `;
    track.appendChild(img);
  });

  wall.appendChild(track);

  // Set track width to exactly 2x content
  // so loop is seamless
  const totalW = allPhotos.length *
    (photoSize + gap);
  track.style.width = totalW + 'px';
}

// ── COVER EDITOR ──────────────────
function openCoverEditor() {
  _coverPhotos = [...(curStore?.cover_photos || [])];
  renderCoverPhotoGrid();
  document.getElementById('cover-editor-overlay').style.display = 'flex';
}

function closeCoverEditor() {
  document.getElementById('cover-editor-overlay').style.display = 'none';
}

function renderCoverPhotoGrid() {
  const grid = document.getElementById('cover-photo-grid');
  grid.innerHTML = '';
  const maxSlots = 8;

  for (let i = 0; i < maxSlots; i++) {
    const slot = document.createElement('div');
    slot.className = 'cover-photo-slot';
    const url = _coverPhotos[i];

    if (url) {
      slot.innerHTML = `
        <img src="${safeUrl(url)}" alt="Cover photo">
        <div class="cover-slot-actions">
          <button class="cover-slot-rep"
                  onclick="replaceCoverSlot(${i})"
                  title="Replace">✏️</button>
          <button class="cover-slot-del"
                  onclick="deleteCoverSlot(${i})"
                  title="Remove">✕</button>
        </div>`;
    } else {
      slot.innerHTML = `
        <div class="slot-add">
          <span style="font-size:1.6rem">+</span>
          <span>Add photo</span>
        </div>`;
      slot.onclick = () => triggerCoverUpload(i);
    }
    grid.appendChild(slot);
  }
}

function triggerCoverUpload(slotIdx) {
  _coverSlotIdx = slotIdx;
  document.getElementById('cover-file-input').click();
}

function replaceCoverSlot(slotIdx) {
  _coverSlotIdx = slotIdx;
  document.getElementById('cover-file-input').click();
}

function deleteCoverSlot(slotIdx) {
  _coverPhotos.splice(slotIdx, 1);
  renderCoverPhotoGrid();
}

async function handleCoverPhotoUpload(event) {
  const picked = event.target.files[0];
  event.target.value = '';
  if (!picked || !curStore) return;
  // Same square crop as product photos, so every
  // cover tile is filled edge to edge (no bars)
  const file = await cropProductPhoto(picked);
  if (!file) return;
  showToast('Processing photo…');
  try {
    const processed = file._cropped ? file :
      await processProductImage(file, 600, 0.88);
    const fileName = `covers/${curStore.handle}_${Date.now()}_${_coverSlotIdx}.${cropExt(processed)}`;
    const { error: upErr } = await sb.storage
      .from('product-images')
      .upload(fileName, processed, { upsert: true });
    if (upErr) throw upErr;
    const { data: urlData } = sb.storage
      .from('product-images')
      .getPublicUrl(fileName);
    if (_coverSlotIdx >= 0) {
      _coverPhotos[_coverSlotIdx] = urlData.publicUrl;
    } else {
      _coverPhotos.push(urlData.publicUrl);
    }
    renderCoverPhotoGrid();
    showToast('Photo added ✓');
  } catch(err) {
    console.error('Cover upload error:', err);
    showToast('Upload failed — try again');
  }
}

async function saveCoverPhotos() {
  if (!curStore) return;
  const btn = document.getElementById('cover-save-btn');
  btn.textContent = 'Saving…';
  btn.disabled = true;

  // Filter out empty slots
  const photos = _coverPhotos.filter(Boolean);

  const { data, error } = await sb
    .from('stores')
    .update({ cover_photos: photos })
    .eq('handle', curStore.handle)
    .select('handle');

  if (error || !data || data.length === 0) {
    showToast(error
      ? 'Save failed: ' + error.message
      : 'Not saved: you may not have permission for this store');
    btn.textContent = 'Save cover';
    btn.disabled = false;
    return;
  }

  // Update local cache
  curStore.cover_photos = photos;
  const idx = allStores.findIndex(s => s.handle === curStore.handle);
  if (idx > -1) allStores[idx].cover_photos = photos;

  // Re-render cover wall
  renderCoverWall(curStore);

  btn.textContent = 'Save cover';
  btn.disabled = false;
  closeCoverEditor();
  showToast('Cover saved! 🎉');
}

async function resetCoverPhotos() {
  if (!confirm('Remove all cover photos? Default bubble animation will show instead.')) return;

  _coverPhotos = [];
  renderCoverPhotoGrid();
}

// ═══════════════════════════════════
// OWNER PRODUCT EDIT
// ═══════════════════════════════════

function openEditProduct(e, handle, productId) {
  e.stopPropagation();
  const saveBtn = document.getElementById('epm-save-btn');
  saveBtn.textContent = 'Save'; saveBtn.disabled = false;
  const store = allStores.find(s => s.handle === handle);
  if (!store) return;
  const product = (store.products || []).find(p => String(p.id) === String(productId));
  if (!product) return;
  document.getElementById('epm-prod-id').value = productId;
  document.getElementById('epm-handle').value = handle;
  document.getElementById('epm-name').value = product.name || '';
  document.getElementById('epm-price').value = product.price || '';
  document.getElementById('epm-desc').value = product.description || '';

  const curImgEl = document.getElementById('ep-current-img');
  curImgEl.innerHTML = product.image_url
    ? `<img src="${safeUrl(product.image_url)}"
            style="width:100%;max-height:140px;
                   object-fit:cover;">`
    : '';
  _editExtraFiles = [];
  renderExtraPhotosGrid(product.images || []);

  // Set hide button label
  const hideBtn = document.getElementById('epm-hide-btn');
  if (hideBtn) {
    const isHidden = product.is_hidden === true;
    hideBtn.textContent = isHidden
      ? '👁 Show product'
      : '👁 Hide product';
    hideBtn.style.borderColor = isHidden
      ? 'var(--leaf)' : 'var(--border)';
    hideBtn.style.color = isHidden
      ? 'var(--leaf)' : 'var(--ink-mid)';
  }

  document.getElementById('edit-prod-modal').classList.add('open');
}

let _editExtraPhotos = [];   // saved URLs
let _editExtraFiles  = [];   // pending File objects
let _editExtraSlot   = -1;

// Main photo + this many extras = max photos per product
const MAX_EXTRA_PHOTOS = 1;

function renderExtraPhotosGrid(images) {
  _editExtraPhotos = [...(images || [])];
  const grid = document.getElementById(
    'ep-extra-photos');
  if (!grid) return;
  // Older products may already have more extras than
  // the limit — keep showing them, just no empty slot
  const slotCount = Math.max(
    MAX_EXTRA_PHOTOS, _editExtraPhotos.length);
  grid.innerHTML = '';

  for (let i = 0; i < slotCount; i++) {
    const slot = document.createElement('div');
    slot.style.cssText = `
      aspect-ratio:1;border-radius:8px;
      overflow:hidden;position:relative;
      background:var(--paper-deep);
      border:1.5px dashed var(--border);
      cursor:pointer;display:flex;
      align-items:center;justify-content:center;
      font-size:1.2rem;color:var(--ink-faint);
    `;
    const url = _editExtraPhotos[i];
    if (url) {
      slot.innerHTML = `
        <img src="${safeUrl(url)}"
             style="width:100%;height:100%;
                    object-fit:cover;">
        <button onclick="removeExtraPhoto(${i})"
                style="position:absolute;top:2px;
                       right:2px;background:rgba(
                       220,50,50,0.85);color:white;
                       border:none;border-radius:50%;
                       width:18px;height:18px;
                       font-size:0.6rem;cursor:pointer;
                       display:flex;align-items:center;
                       justify-content:center;
                       font-weight:700;">✕</button>
      `;
    } else {
      slot.textContent = '+';
      slot.onclick = () => {
        _editExtraSlot = i;
        document.getElementById('ep-extra-file')
          .click();
      };
    }
    grid.appendChild(slot);
  }
}

function removeExtraPhoto(idx) {
  _editExtraPhotos.splice(idx, 1);
  _editExtraFiles.splice(idx, 1);
  renderExtraPhotosGrid(_editExtraPhotos);
}

function extraPhotosFull() {
  if (_editExtraPhotos.filter(Boolean).length <
      MAX_EXTRA_PHOTOS) return false;
  showToast('Maximum 2 photos allowed per product');
  return true;
}

async function handleExtraPhotoUpload(event) {
  const picked = event.target.files[0];
  if (!picked) return;
  event.target.value = '';
  if (extraPhotosFull()) return;
  const file = await cropProductPhoto(picked);
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    if (extraPhotosFull()) return;
    if (_editExtraSlot >= 0 &&
        _editExtraSlot < MAX_EXTRA_PHOTOS) {
      _editExtraFiles[_editExtraSlot] = file;
      _editExtraPhotos[_editExtraSlot] =
        e.target.result;
    } else {
      _editExtraFiles.push(file);
      _editExtraPhotos.push(e.target.result);
    }
    renderExtraPhotosGrid(_editExtraPhotos);
  };
  reader.readAsDataURL(file);
}

// Handle of the store whose product was saved while the
// editor stayed open; the store page refreshes on close
let _editSavedHandle = null;

function closeEditProduct() {
  document.getElementById('edit-prod-modal').classList.remove('open');
  if (_editSavedHandle) {
    const handle = _editSavedHandle;
    _editSavedHandle = null;
    openStore(handle);
  }
}

// Rejects if a network call takes longer than ms,
// so a stalled upload can't leave Save stuck forever
function withTimeout(promise, ms = 60000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('Request timed out')), ms);
    })
  ]).finally(() => clearTimeout(timer));
}

async function saveEditProduct() {
  const productId = document.getElementById('epm-prod-id').value;
  const handle = document.getElementById('epm-handle').value;
  const name = document.getElementById('epm-name').value.trim();
  const price = document.getElementById('epm-price').value.trim();
  const desc = document.getElementById('epm-desc').value.trim();

  if (!name || !price) {
    showToast('Name and price are required');
    return;
  }

  const btn = document.getElementById('epm-save-btn');
  btn.textContent = 'Saving…'; btn.disabled = true;

  try {
    let image_url = null;

    // Check if a new (cropped) image was selected
    const modal2 = document.getElementById('edit-prod-modal');
    const imageFile = modal2._pendingMainPhoto || null;

    if (imageFile) {
      // Validate file
      if (!imageFile.type.startsWith('image/')) {
        showToast('Please select an image file');
        btn.textContent = 'Save'; btn.disabled = false;
        return;
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        showToast('Image must be under 5MB');
        btn.textContent = 'Save'; btn.disabled = false;
        return;
      }

      showToast('Processing image…');
      let fileToUpload = imageFile;
      // Cropped photos are already sized + compressed
      if (!imageFile._cropped) {
        try {
          fileToUpload = await processProductImage(imageFile, 800, 0.85);
        } catch (err) {
          console.warn('Image processing failed, using original:', err);
          // Use original if processing fails
        }
      }

      showToast('Uploading image…');

      const fileName = `products/${handle}_${productId}_${Date.now()}.${cropExt(fileToUpload)}`;

      const { error: upErr } = await withTimeout(sb.storage
        .from('product-images')
        .upload(fileName, fileToUpload, { upsert: true }));

      if (upErr) {
        console.error('Image upload error:', upErr);
        showToast('Image upload failed: ' + upErr.message);
        btn.textContent = 'Save'; btn.disabled = false;
        return;
      }

      const { data: urlData } = sb.storage
        .from('product-images')
        .getPublicUrl(fileName);

      image_url = urlData.publicUrl;
    }

    // Upload any pending extra photo files now
    const finalExtraUrls = [];
    for (let i = 0; i < _editExtraPhotos.length; i++) {
      const url = _editExtraPhotos[i];
      const file = _editExtraFiles[i];

      if (file) {
        // This is a new local file — upload now
        try {
          showToast(`Uploading photo ${i+1}…`);
          const processed = file._cropped ? file :
            await processProductImage(file, 800, 0.85);
          const fileName =
            `products/${handle}_extra_` +
            `${productId}_${i}_${Date.now()}.${cropExt(processed)}`;
          const { error: upErr } = await withTimeout(sb.storage
            .from('product-images')
            .upload(fileName, processed,
              { upsert: true }));
          if (upErr) throw upErr;
          const { data: urlData } = sb.storage
            .from('product-images')
            .getPublicUrl(fileName);
          finalExtraUrls.push(urlData.publicUrl);
        } catch(err) {
          console.error('Extra photo upload err:', err);
          // Skip failed photo, continue saving
        }
      } else if (url && !url.startsWith('data:')) {
        // Already saved Supabase URL — keep it
        finalExtraUrls.push(url);
      }
      // Skip data: URLs without a file (shouldn't happen)
    }

    // Build update object
    const updates = {
      name, price, description: desc,
      images: finalExtraUrls
    };
    if (image_url) updates.image_url = image_url;

    // Save to Supabase
    const { error } = await withTimeout(sb
      .from('products')
      .update(updates)
      .eq('id', productId));

    if (error) {
      console.error('Product update error:', error);
      showToast('Save failed: ' + error.message);
      btn.textContent = 'Save'; btn.disabled = false;
      return;
    }

    // Update local allStores cache
    const store = allStores.find(s => s.handle === handle);
    if (store) {
      const prod = (store.products || []).find(p => String(p.id) === String(productId));
      if (prod) {
        prod.name = name; prod.price = price; prod.description = desc;
        prod.images = finalExtraUrls;
        if (image_url) prod.image_url = image_url;
      }
    }

    // Reset pending photo + file input
    modal2._pendingMainPhoto = null;
    const epImgInput = document.getElementById('ep-image-file');
    if (epImgInput) epImgInput.value = '';

    // Editor now holds the uploaded URLs, so saving
    // again won't re-upload or drop the extra photos
    _editExtraFiles = [];
    renderExtraPhotosGrid(finalExtraUrls);

    // Stay in the editor; store page refreshes on close
    _editSavedHandle = handle;
    btn.textContent = 'Save'; btn.disabled = false;
    showToast('Product saved successfully!');

  } catch (err) {
    console.error('saveEditProduct error:', err);
    showToast('Something went wrong — try again');
    btn.textContent = 'Save'; btn.disabled = false;
  }
}

async function toggleHideProduct() {
  const productId = document.getElementById('epm-prod-id').value;
  const handle = document.getElementById('epm-handle').value;
  if (!productId || !handle) return;

  const store = allStores.find(s => s.handle === handle);
  const product = (store?.products || [])
    .find(p => String(p.id) === String(productId));
  if (!product) return;

  const newHidden = !product.is_hidden;

  const { error } = await sb
    .from('products')
    .update({ is_hidden: newHidden })
    .eq('id', productId);

  if (error) {
    showToast('Could not update — try again');
    return;
  }

  // Update local cache
  product.is_hidden = newHidden;

  // Update button label
  const hideBtn = document.getElementById('epm-hide-btn');
  if (hideBtn) {
    hideBtn.textContent = newHidden
      ? '👁 Show product'
      : '👁 Hide product';
    hideBtn.style.borderColor = newHidden
      ? 'var(--leaf)' : 'var(--border)';
    hideBtn.style.color = newHidden
      ? 'var(--leaf)' : 'var(--ink-mid)';
  }

  showToast(newHidden
    ? 'Product hidden from store'
    : 'Product visible again ✓');

  // Re-render store to reflect change
  _editSavedHandle = null;
  closeEditProduct();
  openStore(handle);
}

async function deleteProduct() {
  const productId = document.getElementById('epm-prod-id').value;
  const handle = document.getElementById('epm-handle').value;
  if (!productId || !handle) return;

  const store = allStores.find(s => s.handle === handle);
  const product = (store?.products || [])
    .find(p => String(p.id) === String(productId));
  const productName = product?.name || 'this product';

  // Confirm before deleting
  if (!confirm(
    `Delete "${productName}"? This cannot be undone.`
  )) return;

  const { error } = await sb
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) {
    showToast('Could not delete — try again');
    console.error('Delete error:', error);
    return;
  }

  // Remove from local cache
  if (store) {
    store.products = (store.products || [])
      .filter(p => String(p.id) !== String(productId));
  }

  showToast('Product deleted ✓');
  _editSavedHandle = null;
  closeEditProduct();
  openStore(handle);
}

async function previewEditImage(event) {
  const picked = event.target.files[0];
  event.target.value = '';
  if (!picked) return;
  const file = await cropProductPhoto(picked);
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('ep-current-img').innerHTML =
      `<img src="${safeUrl(e.target.result)}"
            style="width:100%;max-height:140px;
                   object-fit:contain;border-radius:10px;
                   background:var(--paper-deep);">`;
    // Store file for saveEditProduct
    const modal = document.getElementById('edit-prod-modal');
    modal._pendingMainPhoto = file;
  };
  reader.readAsDataURL(file);
}

// ═══════════════════════════════════
// OWNER STORY EDIT
// ═══════════════════════════════════

function toggleStoryEdit() {
  const textEl    = document.getElementById('sv-story-text');
  const inputEl   = document.getElementById('sv-story-input');
  const actionsEl = document.getElementById('sv-story-actions');
  const btn       = document.getElementById('sv-story-edit-btn');
  inputEl.value = textEl.textContent;
  textEl.style.display    = 'none';
  inputEl.style.display   = 'block';
  actionsEl.style.display = 'flex';
  btn.style.display       = 'none';
}

function cancelStoryEdit() {
  document.getElementById('sv-story-text').style.display    = 'block';
  document.getElementById('sv-story-input').style.display   = 'none';
  document.getElementById('sv-story-actions').style.display = 'none';
  document.getElementById('sv-story-edit-btn').style.display = 'inline-block';
}

async function saveStory() {
  if (!curStore || !curStore.handle) {
    console.warn('saveStory: no store open', curStore);
    showToast('Could not save: no store selected');
    return;
  }
  const story = document.getElementById(
    'sv-story-input').value.trim();
  if (!story) { showToast('Story cannot be empty'); return; }

  const saveBtn = document.querySelector('#sv-story-actions button');
  const setSaving = (on) => {
    if (!saveBtn) return;
    saveBtn.disabled = on;
    saveBtn.textContent = on ? 'Saving…' : 'Save';
  };
  setSaving(true);

  let data, error;
  try {
    ({ data, error } = await withTimeout(sb
      .from('stores')
      .update({ story })
      .eq('handle', curStore.handle)
      .select('handle'), 15000));
  } catch (err) {
    console.error('saveStory error:', err);
    error = err;
  }
  setSaving(false);

  if (error || !data || data.length === 0) {
    if (error) console.error('saveStory failed:', error);
    showToast(error
      ? 'Save failed — try again'
      : 'Not saved: you may not have permission for this store');
    return;
  }

  curStore.story = story;
  const idx = allStores.findIndex(s =>
    s.handle === curStore.handle);
  if (idx > -1) allStores[idx].story = story;

  document.getElementById('sv-story-text').textContent = story;
  cancelStoryEdit();
  showToast('Story saved! ✓');
}

// ═══════════════════════════════════
// SELLER INFO — shown on product pages
// ═══════════════════════════════════
const SELLER_INFO_FIELDS = {
  delivery_areas:  'di-delivery-areas',
  delivery_time:   'di-delivery-time',
  return_policy:   'di-return-policy',
  payment_methods: 'di-payment-methods',
};

function fillSellerInfoForm() {
  Object.entries(SELLER_INFO_FIELDS).forEach(([col, id]) => {
    document.getElementById(id).value = curStore?.[col] || '';
  });
  document.getElementById('di-whatsapp').value = curStore?.whatsapp || '';
}

async function saveSellerInfo() {
  if (!curStore || !curStore.handle) return;
  const btn = document.getElementById('di-save-btn');

  // WhatsApp is required — buyers order through it
  const waEl = document.getElementById('di-whatsapp');
  const whatsapp = waEl.value.replace(/[\s-]/g, '');
  if (!whatsapp) {
    waEl.style.borderColor = 'var(--rose)';
    waEl.focus();
    showToast('Please enter your WhatsApp number');
    return;
  }
  waEl.style.borderColor = '';
  waEl.value = whatsapp;

  // Empty fields are saved as null so they stay hidden
  const updates = { whatsapp };
  Object.entries(SELLER_INFO_FIELDS).forEach(([col, id]) => {
    updates[col] =
      document.getElementById(id).value.trim() || null;
  });

  btn.textContent = 'Saving…'; btn.disabled = true;
  const { error } = await sb
    .from('stores')
    .update(updates)
    .eq('handle', curStore.handle);
  btn.textContent = 'Save'; btn.disabled = false;

  if (error) {
    console.error('Seller info save error:', error);
    showToast('Save failed: ' + (error.message || error.code || 'unknown error'));
    return;
  }

  Object.assign(curStore, updates);
  const idx = allStores.findIndex(s =>
    s.handle === curStore.handle);
  if (idx > -1) Object.assign(allStores[idx], updates);
  showToast('Settings saved!');
}

// ═══════════════════════════════════
// ADMIN PANEL
// ═══════════════════════════════════

function switchAdminTab(tab, el) {
  document.querySelectorAll('.admin-tab')
    .forEach(t => t.classList.remove('on'));
  el.classList.add('on');
  ['stores','orders','users'].forEach(p => {
    const panel = document.getElementById('adm-panel-' + p);
    if (panel) panel.style.display = p === tab ? 'block' : 'none';
  });
}

let _adminLoadId = 0;

async function loadAdminData(opts = {}) {
  if (!isAdmin()) return;
  // Ignore responses from an older load if a newer one started
  const loadId = ++_adminLoadId;

  // Opening / returning to the panel — reset view state
  if (opts.reset) {
    _adminEditHandle = null;
    const firstTab = document.querySelector('.admin-tab');
    if (firstTab) switchAdminTab('stores', firstTab);
  }

  // Clear stale content before re-rendering
  ['adm-stores-list','adm-orders-list','adm-users-list'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '<div class="adm-empty">Loading…</div>';
  });
  showToast('Loading admin data…');

  try {
    // Fetch all stores
    const { data: stores, error: storesErr } = await sb
      .from('stores')
      .select('*')
      .order('created_at', { ascending: false });
    if (storesErr) throw storesErr;

    // Fetch all orders
    const { data: orders, error: ordersErr } = await sb
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (ordersErr) console.warn('Admin orders load error:', ordersErr);

    // Fetch all users
    const { data: users, error: usersErr } = await sb
      .from('seller_profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (usersErr) console.warn('Admin users load error:', usersErr);

    if (loadId !== _adminLoadId) return;

    // ── Overview stats ──
    const storeList = stores || [];
    const orderList = orders || [];
    const userList  = users  || [];

    // Deleted rows only reach the admin (RLS hides them from everyone else)
    const liveStores = storeList.filter(s => !s.deleted_at);
    const deletedStores = storeList.filter(s => s.deleted_at);
    const liveUsers = userList.filter(u => !u.deleted_at);
    const deletedUsers = userList.filter(u => u.deleted_at);
    const deletedEmails = new Set(deletedUsers.map(u => u.email));

    const activeStores = liveStores.filter(
      s => s.is_accepting_orders !== false).length;

    const weekAgo = new Date(Date.now() - 7*24*60*60*1000);
    const weekOrders = orderList.filter(
      o => new Date(o.created_at) > weekAgo).length;

    const gmv = orderList
      .filter(o => o.status === 'accepted')
      .reduce((sum, o) => sum + (parseFloat(o.product_price) || 0), 0);

    document.getElementById('adm-total-stores').textContent = liveStores.length;
    document.getElementById('adm-active-stores').textContent = activeStores;
    document.getElementById('adm-total-orders').textContent = orderList.length;
    document.getElementById('adm-week-orders').textContent = weekOrders;
    document.getElementById('adm-gmv').textContent =
      gmv > 0 ? '₹' + gmv.toLocaleString('en-IN') : '₹0';
    document.getElementById('adm-total-users').textContent = liveUsers.length;

    // ── Render stores ──
    const storesEl = document.getElementById('adm-stores-list');
    if (storeList.length === 0) {
      storesEl.innerHTML = '<div class="adm-empty">No stores found</div>';
    } else {
      const ordersByStore = {};
      orderList.forEach(o => {
        ordersByStore[o.store_handle] = (ordersByStore[o.store_handle] || 0) + 1;
      });
      storesEl.innerHTML =
        (liveStores.length
          ? liveStores.map(s => adminStoreRow(s, ordersByStore[s.handle] || 0)).join('')
          : '<div class="adm-empty">No live stores</div>') +
        (deletedStores.length
          ? `<div class="adm-section-label">Deleted stores (${deletedStores.length})</div>` +
            deletedStores.map(s => adminStoreRow(
              s, ordersByStore[s.handle] || 0, deletedEmails.has(s.owner_email))).join('')
          : '');
    }

    // ── Render orders ──
    const ordersEl = document.getElementById('adm-orders-list');
    if (orderList.length === 0) {
      ordersEl.innerHTML = '<div class="adm-empty">No orders yet</div>';
    } else {
      ordersEl.innerHTML = orderList
        .slice(0, 50)
        .map(o => {
          const date = new Date(o.created_at).toLocaleDateString('en-IN', {
            day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'
          });
          return `<div class="adm-order-row">
            <div class="adm-order-info">
              <div class="adm-order-product">${esc(o.product_name)}</div>
              <div class="adm-order-meta">
                Store: ${esc(o.store_name)} ·
                Buyer: ${esc(o.buyer_name)} ·
                📞 ${esc(o.buyer_phone)}<br>
                ₹${esc(o.product_price)} · ${date}
              </div>
            </div>
            <span class="adm-order-status ${esc(o.status)}">
              ${esc(o.status)}
            </span>
          </div>`;
        }).join('');
    }

    // ── Render users ──
    const usersEl = document.getElementById('adm-users-list');
    if (userList.length === 0) {
      usersEl.innerHTML = '<div class="adm-empty">No users yet</div>';
    } else {
      // Stores per owner: live, and deleted along with the user
      const storeCount = {};
      storeList.forEach(st => {
        if (!st.owner_email) return;
        const c = storeCount[st.owner_email] ||
          (storeCount[st.owner_email] = { live: 0, withUser: 0 });
        if (!st.deleted_at) c.live++;
        else if (st.deleted_with_user) c.withUser++;
      });
      const count = u => storeCount[u.email] || { live: 0, withUser: 0 };
      usersEl.innerHTML =
        liveUsers.map(u => adminUserRow(u, count(u))).join('') +
        (deletedUsers.length
          ? `<div class="adm-section-label">Deleted users (${deletedUsers.length})</div>` +
            deletedUsers.map(u => adminUserRow(u, count(u))).join('')
          : '');
    }

    showToast('Admin data loaded ✓');

  } catch(err) {
    console.error('Admin load error:', err);
    if (loadId !== _adminLoadId) return;
    const storesEl = document.getElementById('adm-stores-list');
    if (storesEl) storesEl.innerHTML = '<div class="adm-empty">Could not load stores — tap Refresh</div>';
    ['adm-orders-list','adm-users-list'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<div class="adm-empty">Could not load — tap Refresh</div>';
    });
    showToast('Failed to load admin data');
  }
}

function fmtAdminDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('en-IN',
    { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

// One store row; deleted stores get Restore instead of View/Edit/Delete
function adminStoreRow(s, orderCount, ownerDeleted) {
  const deleted = !!s.deleted_at;
  const h = jsArg(s.handle);
  const actions = !deleted
    ? `<button class="adm-view-btn" onclick="adminOpenStore(${h})">View</button>
       <button class="adm-view-btn" style="background:var(--earth);" onclick="adminEditStore(${h})">Edit</button>
       <button class="adm-view-btn adm-del-btn" onclick="adminDeleteStore(${h}, ${jsArg(s.brand_name || s.handle)})">Delete</button>`
    : ownerDeleted
      ? '<span class="adm-hint">Restore the owner first</span>'
      : `<button class="adm-view-btn adm-restore-btn" onclick="adminRestoreStore(${h})">Restore</button>`;
  const extra = deleted
    ? `<span>·</span><span>${esc(s.owner_email || 'no owner')}</span>
       <span>·</span><span>deleted ${esc(fmtAdminDate(s.deleted_at))}${s.deleted_with_user ? ' with its owner' : ''}</span>`
    : '';
  return `<div class="adm-store-row${deleted ? ' adm-deleted-row' : ''}">
    <div class="adm-store-emoji">${esc(s.emoji || '🏪')}</div>
    <div class="adm-store-info">
      <div class="adm-store-name">${esc(s.brand_name)}${deleted ? ' <span class="adm-del-tag">Deleted</span>' : ''}</div>
      <div class="adm-store-meta">
        <span>@${esc(s.handle)}</span><span>·</span>
        <span>${esc(s.category || '—')}</span><span>·</span>
        <span>${esc(s.city || '—')}</span><span>·</span>
        <span>${orderCount} orders</span>${extra}
      </div>
    </div>
    <div class="adm-store-actions">${actions}</div>
  </div>`;
}

function adminUserRow(u, count) {
  const initial = u.name ? u.name.charAt(0).toUpperCase() : '?';
  const deleted = !!u.deleted_at;
  const plural = n => `${n} store${n !== 1 ? 's' : ''}`;
  const storesTxt = deleted
    ? `${plural(count.withUser)} deleted with them · ${esc(fmtAdminDate(u.deleted_at))}`
    : plural(count.live);
  let action = '';
  if (deleted) {
    action = `<button class="adm-view-btn adm-restore-btn" onclick="adminRestoreUser(${jsArg(u.email)})">Restore</button>`;
  } else if (u.email && u.email !== ADMIN_EMAIL) {
    action = `<button class="adm-view-btn adm-del-btn" onclick="adminDeleteUser(${jsArg(u.email)}, ${jsArg(u.name || u.email)}, ${count.live})">Delete</button>`;
  }
  return `<div class="adm-user-row${deleted ? ' adm-deleted-row' : ''}">
    <div class="adm-user-av">${esc(initial)}</div>
    <div class="adm-user-info">
      <div class="adm-user-name">${esc(u.name || 'Unknown')}${deleted ? ' <span class="adm-del-tag">Deleted</span>' : ''}</div>
      <div class="adm-user-meta">
        ${esc(u.email || '—')} ·
        ${esc(u.phone || '—')} ·
        ${esc([u.area,u.city].filter(Boolean).join(', ') || '—')} ·
        ${storesTxt}
      </div>
    </div>
    <div class="adm-store-actions">${action}</div>
  </div>`;
}

// ── Admin delete / restore (soft delete: nothing is removed) ──
// The work runs in Postgres functions (supabase/admin-delete-restore.sql),
// so each action is one transaction and the admin check is server-side.
async function adminRpc(fn, args, okMsg) {
  if (!isAdmin()) return null;
  const { data, error } = await sb.rpc(fn, args);
  if (error) {
    console.error(fn + ' error:', error);
    showToast(error.message || 'Something went wrong — try again');
    return null;
  }
  showToast(typeof okMsg === 'function' ? okMsg(data) : okMsg);
  return { data };
}

async function adminDeleteStore(handle, name) {
  if (!confirm(`Delete "${name}" (@${handle})?\n\nIt disappears for everyone, including its owner. ` +
               `Products and orders are kept, and you can restore it from "Deleted stores".`)) return;
  if (!await adminRpc('admin_delete_store', { p_handle: handle }, 'Store deleted')) return;
  loadStores().catch(console.warn);
  loadAdminData();
}

async function adminRestoreStore(handle) {
  if (!confirm(`Restore @${handle}? It will be visible to everyone again.`)) return;
  if (!await adminRpc('admin_restore_store', { p_handle: handle }, 'Store restored ✓')) return;
  loadStores().catch(console.warn);
  loadAdminData();
}

async function adminDeleteUser(email, name, liveStores) {
  const storesLine = liveStores > 0
    ? `Their ${liveStores} store${liveStores !== 1 ? 's' : ''} will be deleted too.`
    : 'They have no live stores.';
  if (!confirm(`Delete user ${name} (${email})?\n\n${storesLine} They will not be able to log in. ` +
               `You can restore them from "Deleted users", which also brings back those stores.`)) return;
  if (!await adminRpc('admin_delete_user', { p_email: email },
    n => `User deleted${n ? ` with ${n} store${n !== 1 ? 's' : ''}` : ''}`)) return;
  loadStores().catch(console.warn);
  loadAdminData();
}

async function adminRestoreUser(email) {
  if (!confirm(`Restore ${email}? They can log in again, and stores deleted along with them come back. ` +
               `Stores you deleted separately stay deleted.`)) return;
  if (!await adminRpc('admin_restore_user', { p_email: email },
    n => `User restored${n ? ` with ${n} store${n !== 1 ? 's' : ''}` : ''} ✓`)) return;
  loadStores().catch(console.warn);
  loadAdminData();
}

function adminOpenStore(handle) {
  // View as customer — no owner controls
  _adminEditHandle = null;
  openStore(handle);
}

function adminEditStore(handle) {
  // View as owner — full owner controls
  _adminEditHandle = handle;
  openStore(handle);
  showToast('👑 Admin edit mode — owner controls active');
}

// Store page "← Back": admin returns to admin panel, everyone else home
function storeBack() {
  if (isAdmin()) {
    showPg('admin');
    loadAdminData({ reset: true });
  } else {
    goHome();
  }
}

// ═══════════════════════════════════
// PROFILE PHOTO UPLOAD
// ═══════════════════════════════════

function triggerProfilePhotoUpload() {
  document.getElementById('pp-avatar-file-input').click();
}

async function handleProfilePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file || !currentAuthUser) return;
  if (file.size > 3 * 1024 * 1024) { showToast('Image must be under 3 MB'); return; }

  const ext  = file.name.split('.').pop();
  const path = `avatars/${currentAuthUser.id}.${ext}`;

  const { error: upErr } = await sb.storage
    .from('product-images')
    .upload(path, file, { upsert: true });

  if (upErr) { showToast('Upload failed — please try again'); return; }

  const { data } = sb.storage.from('product-images').getPublicUrl(path);
  const url = data.publicUrl;

  await sb
    .from('seller_profiles')
    .upsert({ user_id: currentAuthUser.id, avatar_url: url }, { onConflict: 'user_id' });

  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  saved.avatar_url = url;
  localStorage.setItem('nukkad_user', JSON.stringify(saved));

  const ppAv = document.getElementById('pp-av');
  if (ppAv) ppAv.innerHTML = `<img src="${safeUrl(url)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;

  showToast('Profile photo updated!');
  event.target.value = '';
}

// ═══════════════════════════════════
// SELLER DASHBOARD
// ═══════════════════════════════════

function switchDashTab(tab, el) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('on'));
  el.classList.add('on');
  el.scrollIntoView({block:'nearest', inline:'nearest'});
  document.getElementById('dash-pending').style.display = tab === 'pending' ? 'block' : 'none';
  document.getElementById('dash-accepted').style.display = tab === 'accepted' ? 'block' : 'none';
  document.getElementById('dash-analytics').style.display = tab === 'analytics' ? 'block' : 'none';
  document.getElementById('dash-info').style.display = tab === 'info' ? 'block' : 'none';
}

async function loadSellerDashboard(storeHandle) {
  try {
    const { data: orders, error } = await sb
      .from('orders')
      .select('*')
      .eq('store_handle', storeHandle)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const pending = (orders || []).filter(o => o.status === 'pending');
    const accepted = (orders || []).filter(o => o.status === 'accepted');

    // Pending count badge
    document.getElementById('dash-pending-count').textContent = pending.length;
    document.getElementById('dash-pending-count').style.display = pending.length ? 'inline' : 'none';

    // Render pending
    document.getElementById('dash-pending-list').innerHTML = pending.length
      ? pending.map(o => renderOrderCard(o, true)).join('')
      : '<div class="dash-empty">No pending orders yet 🌿</div>';

    // Render accepted
    document.getElementById('dash-accepted-list').innerHTML = accepted.length
      ? accepted.map(o => renderOrderCard(o, false)).join('')
      : '<div class="dash-empty">No accepted orders yet</div>';

    // Analytics
    const totalRevenue = accepted.reduce((sum, o) => sum + (parseFloat(o.product_price) || 0), 0);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = accepted.filter(o => new Date(o.created_at) > weekAgo).length;

    // Top product
    const productCounts = {};
    accepted.forEach(o => { productCounts[o.product_name] = (productCounts[o.product_name] || 0) + 1; });
    const topProduct = Object.entries(productCounts).sort((a,b) => b[1]-a[1])[0]?.[0] || '—';

    document.getElementById('an-total-orders').textContent = accepted.length;
    document.getElementById('an-revenue').textContent = '₹' + totalRevenue.toLocaleString('en-IN');
    document.getElementById('an-this-week').textContent = thisWeek;
    document.getElementById('an-top-product').textContent = topProduct.length > 12 ? topProduct.slice(0,12)+'…' : topProduct;

  } catch(err) {
    console.error('Dashboard load error:', err);
  }
}

function renderOrderCard(order, showActions) {
  const time = new Date(order.created_at).toLocaleString('en-IN', {
    day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'
  });
  const location = [order.buyer_area, order.buyer_city].filter(Boolean).join(', ');

  return `<div class="dash-order-card" id="order-${esc(order.id)}">
    <div class="dash-order-info">
      <div class="dash-order-product">${esc(order.product_name)}</div>
      <div class="dash-order-price">₹${esc(order.product_price)}</div>
      <div class="dash-order-buyer">
        👤 ${esc(order.buyer_name)}<br>
        📞 ${esc(order.buyer_phone)}
        ${location ? `<br>📍 ${esc(location)}` : ''}
      </div>
      <div class="dash-order-time">${time}</div>
    </div>
    <div class="dash-order-actions">
      ${showActions
        ? `<button class="dash-accept-btn" onclick="updateOrder(${jsArg(order.id)},'accepted')">✓ Accept</button>
           <button class="dash-decline-btn" onclick="updateOrder(${jsArg(order.id)},'declined')">Decline</button>`
        : `<span class="dash-status-badge accepted">✓ Accepted</span>`
      }
    </div>
  </div>`;
}

async function updateOrder(orderId, status) {
  try {
    const { error } = await sb
      .from('orders')
      .update({ status })
      .eq('id', orderId);
    if (error) throw error;
    showToast(status === 'accepted' ? '✓ Order accepted!' : 'Order declined');
    await loadSellerDashboard(curStore.handle);
  } catch(err) {
    showToast('Error updating order');
    console.error(err);
  }
}

// ═══════════════════════════════════
// STORY CARD SYSTEM — REBUILT
// Two types: store card + product card
// With QR code + download
// ═══════════════════════════════════

let _storyCardType = 'store';
let _storyCardProduct = null;
const CARD_W = 1080;
const CARD_H = 1920;

function openShareCard() {
  if (!curStore) return;

  // Reset to store card type
  _storyCardType = 'store';
  _storyCardProduct = null;

  // Populate product selector
  const select = document.getElementById('sct-product-select');
  select.innerHTML = '';
  const prods = curStore.products || [];
  prods.forEach((p, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = p.name + ' — ₹' + p.price;
    select.appendChild(opt);
  });

  // Show store tab active
  switchStoryCardType('store');

  // Open modal
  document.getElementById('share-card-modal').style.display = 'flex';
}

function closeShareCard() {
  document.getElementById('share-card-modal').style.display = 'none';
}

function switchStoryCardType(type) {
  _storyCardType = type;

  const storeBtn = document.getElementById('sct-store-btn');
  const productBtn = document.getElementById('sct-product-btn');
  const productSel = document.getElementById('sct-product-selector');

  if (type === 'store') {
    storeBtn.style.background = 'var(--inverse)';
    storeBtn.style.color = 'var(--on-inverse)';
    storeBtn.style.borderColor = 'var(--inverse)';
    productBtn.style.background = 'var(--surface)';
    productBtn.style.color = 'var(--ink-mid)';
    productBtn.style.borderColor = 'var(--border)';
    productSel.style.display = 'none';
    generateStoryCard();
  } else {
    productBtn.style.background = 'var(--inverse)';
    productBtn.style.color = 'var(--on-inverse)';
    productBtn.style.borderColor = 'var(--inverse)';
    storeBtn.style.background = 'var(--surface)';
    storeBtn.style.color = 'var(--ink-mid)';
    storeBtn.style.borderColor = 'var(--border)';
    productSel.style.display = 'block';
    updateProductStoryCard();
  }
}

function updateProductStoryCard() {
  const select = document.getElementById('sct-product-select');
  const idx = parseInt(select.value);
  const prods = curStore?.products || [];
  _storyCardProduct = prods[idx] || null;
  generateStoryCard();
}

async function generateStoryCard() {
  const loading = document.getElementById('story-card-loading');
  loading.style.display = 'flex';

  const canvas = document.getElementById('story-card-canvas');
  canvas.width  = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');

  // Generate QR first
  const storeUrl = storeLink(curStore?.handle || '');

  const productUrl = _storyCardProduct?.id
    ? storeUrl + '?product=' + _storyCardProduct.id
    : storeUrl;

  const qrUrl = _storyCardType === 'product'
    ? productUrl : storeUrl;

  const qrDataUrl = await generateQRDataUrl(qrUrl);
  if (!qrDataUrl) {
    console.warn('QR could not be generated');
    showToast('QR could not be generated, tap Download again');
  }

  if (_storyCardType === 'store') {
    await drawStoreCard(ctx, qrDataUrl);
  } else {
    await drawProductCard(ctx, qrDataUrl);
  }

  loading.style.display = 'none';
}

// qrcodejs paints its <canvas> synchronously but fills its <img> src
// asynchronously, so read the canvas first and only trust an <img>
// whose src is already a data URL.
function readQRDataUrl(div) {
  const canvas = div.querySelector('canvas');
  if (canvas) {
    try {
      const d = canvas.toDataURL('image/png');
      if (d && d.startsWith('data:image')) return d;
    } catch(e) {}
  }
  const img = div.querySelector('img');
  if (img && img.src && img.src.startsWith('data:')) return img.src;
  return null;
}

// Fallback CDN in case cdnjs is blocked or slow (same version, pinned)
function ensureQRLib() {
  if (window.QRCode) return Promise.resolve(true);
  return new Promise((resolve) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js';
    sc.onload = () => resolve(!!window.QRCode);
    sc.onerror = () => resolve(false);
    document.head.appendChild(sc);
  });
}

async function generateQRDataUrl(url) {
  if (!(await ensureQRLib())) {
    console.warn('QR library failed to load');
    return null;
  }
  const div = document.getElementById('qr-gen-div');
  div.innerHTML = '';
  try {
    new QRCode(div, {
      text: url,
      width: 200,
      height: 200,
      colorDark: '#1A0F0A',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch(e) {
    console.error('QR error:', e);
    return null;
  }
  // Poll every 50ms, up to ~3s, until a valid data URL exists
  for (let i = 0; i < 60; i++) {
    const d = readQRDataUrl(div);
    if (d) return d;
    await new Promise(r => setTimeout(r, 50));
  }
  return null;
}

// Get gradient colors from BG array
function getStoreGradient(ctx) {
  const bgColors = BG[curStore?.bg_idx ?? 0];
  const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  if (Array.isArray(bgColors)) {
    grad.addColorStop(0,    bgColors[0]);
    grad.addColorStop(0.33, bgColors[1]);
    grad.addColorStop(0.66, bgColors[2]);
    grad.addColorStop(1,    bgColors[3] || bgColors[0]);
  } else {
    grad.addColorStop(0, '#3d6b4a');
    grad.addColorStop(1, '#c8902a');
  }
  return grad;
}

async function drawStoreCard(ctx, qrDataUrl) {
  // Background gradient
  ctx.fillStyle = getStoreGradient(ctx);
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Dark overlay for text readability
  const overlay = ctx.createLinearGradient(0, CARD_H * 0.4, 0, CARD_H);
  overlay.addColorStop(0, 'rgba(0,0,0,0)');
  overlay.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Nukkad branding top
  ctx.font = '500 52px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.letterSpacing = '4px';
  ctx.fillText('NUKKAD ·', 80, 120);

  // Store emoji or logo — large center
  if (curStore?.logo_url) {
    // Draw circular logo image
    try {
      const logoImg = await loadImage(curStore.logo_url);
      const logoSize = 420;
      const logoX = (CARD_W - logoSize) / 2;
      const logoY = CARD_H * 0.22;
      // White circle background
      ctx.save();
      ctx.beginPath();
      ctx.arc(CARD_W/2, logoY + logoSize/2,
        logoSize/2 + 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fill();
      // Clip to circle
      ctx.beginPath();
      ctx.arc(CARD_W/2, logoY + logoSize/2,
        logoSize/2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg,
        logoX, logoY, logoSize, logoSize);
      ctx.restore();
    } catch(e) {
      // Fallback to emoji if image fails
      ctx.font = '320px serif';
      ctx.textAlign = 'center';
      ctx.fillText(curStore?.emoji || '🌿',
        CARD_W/2, CARD_H * 0.42);
    }
  } else {
    ctx.font = '320px serif';
    ctx.textAlign = 'center';
    ctx.fillText(curStore?.emoji || '🌿',
      CARD_W/2, CARD_H * 0.42);
  }

  // Store name
  ctx.font = 'bold 140px Georgia, serif';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 20;
  wrapText(ctx, curStore?.brand_name || 'My Store',
    CARD_W/2, CARD_H * 0.60, CARD_W - 160, 158);
  ctx.shadowBlur = 0;

  // Tagline
  ctx.font = '400 60px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.textAlign = 'center';
  const tagline = curStore?.tagline || curStore?.category || '';
  if (tagline) {
    ctx.fillText(tagline.slice(0, 45), CARD_W/2, CARD_H * 0.69);
  }

  // Shop now pill
  ctx.shadowBlur = 0;
  const pillW = 380; const pillH = 100;
  const pillX = (CARD_W - pillW) / 2;
  const pillY = CARD_H * 0.76;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, pillX, pillY, pillW, pillH, 50);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, pillX, pillY, pillW, pillH, 50);
  ctx.stroke();
  ctx.font = 'bold 52px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.fillText('🛍️  Shop now', CARD_W/2, pillY + 66);

  // QR code bottom left
  if (qrDataUrl) {
    await drawQR(ctx, qrDataUrl);
  }

  // Store URL bottom
  ctx.font = '400 44px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.textAlign = 'right';
  ctx.fillText('thenukkad.store/' + (curStore?.handle || ''), CARD_W - 80, CARD_H - 80);
}

async function drawProductCard(ctx, qrDataUrl) {
  const p = _storyCardProduct;

  // Dark background base
  ctx.fillStyle = '#0d0905';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Product image — top 58% of card
  if (p?.image_url) {
    try {
      const img = await loadImage(p.image_url);
      // Fill top portion maintaining aspect
      const imgH = Math.round(CARD_H * 0.55);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, CARD_W, imgH);
      ctx.clip();

      // Draw blurred background first
      const bgScale = Math.max(
        CARD_W / img.width, imgH / img.height) * 1.1;
      const bgW = img.width * bgScale;
      const bgH = img.height * bgScale;
      const bgX = (CARD_W - bgW) / 2;
      const bgY = (imgH - bgH) / 2;
      ctx.save();
      ctx.filter = 'blur(24px) brightness(1)';
      ctx.drawImage(img, bgX, bgY, bgW, bgH);
      ctx.filter = 'none';
      ctx.restore();

      // Draw full image contained (never cropped)
      const containScale = Math.min(
        CARD_W / img.width, imgH / img.height);
      const dw = img.width * containScale;
      const dh = img.height * containScale;
      const dx = (CARD_W - dw) / 2;
      const dy = (imgH - dh) / 2;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);

      ctx.restore();

      // Very light top scrim so the white header text stays readable
      const topScrim = ctx.createLinearGradient(0, 0, 0, 260);
      topScrim.addColorStop(0, 'rgba(0,0,0,0.28)');
      topScrim.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, CARD_W, 260);

      // Thin fade at the very bottom edge — handoff to the dark text area
      const fadeStart = imgH - Math.round(imgH * 0.11);
      const fade = ctx.createLinearGradient(0, fadeStart, 0, imgH);
      fade.addColorStop(0, 'rgba(13,9,5,0)');
      fade.addColorStop(1, 'rgba(13,9,5,1)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, fadeStart, CARD_W, imgH - fadeStart);
    } catch(e) {
      // No image — use store gradient
      ctx.fillStyle = getStoreGradient(ctx);
      ctx.fillRect(0, 0, CARD_W, Math.round(CARD_H * 0.58));
      ctx.font = '200px serif';
      ctx.textAlign = 'center';
      ctx.fillText(curStore?.emoji || '🌿', CARD_W/2, CARD_H * 0.3);
    }
  } else {
    // No image — use gradient + emoji
    ctx.fillStyle = getStoreGradient(ctx);
    ctx.fillRect(0, 0, CARD_W, Math.round(CARD_H * 0.58));
    ctx.font = '200px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(curStore?.emoji || '🌿', CARD_W/2, CARD_H * 0.28);
  }

  // Nukkad branding top left
  ctx.font = '500 48px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.textAlign = 'left';
  ctx.letterSpacing = '3px';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.fillText('NUKKAD ·', 80, 110);
  ctx.shadowBlur = 0;

  // Product name — fixed 2-line zone below image, text auto-fits
  const nameY = CARD_H * 0.645;
  const nameMaxW = CARD_W - 160;
  const nameFit = fitTextLines(
    ctx, p?.name || 'Product', nameMaxW, 2, 108, 64);
  const nameLineH = Math.round(nameFit.fontSize * 136 / 108);
  // A one-line name sits centred in the 2-line zone
  const nameOffset = nameFit.lines.length === 1
    ? Math.round(nameLineH / 2) : 0;
  ctx.font = 'bold ' + nameFit.fontSize + 'px Georgia, serif';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 20;
  nameFit.lines.forEach((line, i) => {
    ctx.fillText(line, 80, nameY + nameOffset + i * nameLineH);
  });
  ctx.shadowBlur = 0;

  // Price — gold, fixed zone below the name zone, shrinks to fit width
  const priceFit = fitTextLines(
    ctx, '₹' + (p?.price || '—'), nameMaxW, 1, 124, 72);
  ctx.font = 'bold ' + priceFit.fontSize + 'px Georgia, serif';
  ctx.fillStyle = '#C8902A';
  ctx.textAlign = 'left';
  ctx.fillText(priceFit.lines[0], 80, CARD_H * 0.80);

  // Store name pill top right
  const storeName = curStore?.brand_name || '';
  ctx.font = '600 44px Plus Jakarta Sans, sans-serif';
  const snW = ctx.measureText(storeName).width;
  const snPad = 40;
  const snPillW = snW + snPad * 2;
  const snPillH = 80;
  const snX = CARD_W - snPillW - 60;
  const snY = 60;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, snX, snY, snPillW, snPillH, 40);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.fillText(storeName, snX + snPad, snY + 54);
  ctx.shadowBlur = 0;

  // QR code bottom left
  if (qrDataUrl) {
    await drawQR(ctx, qrDataUrl);
  }

  ctx.font = '400 40px Plus Jakarta Sans, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.textAlign = 'right';
  // Vertically center URL with QR
  // QR center = CARD_H - 180 - 50 + 90 = CARD_H - 140
  ctx.fillText('thenukkad.store/' + (curStore?.handle || ''), CARD_W - 60, CARD_H - 130);
}

// Draw QR in bottom left corner
async function drawQR(ctx, qrDataUrl) {
  if (!qrDataUrl) return;
  try {
    const qrImg = await loadImage(qrDataUrl);
    const qrSize = 180;
    const qrX = 60;
    const qrY = CARD_H - qrSize - 50;
    // White background behind QR
    ctx.fillStyle = 'white';
    roundRect(ctx, qrX - 16, qrY - 16, qrSize + 32, qrSize + 32, 16);
    ctx.fill();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  } catch(e) {
    console.warn('QR draw error:', e);
  }
}

// Load image from URL returning Image object
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// Fit text into at most maxLines lines: step the font down from maxFont
// to minFont; at minFont, truncate the last line with "…". Breaks words
// longer than maxWidth by character. Returns { lines, fontSize }.
function fitTextLines(ctx, text, maxWidth, maxLines, maxFont, minFont,
                      fontFamily = 'Georgia, serif', weight = 'bold') {
  const layout = (size) => {
    ctx.font = weight + ' ' + size + 'px ' + fontFamily;
    const lines = [];
    let line = '';
    const push = () => { lines.push(line); line = ''; };
    String(text).trim().split(/\s+/).forEach(word => {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxWidth) { line = test; return; }
      if (line) push();
      // Word alone is too wide: break it by character
      while (ctx.measureText(word).width > maxWidth) {
        let n = word.length - 1;
        while (n > 1 && ctx.measureText(word.slice(0, n)).width > maxWidth) n--;
        line = word.slice(0, n);
        push();
        word = word.slice(n);
      }
      line = word;
    });
    if (line) push();
    return lines;
  };
  let size = maxFont;
  let lines = layout(size);
  while (lines.length > maxLines && size > minFont) {
    size = Math.max(minFont, size - 4);
    lines = layout(size);
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];
    while (last.length > 1 &&
           ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = last.trimEnd() + '…';
  }
  return { lines, fontSize: size };
}

// Wrap long text across multiple lines
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  words.forEach((word, i) => {
    const test = line + (line ? ' ' : '') + word;
    if (ctx.measureText(test).width > maxW && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  });
  if (line) ctx.fillText(line, x, cy);
}

// Draw rounded rectangle path
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function downloadStoryCard() {
  const canvas = document.getElementById('story-card-canvas');
  const type = _storyCardType;
  const name = type === 'product' && _storyCardProduct
    ? 'nukkad_' + (_storyCardProduct.name || 'product').replace(/\s+/g,'_').toLowerCase()
    : 'nukkad_' + (curStore?.handle || 'store');

  const link = document.createElement('a');
  link.download = name + '_story.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Story card downloaded! 🎉');
}

function copyStoreLink() {
  if (!curStore) return;
  const link = storeLink(curStore.handle);
  navigator.clipboard?.writeText(link).catch(() => {});
  showToast('Store link copied! 🔗');
}

// Product detail carousel: jump to a photo (dot tap)
function pdGoTo(i) {
  const track = document.getElementById('pd-track');
  track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
}

// ═══════════════════════════════════
// PRODUCT PHOTO VIEWER
// Full-screen, pinch / double-tap / wheel zoom
// ═══════════════════════════════════
let _pdImgs = [];        // photos of the open product
let _ivIdx = 0;          // visible photo in the viewer
let _ivZ = { s: 1, x: 0, y: 0 }; // zoom of visible photo
const _ivPtrs = new Map();
let _ivPinch = null, _ivPan = null, _ivDown = null, _ivLastTap = null;
let _ivBound = false;
let _ivHistory = false;  // viewer added a history entry
const IV_MAX = 4;

function openImageViewer(i) {
  if (!_pdImgs.length) return;
  if (!_ivBound) { ivBindEvents(); _ivBound = true; }
  const track = document.getElementById('iv-track');
  track.innerHTML = _pdImgs.map(u =>
    `<div class="iv-slide"><img class="iv-img" src="${safeUrl(u)}" alt="" draggable="false"></div>`
  ).join('');
  document.getElementById('img-viewer').classList.add('open');
  // Own history entry so the phone's back button closes only the viewer
  history.pushState(Object.assign({}, history.state, { iv: true }), '', location.href);
  _ivHistory = true;
  _ivIdx = i;
  _ivZ = { s: 1, x: 0, y: 0 };
  track.classList.remove('zoomed');
  track.scrollLeft = i * track.clientWidth;
  ivSetCount();
  track.onscroll = () => {
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== _ivIdx) { ivReset(); _ivIdx = idx; ivSetCount(); }
  };
}

// ✕ / backdrop / Esc — go back so our history entry is removed;
// the popstate below then does the actual close
function closeImageViewer() {
  if (_ivHistory) { history.back(); return; }
  ivCloseNow();
}

// Called first by the popstate handler. Returns true if handled.
function ivHandlePopState(e) {
  if (document.getElementById('img-viewer').classList.contains('open')) {
    _ivHistory = false;
    ivCloseNow();
    return true;
  }
  // Forward-navigating onto a stale viewer entry — ignore it
  return !!(e.state && e.state.iv);
}

function ivCloseNow() {
  ivReset();
  _ivPtrs.clear();
  _ivPinch = _ivPan = _ivDown = _ivLastTap = null;
  document.getElementById('img-viewer').classList.remove('open');
  document.getElementById('iv-track').innerHTML = '';
}

function ivSetCount() {
  const n = _pdImgs.length;
  document.getElementById('iv-count').textContent =
    (n > 1 ? `${_ivIdx + 1} / ${n} · ` : '') + 'Pinch or double-tap to zoom';
}

function ivImg() {
  return document.querySelectorAll('#iv-track .iv-img')[_ivIdx];
}

function ivApply(animate) {
  const img = ivImg();
  if (!img) return;
  img.classList.toggle('iv-anim', !!animate);
  img.style.transform = _ivZ.s > 1
    ? `translate(${_ivZ.x}px,${_ivZ.y}px) scale(${_ivZ.s})` : '';
  document.getElementById('iv-track')
    .classList.toggle('zoomed', _ivZ.s > 1);
}

function ivReset() {
  _ivZ = { s: 1, x: 0, y: 0 };
  ivApply(false);
}

// Keep the zoomed photo covering its own box (no empty gaps)
function ivClamp() {
  const img = ivImg();
  if (!img) return;
  _ivZ.s = Math.min(IV_MAX, Math.max(1, _ivZ.s));
  if (_ivZ.s <= 1.01) { _ivZ = { s: 1, x: 0, y: 0 }; return; }
  const w = img.offsetWidth, h = img.offsetHeight;
  _ivZ.x = Math.min(0, Math.max(w - w * _ivZ.s, _ivZ.x));
  _ivZ.y = Math.min(0, Math.max(h - h * _ivZ.s, _ivZ.y));
}

// Zoom to scale s keeping screen point (cx, cy) fixed
function ivZoomAt(cx, cy, s) {
  const img = ivImg();
  if (!img) return;
  const r = img.getBoundingClientRect();
  const ox = r.left - _ivZ.x, oy = r.top - _ivZ.y;
  const vx = (cx - ox - _ivZ.x) / _ivZ.s;
  const vy = (cy - oy - _ivZ.y) / _ivZ.s;
  s = Math.min(IV_MAX, Math.max(1, s));
  _ivZ = { s, x: cx - ox - s * vx, y: cy - oy - s * vy };
  ivClamp();
}

function ivBindEvents() {
  const viewer = document.getElementById('img-viewer');
  const track = document.getElementById('iv-track');

  track.addEventListener('pointerdown', e => {
    _ivPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    _ivDown = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (_ivPtrs.size === 2) {
      // Pinch start — remember the photo point under the fingers
      const [a, b] = [..._ivPtrs.values()];
      const img = ivImg();
      if (!img) return;
      const r = img.getBoundingClientRect();
      const ox = r.left - _ivZ.x, oy = r.top - _ivZ.y;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      _ivPinch = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        s: _ivZ.s, ox, oy,
        vx: (mx - ox - _ivZ.x) / _ivZ.s,
        vy: (my - oy - _ivZ.y) / _ivZ.s,
      };
      _ivPan = null;
      _ivDown = null;
    } else if (_ivPtrs.size === 1 && _ivZ.s > 1) {
      _ivPan = { sx: e.clientX, sy: e.clientY, x: _ivZ.x, y: _ivZ.y };
      try { track.setPointerCapture(e.pointerId); } catch(_) {}
    }
  });

  track.addEventListener('pointermove', e => {
    if (!_ivPtrs.has(e.pointerId)) return;
    _ivPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (_ivPinch && _ivPtrs.size >= 2) {
      const [a, b] = [..._ivPtrs.values()];
      const p = _ivPinch;
      const s = Math.min(IV_MAX, Math.max(1,
        p.s * Math.hypot(a.x - b.x, a.y - b.y) / p.dist));
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      _ivZ = { s, x: mx - p.ox - s * p.vx, y: my - p.oy - s * p.vy };
      ivClamp();
      ivApply(false);
    } else if (_ivPan) {
      _ivZ.x = _ivPan.x + (e.clientX - _ivPan.sx);
      _ivZ.y = _ivPan.y + (e.clientY - _ivPan.sy);
      ivClamp();
      ivApply(false);
    }
  });

  const end = e => {
    if (!_ivPtrs.has(e.pointerId)) return;
    _ivPtrs.delete(e.pointerId);
    if (_ivPtrs.size < 2) _ivPinch = null;
    if (_ivPtrs.size === 0) _ivPan = null;

    // Double-tap: zoom in at the tap, or back out
    const d = _ivDown;
    _ivDown = null;
    if (e.type !== 'pointerup' || !d || _ivPtrs.size) return;
    const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y);
    if (moved > 10 || Date.now() - d.t > 300) { _ivLastTap = null; return; }
    const last = _ivLastTap;
    if (last && Date.now() - last.t < 300 &&
        Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30) {
      _ivLastTap = null;
      if (_ivZ.s > 1) _ivZ = { s: 1, x: 0, y: 0 };
      else ivZoomAt(e.clientX, e.clientY, 2.5);
      ivApply(true);
    } else {
      _ivLastTap = { x: e.clientX, y: e.clientY, t: Date.now() };
    }
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);

  // Desktop: mouse wheel / trackpad pinch zooms
  track.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    ivZoomAt(e.clientX, e.clientY,
      _ivZ.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
    ivApply(false);
  }, { passive: false });

  // Tap on the dark area (not the photo) closes when not zoomed
  viewer.addEventListener('click', e => {
    if (_ivZ.s > 1) return;
    if (e.target.closest('.iv-img') || e.target.closest('.iv-close')) return;
    closeImageViewer();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && viewer.classList.contains('open'))
      closeImageViewer();
  });
}

// Product detail overlay
function openProductDetail(handle, productId) {
  const s = allStores.find(x => x.handle === handle);
  if (!s) return;
  const p = (s.products||[]).find((x,i) =>
    (x.id || `seed_${i}`) === productId);
  if (!p) return;
  curStore = s;

  // ── Top bar ──
  const pillAv = document.getElementById(
    'pd-store-pill-av');
  const pillName = document.getElementById(
    'pd-store-pill-name');
  if (s.logo_url) {
    pillAv.innerHTML =
      `<img src="${safeUrl(s.logo_url)}" alt="${esc(s.brand_name)}">`;
  } else {
    pillAv.textContent = s.emoji || '🌿';
  }
  pillName.textContent = s.brand_name;

  // ── Images ──
  // Collect all images: main + extras from images[]
  const allImgs = [];
  if (p.image_url) allImgs.push(p.image_url);
  if (Array.isArray(p.images)) {
    p.images.forEach(u => {
      if (u && u !== p.image_url) allImgs.push(u);
    });
  }

  // Square swipe carousel; dots follow the visible slide
  _pdImgs = allImgs;
  const track = document.getElementById('pd-track');
  const dots = document.getElementById('pd-dots');
  track.innerHTML = allImgs.length
    ? allImgs.map((url, i) =>
        `<div class="pd-slide"><img src="${safeUrl(url)}" alt="${esc(p.name)}"${i ? ' loading="lazy"' : ''} decoding="async" onclick="openImageViewer(${i})"></div>`
      ).join('')
    : `<div class="pd-slide pd-slide-empty">${esc(s.emoji || '🌿')}</div>`;
  track.scrollLeft = 0;
  dots.innerHTML = allImgs.length > 1
    ? allImgs.map((_, i) =>
        `<button class="pd-dot${i ? '' : ' active'}" aria-label="Photo ${i + 1}" onclick="pdGoTo(${i})"></button>`
      ).join('')
    : '';
  track.onscroll = () => {
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    [...dots.children].forEach((d, i) =>
      d.classList.toggle('active', i === idx));
  };

  // ── Info ──
  const catMap = {
    'Hair & Skincare':'💄',
    'Home-cooked Food':'🍽️',
    'Baked Goods':'🧁',
    'Handmade Clothing':'👗',
    'Home Decor':'🏡',
    'Jewellery':'💍',
    'Herbal Products':'🌿',
    'Other':'⭐',
  };
  const catIcon = catMap[s.category] || '⭐';
  document.getElementById('pd-category-tag')
    .textContent = catIcon + ' ' +
    (s.category || 'Other');
  document.getElementById('pd-name')
    .textContent = p.name;
  document.getElementById('pd-price')
    .textContent = '₹' + p.price;
  const pdCtl = document.getElementById('pd-cart-ctl');
  pdCtl.dataset.productName = p.name;
  document.getElementById('pd-add-btn').onclick =
    e => addToCart(e, p, handle);
  updateCartButtons();
  updateCartFab();

  // ── Seller card ──
  const avEl = document.getElementById('pd-seller-av');
  if (s.logo_url) {
    avEl.innerHTML =
      `<img src="${safeUrl(s.logo_url)}" alt="${esc(s.brand_name)}">`;
  } else {
    avEl.textContent = s.emoji || '🌿';
  }
  document.getElementById('pd-seller-name')
    .textContent = s.brand_name;
  document.getElementById('pd-seller-loc')
    .textContent = '📍 ' +
    ([s.area, s.city].filter(Boolean).join(', ') ||
    'India');

  // ── Description + specs ──
  const descSection = document.getElementById(
    'pd-desc-section');
  const descEl = document.getElementById('pd-desc');
  const specsEl = document.getElementById('pd-specs');

  if (p.description) {
    descEl.textContent = p.description;
    descSection.style.display = 'block';
  } else {
    descSection.style.display = 'none';
  }
  specsEl.innerHTML = '';

  // ── Seller info (only fields the seller filled) ──
  const sellerInfo = [
    ['📍 Ships to: ', s.delivery_areas],
    ['🕐 Delivery: ', s.delivery_time],
    ['🔄 Returns: ', s.return_policy],
    ['💳 Payment: ', s.payment_methods],
  ].filter(([, v]) => v && String(v).trim());
  const sellerInfoRows = document.getElementById(
    'pd-seller-terms-rows');
  sellerInfoRows.innerHTML = '';
  sellerInfo.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'sv-seller-info-row';
    row.textContent = label + String(value).trim();
    sellerInfoRows.appendChild(row);
  });
  document.getElementById('pd-seller-terms')
    .style.display = sellerInfo.length ? 'block' : 'none';

  // ── Buttons ──
  document.getElementById('pd-wa-btn').onclick = () => {
    const imageUrl = allImgs[0] || '';
    startBuyerOrder(p.name, p.price, imageUrl);
  };
  document.getElementById('pd-enquire-btn').onclick = () => {
    startBuyerOrder('Enquiry about ' + p.name, '', '');
  };

  document.getElementById('product-detail')
    .classList.add('open');
  history.pushState(
    {page:'product', store:handle, product:productId},
    '',
    `/${handle}?product=${productId}`
  );
  window.scrollTo(0,0);
}

function closeProductDetail() {
  document.getElementById('product-detail').classList.remove('open');
  // Always restore FAB since we're going back to the store
  document.getElementById('chat-fab').classList.add('visible');
  window.scrollTo(0,0);
}

function prefillEnq(name) {
  document.getElementById('eq-prod').value = name;
  showToast('Added: ' + name);
  document.querySelector('.enq-box').scrollIntoView({behavior:'smooth'});
}

let _enqSending = false;
async function submitEnq() {
  const name = document.getElementById('eq-name').value.trim();
  const phone = document.getElementById('eq-phone').value.trim();
  const prod = document.getElementById('eq-prod').value.trim();
  const note = document.getElementById('eq-note').value.trim();

  if (!name || !phone) { showToast('Please fill your name & number 🙏'); return; }
  if (_enqSending) return; // ignore double taps while the order saves
  _enqSending = true;

  // Build message and open WhatsApp FIRST
  const msg = encodeURIComponent(
    `Hi! I found your store on Nukkad 🌿\n\n` +
    `👤 ${name}\n` +
    `📞 ${waPhone(phone)}` +
    (prod ? `\n\n*Interested in:* ${prod}` : '') +
    (note ? `\n*Message:* ${note}` : '') +
    `\n\n_Via Nukkad 🌿_`
  );

  const wa = waPhone(curStore.whatsapp);
  const enqRow = {
    id: newOrderId(),
    store_handle: curStore.handle,
    store_name: curStore.brand_name,
    store_id: curStore.id || null,
    buyer_id: null,
    buyer_name: name,
    buyer_phone: phone,
    buyer_area: '',
    buyer_city: '',
    product_name: prod || 'General enquiry',
    product_price: '—',
    status: 'pending'
  };
  await saveOrderBeforeLeaving(enqRow);
  openWhatsApp(`https://wa.me/${wa}?text=${msg}`);
  _enqSending = false;

  document.getElementById('enq-sheet-form').style.display = 'none';
  document.getElementById('enq-success').style.display = 'block';
  setTimeout(() => closeEnqSheet(), 2500);

  // Save to buyer localStorage
  const existing = getBuyer() || {};
  saveBuyer({
    ...existing,
    name,
    phone: phone.replace(/\D/g,'')
  });
}

// ═══════════════════════════════════
// BUYER ORDER FLOW — localStorage only
// No Supabase auth needed for buyers
// ═══════════════════════════════════

// Stores the pending order details while
// the buyer completes their info
let _pendingOrder = null;

function getBuyer() {
  try {
    return JSON.parse(localStorage.getItem('nukkad_buyer') || 'null');
  } catch(e) { return null; }
}

function saveBuyer(data) {
  localStorage.setItem('nukkad_buyer', JSON.stringify(data));
}

// Entry point — called by all Order buttons
// productName, price, imageUrl are optional
function startBuyerOrder(productName, price, imageUrl) {
  if (!curStore?.whatsapp) {
    showToast('Store contact not available');
    return;
  }

  // Store pending order context
  _pendingOrder = {
    productName: productName || '',
    price: price || '',
    imageUrl: imageUrl || ''
  };

  const buyer = getBuyer();

  if (buyer?.name && buyer?.phone) {
    // Returning buyer — skip to sheet 2
    showBuyerSheet2();
  } else {
    // First time — show sheet 1
    showBuyerSheet1();
  }
}

function showBuyerSheet1() {
  const overlay = document.getElementById('buyer-overlay');
  overlay.style.display = 'flex';
  document.getElementById('buyer-sheet-1').style.display = 'block';
  document.getElementById('buyer-sheet-2').style.display = 'none';
  // Pre-fill if partial data exists
  const buyer = getBuyer();
  if (buyer?.name) {
    document.getElementById('byr-name').value = buyer.name;
  }
  if (buyer?.phone) {
    document.getElementById('byr-phone').value = buyer.phone;
  }
  // Focus name field
  setTimeout(() => {
    document.getElementById('byr-name').focus();
  }, 350);
}

function showBuyerSheet2() {
  const overlay = document.getElementById('buyer-overlay');
  overlay.style.display = 'flex';
  document.getElementById('buyer-sheet-1').style.display = 'none';
  document.getElementById('buyer-sheet-2').style.display = 'block';

  // Fill product card
  const po = _pendingOrder;
  document.getElementById('byr-product-name').textContent = po?.productName || 'Your order';
  document.getElementById('byr-product-price').textContent = po?.price ? '₹' + po.price : '';

  // Product image or emoji
  const imgDiv = document.getElementById('byr-product-img');
  if (po?.imageUrl) {
    imgDiv.innerHTML = `<img src="${po.imageUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:8px;">`;
  } else {
    imgDiv.textContent = curStore?.emoji || '🛍️';
  }

  // Show buyer greeting
  const buyer = getBuyer();
  const greetDiv = document.getElementById('byr-greeting');
  greetDiv.textContent = buyer?.name
    ? `Ordering as ${buyer.name} · ${buyer.phone}`
    : '';

  // Pre-fill last address if saved
  if (buyer?.lastAddress) {
    document.getElementById('byr-address').value = buyer.lastAddress;
  }

  // Clear note
  document.getElementById('byr-note').value = '';

  // Focus address
  setTimeout(() => {
    document.getElementById('byr-address').focus();
  }, 350);
}

function buyerSheet1Next() {
  const name = document.getElementById('byr-name').value.trim();
  const phone = document.getElementById('byr-phone').value.trim();

  if (!name) {
    document.getElementById('byr-name').style.borderColor = 'var(--rose)';
    document.getElementById('byr-name').focus();
    showToast('Please enter your name');
    return;
  }
  if (!phone || phone.replace(/\D/g,'').length < 10) {
    document.getElementById('byr-phone').style.borderColor = 'var(--rose)';
    document.getElementById('byr-phone').focus();
    showToast('Please enter a valid WhatsApp number');
    return;
  }

  // Reset border colours
  document.getElementById('byr-name').style.borderColor = '';
  document.getElementById('byr-phone').style.borderColor = '';

  // Save buyer info
  const existing = getBuyer() || {};
  saveBuyer({ ...existing, name, phone: phone.replace(/\D/g,'') });

  showBuyerSheet2();
}

async function buyerSendOrder() {
  const buyer = getBuyer();
  if (!buyer?.name || !buyer?.phone) {
    showBuyerSheet1();
    return;
  }

  const address = document.getElementById('byr-address').value.trim();
  const note = document.getElementById('byr-note').value.trim();

  if (!address) {
    document.getElementById('byr-address').style.borderColor = 'var(--rose)';
    document.getElementById('byr-address').focus();
    showToast('Please enter your delivery address');
    return;
  }

  // Save last address for next time
  saveBuyer({ ...buyer, lastAddress: address });

  const btn = document.getElementById('byr-send-btn');
  btn.disabled = true;
  btn.textContent = 'Opening WhatsApp...';

  const po = _pendingOrder;

  // Build WhatsApp message FIRST
  let msgBody;
  if (po?.isCart) {
    // Cart order — multiple items
    const total = parseFloat(po.price) || 0;
    msgBody =
      `Hi! I want to order from your store:\n\n` +
      `${po.productName}\n\n` +
      `*Total: ₹${total.toLocaleString('en-IN')}*\n\n` +
      `👤 ${buyer.name}\n` +
      `📞 ${waPhone(buyer.phone)}\n` +
      `📦 ${address}` +
      (note ? `\n\n💬 ${note}` : '') +
      `\n\n_Order via Nukkad 🌿_`;
  } else {
    // Single item order
    const productLine = po?.productName
      ? `*${po.productName}*${po.price ? ' (₹'+po.price+')' : ''}`
      : 'an item from your store';
    msgBody =
      `Hi! I want to order ${productLine}\n\n` +
      `👤 ${buyer.name}\n` +
      `📞 ${waPhone(buyer.phone)}\n` +
      `📦 ${address}` +
      (note ? `\n\n💬 ${note}` : '') +
      `\n\n_Order via Nukkad 🌿_`;
  }
  const msg = encodeURIComponent(msgBody);

  const phone = waPhone(curStore.whatsapp);

  // Save the order (capped wait on phones), then open WhatsApp
  await saveOrderBeforeLeaving({
    id: newOrderId(),
    store_handle: curStore.handle,
    store_name: curStore.brand_name,
    store_id: curStore.id || null,
    buyer_id: null,
    buyer_name: buyer.name,
    buyer_phone: buyer.phone,
    buyer_area: address,
    buyer_city: '',
    product_name: po?.productName || 'Order',
    product_price: po?.price || '—',
    status: 'pending'
  });
  // Cart orders: empty the cart quietly BEFORE leaving the page, so a
  // back/forward-cache restore on return still shows an empty cart
  if (po?.isCart) {
    _cart = [];
    _cartStoreHandle = null;
    closeCart();
    updateCartFab();
    updateCartButtons();
    document.getElementById('cart-fab').classList.remove('visible');
  }
  openWhatsApp(`https://wa.me/${phone}?text=${msg}`);

  // Close sheet instantly
  closeBuyerFlow();
  btn.disabled = false;
  btn.innerHTML = '💬 Send order on WhatsApp';
  showToast('Order sent! 🎉');
}

function buyerEditDetails() {
  // Allow buyer to correct their name/phone
  const buyer = getBuyer();
  // Clear stored name/phone so sheet 1 shows
  saveBuyer({ ...buyer, name: '', phone: '' });
  showBuyerSheet1();
}

function closeBuyerFlow() {
  document.getElementById('buyer-overlay').style.display = 'none';
  document.getElementById('buyer-sheet-1').style.display = 'none';
  document.getElementById('buyer-sheet-2').style.display = 'none';
  _pendingOrder = null;
}

// ═══════════════════════════════════
// SHOPPING CART
// Works within one store only
// Clears when switching stores
// ═══════════════════════════════════

let _cart = []; // array of {product, qty}
let _cartStoreHandle = null;

function getCartTotal() {
  return _cart.reduce((sum, item) =>
    sum + (parseFloat(item.product.price) || 0)
    * item.qty, 0);
}

function updateCartFab() {
  const fab = document.getElementById('cart-fab');
  const countEl = document.getElementById('cart-count');
  const totalEl = document.getElementById(
    'cart-total-fab');

  const totalItems = _cart.reduce(
    (sum, item) => sum + item.qty, 0);
  const total = getCartTotal();

  const show = totalItems > 0 &&
    document.getElementById('pg-store')?.classList.contains('on');
  fab.classList.toggle('visible', !!show);
  document.body.classList.toggle('has-cart', !!show); // lifts "Ask seller"
  if (show) {
    countEl.textContent = totalItems + (totalItems === 1 ? ' item' : ' items');
    totalEl.textContent = '· ₹' + total.toLocaleString('en-IN');
  }
}

function addToCart(e, product, storeHandle) {
  e.stopPropagation();

  // Clear cart if switching stores
  if (_cartStoreHandle &&
      _cartStoreHandle !== storeHandle) {
    _cart = [];
  }
  _cartStoreHandle = storeHandle;

  // Check if already in cart
  const existing = _cart.find(
    item => item.product.name === product.name);

  if (existing) {
    existing.qty += 1;
  } else {
    _cart.push({ product, qty: 1 });
  }

  // Update button to show in-cart state
  // The card stepper and the cart bar show the change (no toast)
  updateCartButtons(storeHandle);
  updateCartFab();
}

function removeFromCart(productName) {
  _cart = _cart.filter(
    item => item.product.name !== productName);
  if (_cart.length === 0) {
    _cartStoreHandle = null;
    document.getElementById('cart-fab')
      .classList.remove('visible');
  }
  updateCartButtons(_cartStoreHandle);
  updateCartFab();
  renderCartItems();
}

function updateQty(productName, delta) {
  const item = _cart.find(
    i => i.product.name === productName);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productName);
    return;
  }
  updateCartButtons();
  updateCartFab();
  renderCartItems();
}

function updateCartButtons() {
  // Product cards: "+ Cart" until added, then a − qty + stepper
  document.querySelectorAll('.sv-cart-ctl').forEach(ctl => {
    // Only this store's cart counts (another store may have a same-named product)
    const item = _cartStoreHandle === curStore?.handle && _cart.find(
      i => i.product.name === ctl.dataset.productName);
    ctl.classList.toggle('in-cart', !!item);
    if (item) ctl.querySelector('.sv-qty-num').textContent = item.qty;
  });
}

// − / + on a product card's stepper (− at 1 removes the item)
function cardStep(e, el, delta) {
  e.stopPropagation();
  updateQty(el.closest('.sv-cart-ctl').dataset.productName, delta);
}

function openCart() {
  if (_cart.length === 0) {
    showToast('Cart is empty — add some products!');
    return;
  }
  renderCartItems();
  document.getElementById('cart-overlay')
    .classList.add('open');

  const store = allStores.find(
    s => s.handle === _cartStoreHandle);
  document.getElementById('cart-store-name')
    .textContent = store
      ? '🛍️ ' + store.brand_name : '';
}

function closeCart() {
  document.getElementById('cart-overlay')
    .classList.remove('open');
}

function renderCartItems() {
  const container = document.getElementById(
    'cart-items');
  const totalEl = document.getElementById(
    'cart-total');

  container.innerHTML = _cart.map(item => {
    const imgHtml = item.product.image_url
      ? `<div class="cart-item-img">
           <img src="${safeUrl(item.product.image_url)}"
                alt="${esc(item.product.name)}">
         </div>`
      : `<div class="cart-item-img">
           ${esc(curStore?.emoji || '🛍️')}
         </div>`;

    return `<div class="cart-item">
      ${imgHtml}
      <div class="cart-item-info">
        <div class="cart-item-name">
          ${esc(item.product.name)}
        </div>
        <div class="cart-item-price">
          ₹${(parseFloat(item.product.price) *
            item.qty).toLocaleString('en-IN')}
          ${item.qty > 1
            ? `<span style="font-size:0.72rem;
               color:var(--ink-light);
               font-family:var(--font-body);">
               (₹${esc(item.product.price)} × ${item.qty})
               </span>`
            : ''}
        </div>
      </div>
      <div class="cart-item-qty">
        <button class="cart-qty-btn"
                onclick="updateQty(
                  ${jsArg(item.product.name)}, -1)">
          −
        </button>
        <span class="cart-qty-num">
          ${item.qty}
        </span>
        <button class="cart-qty-btn"
                onclick="updateQty(
                  ${jsArg(item.product.name)}, 1)">
          +
        </button>
      </div>
    </div>`;
  }).join('');

  const total = getCartTotal();
  totalEl.textContent =
    '₹' + total.toLocaleString('en-IN');
}

function clearCart() {
  _cart = [];
  _cartStoreHandle = null;
  closeCart();
  document.getElementById('cart-fab')
    .classList.remove('visible');
  updateCartButtons(null);
  showToast('Cart cleared');
}

async function cartCheckout() {
  if (_cart.length === 0) return;

  const store = allStores.find(
    s => s.handle === _cartStoreHandle);
  if (!store?.whatsapp) {
    showToast('Store contact not available');
    return;
  }

  // Build order items list
  const itemsList = _cart.map((item, i) =>
    `${i+1}. *${item.product.name}* × ${item.qty} — ₹${
      (parseFloat(item.product.price) * item.qty)
        .toLocaleString('en-IN')}`
  ).join('\n');

  const total = getCartTotal();

  // Use buyer flow for name/address
  _pendingOrder = {
    productName: itemsList,
    price: total.toString(),
    imageUrl: '',
    isCart: true
  };

  closeCart();

  const buyer = getBuyer();
  if (buyer?.name && buyer?.phone) {
    showBuyerSheet2();
  } else {
    showBuyerSheet1();
  }
}

function openDashPanel() {
  if (!curStore) return;
  const overlay = document.getElementById('dash-panel-overlay');
  overlay.style.display = 'flex';
  loadSellerDashboard(curStore.handle);
  fillSellerInfoForm();
}

function closeDashPanel() {
  document.getElementById('dash-panel-overlay').style.display = 'none';
}

function openEnqSheet() {
  // Pre-fill from buyer localStorage
  const buyer = getBuyer();
  const nameEl = document.getElementById('eq-name');
  const phoneEl = document.getElementById('eq-phone');
  if (nameEl && buyer?.name) nameEl.value = buyer.name;
  if (phoneEl && buyer?.phone) phoneEl.value = buyer.phone;
  document.getElementById('eq-prod').value = '';
  document.getElementById('eq-note').value = '';
  document.getElementById('enq-sheet-form').style.display = 'block';
  document.getElementById('enq-success').style.display = 'none';
  document.getElementById('enq-overlay').style.display = 'flex';
}

function closeEnqSheet() {
  document.getElementById('enq-overlay').style.display = 'none';
}

function shareStore() {
  const link = storeLink(curStore.handle);
  navigator.clipboard?.writeText(link).catch(()=>{});
  showToast('Link copied! 🔗');
}

function whatsappStore() {
  const link = storeLink(curStore.handle);
  const msg = encodeURIComponent(`Hey! Check out ${curStore.brand_name} on Nukkad 🌿\n\n${link}\n\n${curStore.tagline}`);
  openWhatsApp('https://wa.me/?text=' + msg);
}

// ═══════════════════════════════════
// CREATE STORE
// ═══════════════════════════════════
const EMOJIS = ['🌿','🌸','🍃','🌺','🌻','🌼','🍀','🧴','🧼','☕','🍋','🌹','💐','🌾','🫙','🍯','🧁','🎀','💎','🌙','🍳','🎨','💄','👗','🕯️','💍','🌮','🥗','🫐','🌶️'];

function buildEmojiPicker() {
  const row = document.getElementById('ep');
  EMOJIS.forEach(e => {
    const btn = document.createElement('button');
    btn.className = 'ep-btn' + (e==='🌿'?' sel':'');
    btn.textContent = e; btn.type = 'button';
    btn.onclick = () => {
      document.querySelectorAll('.ep-btn').forEach(b => b.classList.remove('sel'));
      btn.classList.add('sel'); NS.emoji = e;
    };
    row.appendChild(btn);
  });
}

function pickCat(el) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel'); NS.category = el.textContent;
}

function startCreate() {
  NS = {brand_name:'',emoji:'🌿',category:'',tagline:'',city:'',whatsapp:'',handle:'',bg_idx:0};
  NSProducts = [];
  productImageFiles = {};
  pc = 0;
  document.getElementById('prod-list').innerHTML = '';
  ['c-bname','c-tag','c-city'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  ['u-name','u-email','u-phone','u-area','u-city'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('sel'));
  document.querySelectorAll('.ep-btn').forEach(b => { b.classList.remove('sel'); if(b.textContent==='🌿') b.classList.add('sel'); });
  NS.emoji = '🌿';

  // Pre-fill if returning user
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  if (saved.name) {
    document.getElementById('u-name').value = saved.name || '';
    document.getElementById('u-email').value = saved.email || '';
    document.getElementById('u-phone').value = saved.phone || '';
    document.getElementById('u-area').value = saved.area || '';
    document.getElementById('u-city').value = saved.city || '';
  }

  csShow(0);
  showPg('create');
}

function s0to1() {
  const name = document.getElementById('u-name').value.trim();
  const email = document.getElementById('u-email').value.trim();
  const phone = document.getElementById('u-phone').value.trim();
  const area = document.getElementById('u-area').value.trim();
  const city = document.getElementById('u-city').value.trim();

  let ok = true;
  const missing = [];
  [['u-name','cerr-uname','Name'],['u-email','cerr-uemail','Email'],['u-phone','cerr-uphone','WhatsApp Number'],['u-area','cerr-uarea','Area'],['u-city','cerr-ucity','City']].forEach(([id,eid,label]) => {
    const v = document.getElementById(id).value.trim();
    document.getElementById(eid).style.display = v ? 'none' : 'block';
    if(!v) { ok = false; missing.push([label, id]); }
  });
  if (!ok) { csShowMissing(missing); return; }

  USER = {name, email, phone, area, city};
  NS.whatsapp = phone;
  NS.city = city;

  // Save to localStorage
  localStorage.setItem('nukkad_user', JSON.stringify(USER));
  const initial = USER.name.charAt(0).toUpperCase();
  const navAv = document.getElementById('nav-av-btn');
  if (navAv) navAv.textContent = initial;
  document.getElementById('nav-my-store') && (document.getElementById('nav-my-store').style.display = 'block');

  csShow(1);
}

function csShow(n) {
  [0,1,2,3].forEach(i => { const el = document.getElementById('s'+i); if(el) el.style.display = i===n?'':'none'; });
  window.scrollTo(0,0);
}

// Pop-up naming the missed fields + scroll to the first one
function csShowMissing(missing) {
  showToast('Please fill in: ' + missing.map(m => m[0]).join(', '));
  const first = document.getElementById(missing[0][1]);
  if (first) {
    first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (first.focus) first.focus({ preventScroll: true });
  }
}

function s1Validate() {
  let ok = true;
  const missing = [];
  // Tagline is optional — only brand name is required here
  [['c-bname','cerr-name','Brand Name']].forEach(([id,eid,label]) => {
    const v = document.getElementById(id).value.trim();
    document.getElementById(eid).style.display = v ? 'none' : 'block';
    if(!v) { ok=false; missing.push([label, id]); }
  });
  const ce = document.getElementById('cerr-cat');
  if(!NS.category){ce.style.display='block';ok=false;missing.push(['Category','cerr-cat']);} else ce.style.display='none';
  document.getElementById('cerr-tag').style.display = 'none';
  if (!ok) csShowMissing(missing);
  return ok;
}

function s1to2() {
  if(!s1Validate()) return;
  NS.brand_name = document.getElementById('c-bname').value.trim();
  NS.tagline = document.getElementById('c-tag').value.trim();
  const cityOverride = document.getElementById('c-city').value.trim();
  if(cityOverride) NS.city = cityOverride;
  if(pc===0) addProd();
  csShow(2);
}

function s2to3() {
  const prods = collectProds();
  if(!prods.length){showToast('Add at least one product! 📦');return;}
  NSProducts = prods;
  NS.bg_idx = Math.floor(Math.random()*BG.length);
  buildPreview();
  csShow(3);
}

// ─── ADD PRODUCT (with image upload) ───
function addProd() {
  pc++;
  const id = pc;
  const list = document.getElementById('prod-list');
  const d = document.createElement('div');
  d.className = 'pe open'; d.id = 'pe-'+id;
  d.innerHTML = `
    <div class="pe-hdr" onclick="togglePe(${id})">
      <div><div class="pe-hdr-name" id="phn-${id}">Product ${id}</div><div class="pe-hdr-price" id="php-${id}">Fill details below</div></div>
      <span class="pe-toggle">▾</span>
    </div>
    <div class="pe-body">
      <div class="cf" style="margin:0">
        <label class="cl">Product Photo</label>
        <div class="img-upload-area" id="iua-${id}">
          <div id="ipl-${id}">
            <div style="font-size:1.5rem;margin-bottom:0.3rem">📷</div>
            <div class="img-upload-label">Upload a product photo (optional)</div>
            <button type="button" class="img-upload-btn" onclick="document.getElementById('img-${id}').click()">📷 Choose Photo</button>
          </div>
          <div id="ipw-${id}" style="display:none">
            <img id="ipv-${id}" class="img-upload-preview" alt="preview">
            <button type="button" class="img-change-btn" onclick="document.getElementById('img-${id}').click()">Change Photo</button>
          </div>
          <input type="file" class="img-upload-input" id="img-${id}" accept="image/*" onchange="handleImgSelect(${id},event)">
        </div>
      </div>
      <div class="pe-row">
        <div class="cf" style="margin:0"><label class="cl">Name <span>*</span></label>
          <input type="text" class="ci" id="pn-${id}" placeholder="Product name"
            oninput="document.getElementById('phn-${id}').textContent=this.value||'Product ${id}'">
        </div>
        <div class="cf" style="margin:0"><label class="cl">Price ₹ <span>*</span></label>
          <input type="number" class="ci" id="pp-${id}" placeholder="299"
            oninput="document.getElementById('php-${id}').textContent=this.value?'₹'+this.value:'Fill details below'">
        </div>
      </div>
      <div class="cf" style="margin:0"><label class="cl">Description</label>
        <div class="enhance-wrap">
          <textarea class="ct" id="pd-${id}" placeholder="What does it do? Who is it for?" rows="2" style="padding-bottom:2.2rem"></textarea>
          <button type="button" class="enhance-btn" onclick="enhanceDesc('pd-${id}',this)">✨ Enhance</button>
        </div>
      </div>
      <button class="rm-btn" onclick="removePe(${id})">✕ Remove</button>
    </div>`;
  list.appendChild(d);
}

async function handleImgSelect(id, e) {
  const picked = e.target.files[0];
  e.target.value = '';
  if (!picked) return;
  const file = await cropProductPhoto(picked);
  if (!file) return;
  productImageFiles[id] = file;
  const reader = new FileReader();
  reader.onload = (ev) => {
    document.getElementById('ipv-'+id).src = ev.target.result;
    document.getElementById('ipl-'+id).style.display = 'none';
    document.getElementById('ipw-'+id).style.display = 'block';
    document.getElementById('iua-'+id).classList.add('has-img');
  };
  reader.readAsDataURL(file);
}

function togglePe(id){document.getElementById('pe-'+id).classList.toggle('open');}
function removePe(id){
  const el=document.getElementById('pe-'+id);
  el.style.opacity='0';el.style.transform='translateY(-6px)';el.style.transition='all 0.2s';
  setTimeout(()=>el.remove(),200);
  delete productImageFiles[id];
}
function collectProds(){
  const ps=[];
  document.querySelectorAll('.pe').forEach(e=>{
    const id=e.id.replace('pe-','');
    const n=document.getElementById('pn-'+id)?.value.trim();
    const p=document.getElementById('pp-'+id)?.value.trim();
    const d=document.getElementById('pd-'+id)?.value.trim();
    const imgSrc=document.getElementById('ipv-'+id)?.src||null;
    if(n&&p) ps.push({name:n,price:p,description:d||'',previewSrc:imgSrc&&imgSrc.startsWith('data:')?imgSrc:null,prodId:parseInt(id)});
  });
  return ps;
}

function buildPreview(){
  const bgColors=BG[NS.bg_idx];
  const bg=`linear-gradient(135deg, ${bgColors[0]}, ${bgColors[1]}, ${bgColors[2]}, ${bgColors[3]})`;
  let h=handleFromName(NS.brand_name);
  // Names in other scripts clean to '' — fall back to a stable generated handle
  if(!h) h=NS.handle||('store'+Math.random().toString(36).slice(2,8));
  // Can't share a link with a real site path (e.g. /api)
  if(RESERVED_HANDLES.includes(h)) h=h+'store';
  NS.handle=h;
  const prodsH=NSProducts.map(p=>`
    <div class="pv-prod">
      <div class="pv-prod-img">${p.previewSrc ? `<img src="${safeUrl(p.previewSrc)}" alt="${esc(p.name)}">` : esc(NS.emoji)}</div>
      <div class="pv-prod-body">
        <div class="pv-prod-name">${esc(p.name)}</div>
        <div class="pv-prod-desc">${esc(p.description||'Quality product.')}</div>
        <div class="pv-prod-price">₹${esc(p.price)}</div>
      </div>
    </div>`).join('');
  document.getElementById('pv-content').innerHTML=`
    <div class="pv-cover" style="background:${bg}"></div>
    <div class="pv-body">
      <div class="pv-av-row">
        <div class="pv-av">${esc(NS.emoji)}</div>
        <span style="font-size:0.7rem;color:var(--ink-light);background:var(--paper-deep);padding:0.22rem 0.65rem;border-radius:100px;border:1px solid var(--border);margin-top:1.2rem">Preview</span>
      </div>
      <div class="pv-name serif">${esc(NS.brand_name)}</div>
      <div class="pv-tagline">${esc(NS.tagline)}</div>
      <div class="pv-badges">
        <span class="pv-badge">${esc(NS.category)}</span>
        ${NS.city?`<span class="pv-badge">📍 ${esc(NS.city)}</span>`:''}
        <span class="pv-badge">✓ Verified</span>
        <span class="pv-badge">💬 WhatsApp orders</span>
      </div>
      <div class="pv-prods">${prodsH}</div>
      <div class="pv-link">
        <div>
          <div style="font-size:0.68rem;color:var(--ink-light);margin-bottom:0.12rem">Your store link</div>
          <div class="pv-link-text">thenukkad.store/${h}</div>
        </div>
        <button class="pv-copy" onclick="navigator.clipboard?.writeText(storeLink('${h}'));showToast('Copied! 🔗')">Copy</button>
      </div>
      <p style="font-size:0.76rem;color:var(--ink-light);text-align:center">Happy with it? Hit Publish to go live 🚀</p>
    </div>`;
}

// ─── STORE LINK FROM NAME ───
// Hindi/Marathi (Devanagari) and Gujarati letters → English letters,
// so "सुतकला" gives thenukkad.store/sutakala, not a random code
const DEVA_CONS = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n',
  'ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n',
  'प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','ळ':'l','व':'v',
  'श':'sh','ष':'sh','स':'s','ह':'h'};
const DEVA_VOWEL = {'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ए':'e','ऐ':'ai',
  'ओ':'o','औ':'au','ऑ':'o','ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','े':'e','ै':'ai',
  'ो':'o','ौ':'au','ॉ':'o','ं':'n','ँ':'n','ः':'h'};
function transliterateIndic(text) {
  // Gujarati sits 0x180 above Devanagari in the same order
  const chars = [...text.normalize('NFC')].map(c => {
    const code = c.charCodeAt(0);
    return code >= 0x0A80 && code <= 0x0AFF ? String.fromCharCode(code - 0x180) : c;
  }).filter(c => c !== '\u093C'); // nukta
  let out = '';
  chars.forEach((c, i) => {
    if (DEVA_CONS[c]) {
      out += DEVA_CONS[c];
      const next = chars[i + 1];
      // Inherent "a" unless a vowel sign or halant follows, or the word ends
      if (next && (DEVA_CONS[next] || 'ंँः'.includes(next))) out += 'a';
    } else if (DEVA_VOWEL[c]) {
      out += DEVA_VOWEL[c];
    } else if (c >= '\u0966' && c <= '\u096F') {
      out += c.charCodeAt(0) - 0x966; // Devanagari digits
    } else if (c !== '\u094D') {
      out += c;
    }
  });
  return out;
}
function handleFromName(name) {
  return transliterateIndic(name || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // é → e
    .toLowerCase().replace(/[^a-z0-9]/g, '');
}

// ─── PUBLISH ───
async function publish(){
  const btn = document.getElementById('publish-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> Publishing...';

  try {
    // Name taken? Use the next free number: sutkala2, sutkala3, ...
    const { data: taken } = await sb.from('stores').select('handle')
      .like('handle', NS.handle + '%');
    const used = new Set((taken || []).map(r => r.handle));
    if (used.has(NS.handle)) {
      let n = 2;
      while (used.has(NS.handle + n)) n++;
      NS.handle = NS.handle + n;
    }

    // Insert store
    const { data: { user: authUser } } = await sb.auth.getUser();
    const insertStore = () => sb.from('stores').insert({
      handle: NS.handle,
      brand_name: NS.brand_name,
      emoji: NS.emoji,
      category: NS.category,
      tagline: NS.tagline,
      city: NS.city,
      whatsapp: NS.whatsapp,
      bg_idx: NS.bg_idx,
      owner_email: authUser ? authUser.email : (USER.email || '')
    });
    let { error: storeError } = await insertStore();
    // A deleted store keeps its handle but is hidden from the check above,
    // so the clash shows up here as a unique violation (23505)
    if (storeError?.code === '23505') {
      NS.handle = NS.handle + '_' + Date.now().toString(36).slice(-4);
      ({ error: storeError } = await insertStore());
    }
    if (storeError) throw storeError;

    // Upload images + insert products
    if (NSProducts.length > 0) {
      const prodsToInsert = await Promise.all(NSProducts.map(async (p) => {
        let imageUrl = null;
        const imgFile = productImageFiles[p.prodId];
        if (imgFile) {
          try {
            const ext = imgFile.name.split('.').pop();
            const fileName = `${NS.handle}/${Date.now()}_${p.prodId}.${ext}`;
            const { error: upErr } = await sb.storage.from('product-images').upload(fileName, imgFile, { upsert: true });
            if (!upErr) {
              const { data: urlData } = sb.storage.from('product-images').getPublicUrl(fileName);
              imageUrl = urlData.publicUrl;
            }
          } catch(imgErr) { console.error('Image upload error:', imgErr); }
        }
        return { store_handle: NS.handle, name: p.name, price: p.price, description: p.description, image_url: imageUrl };
      }));

      const { error: prodsError } = await sb.from('products').insert(prodsToInsert);
      if (prodsError) throw prodsError;
    }

    // Save store slug
    _myStoresCache = null; // new store — refetch list next time
    localStorage.setItem('nukkad_store_slug', NS.handle);
    const myStores = JSON.parse(localStorage.getItem('nukkad_my_stores') || '[]');
    if (!myStores.includes(NS.handle)) myStores.push(NS.handle);
    localStorage.setItem('nukkad_my_stores', JSON.stringify(myStores));

    // Add to local state
    const newStore = { ...NS, products: NSProducts };
    allStores.unshift(newStore);
    filteredStores = [...allStores];
    renderMarket(allStores);

    document.getElementById('so-hdl').textContent = NS.handle;
    document.getElementById('success-ov').classList.add('show');
    window.scrollTo(0,0);

  } catch(e) {
    console.error('Publish error:', e);
    showToast('Error publishing — please try again');
    btn.disabled = false;
    btn.innerHTML = '🚀 Publish My Store';
  }
}

function copySuccessLink(){
  const url = storeLink(NS.handle);
  navigator.clipboard?.writeText(url).catch(()=>{});
  showToast('Link copied! 🔗');
}
function successWA(){
  const url = storeLink(NS.handle);
  const msg=encodeURIComponent(`Hey! I just created my store on Nukkad 🌿\n\nShop here: ${url}\n\n${NS.tagline}`);
  openWhatsApp('https://wa.me/?text='+msg);
}
function viewNewStore(){
  document.getElementById('success-ov').classList.remove('show');
  loadStores().then(() => openStore(NS.handle));
}

// ═══════════════════════════════════
// QR CODE
// ═══════════════════════════════════
function showAddProductModal() {
  document.getElementById('apm-name').value = '';
  document.getElementById('apm-price').value = '';
  document.getElementById('apm-desc').value = '';
  document.getElementById('apm-ipv').src = '';
  document.getElementById('apm-ipl').style.display = 'block';
  document.getElementById('apm-ipw').style.display = 'none';
  document.getElementById('apm-iua').classList.remove('has-img');
  document.getElementById('add-prod-modal').classList.add('open');

  // Reset AI builder state
  aiTranscript = '';
  aiIsRecording = false;
  aiStopping = false;
  if (aiVoiceRecognition) {
    aiVoiceRecognition.stop();
    aiVoiceRecognition = null;
  }
  const genBtn = document.getElementById('ai-generate-btn');
  if (genBtn) {
    genBtn.disabled = true;
    genBtn.innerHTML = '✨ Auto-fill with AI';
  }
  const voiceBtn = document.getElementById('ai-voice-btn');
  if (voiceBtn) {
    voiceBtn.textContent = '🎙 Hold to speak';
    voiceBtn.classList.remove('recording');
  }
  const statusEl = document.getElementById('ai-voice-status');
  if (statusEl) {
    statusEl.textContent = 'Describe your product in English';
  }
  const transcriptEl = document.getElementById('ai-transcript-box');
  if (transcriptEl) {
    transcriptEl.style.display = 'none';
    transcriptEl.textContent = '';
  }
}

function closeAddProductModal() {
  document.getElementById('add-prod-modal').classList.remove('open');
}

let apmImageFile = null;

// ═══════════════════════════════════
// PHOTO CROPPER
// Fixed 1:1 frame before product photo
// uploads: drag to reposition, pinch /
// slider / wheel to zoom. Exports a
// 1080×1080 WebP (JPEG fallback), q 0.8
// ═══════════════════════════════════

const CROP_OUTPUT = 1440;
const CROP_MAX_ZOOM = 4;
let _crop = null;
let _cropBound = false;

// Resolves with the cropped File, or null if the seller
// cancels. A photo the browser can't open (e.g. HEIC on
// desktop) falls back to the original file, as before.
function cropProductPhoto(file) {
  return new Promise(resolve => {
    if (!file) return resolve(null);
    if (_crop) cropClose(null);
    if (!_cropBound) { cropBindEvents(); _cropBound = true; }
    const url = URL.createObjectURL(file);
    const img = document.getElementById('crop-img');
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.onload = () => {
      img.onload = img.onerror = null;
      document.getElementById('crop-overlay').classList.add('open');
      const frame = document.getElementById('crop-frame');
      const F = frame.clientWidth;
      // Zoom 1 = image just covers the frame
      const base = Math.max(F / img.naturalWidth, F / img.naturalHeight);
      _crop = { file, url, img, frame, F, base, zoom: 1,
        x: (F - img.naturalWidth * base) / 2,
        y: (F - img.naturalHeight * base) / 2,
        pointers: new Map(), resolve };
      cropRender();
    };
    img.src = url;
  });
}

// Upload file extension for a (possibly cropped) photo
function cropExt(file) {
  return file && file._cropped ? file.name.split('.').pop() : 'jpg';
}

// Keep the image covering the frame, then draw it
function cropRender() {
  const c = _crop;
  const s = c.base * c.zoom;
  const w = c.img.naturalWidth * s, h = c.img.naturalHeight * s;
  c.x = Math.min(0, Math.max(c.F - w, c.x));
  c.y = Math.min(0, Math.max(c.F - h, c.y));
  c.img.style.width = w + 'px';
  c.img.style.height = h + 'px';
  c.img.style.transform = `translate(${c.x}px, ${c.y}px)`;
  document.getElementById('crop-zoom').value = c.zoom;
}

// Zoom while keeping the point (cx, cy) in the frame fixed
function cropSetZoom(z, cx, cy) {
  const c = _crop;
  z = Math.min(CROP_MAX_ZOOM, Math.max(1, z));
  const k = z / c.zoom;
  c.x = cx - (cx - c.x) * k;
  c.y = cy - (cy - c.y) * k;
  c.zoom = z;
  cropRender();
}

function cropBindEvents() {
  const frame = document.getElementById('crop-frame');
  const rel = e => {
    const r = frame.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  frame.addEventListener('pointerdown', e => {
    if (!_crop) return;
    try { frame.setPointerCapture(e.pointerId); } catch (_) {}
    _crop.pointers.set(e.pointerId, rel(e));
  });
  frame.addEventListener('pointermove', e => {
    const c = _crop;
    if (!c || !c.pointers.has(e.pointerId)) return;
    const old = c.pointers.get(e.pointerId);
    const now = rel(e);
    c.pointers.set(e.pointerId, now);
    if (c.pointers.size === 1) {
      // Drag
      c.x += now.x - old.x;
      c.y += now.y - old.y;
      cropRender();
    } else if (c.pointers.size === 2) {
      // Pinch: zoom by finger distance, pan by midpoint
      const other = [...c.pointers].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(old.x - other.x, old.y - other.y);
      const d1 = Math.hypot(now.x - other.x, now.y - other.y);
      c.x += (now.x - old.x) / 2;
      c.y += (now.y - old.y) / 2;
      if (d0 > 0) cropSetZoom(c.zoom * d1 / d0,
        (now.x + other.x) / 2, (now.y + other.y) / 2);
      else cropRender();
    }
  });
  const end = e => { if (_crop) _crop.pointers.delete(e.pointerId); };
  frame.addEventListener('pointerup', end);
  frame.addEventListener('pointercancel', end);
  frame.addEventListener('wheel', e => {
    if (!_crop) return;
    e.preventDefault();
    const p = rel(e);
    cropSetZoom(_crop.zoom * Math.exp(-e.deltaY * 0.002), p.x, p.y);
  }, { passive: false });
  document.getElementById('crop-zoom').addEventListener('input', e => {
    if (_crop) cropSetZoom(+e.target.value, _crop.F / 2, _crop.F / 2);
  });
  document.addEventListener('keydown', e => {
    if (_crop && e.key === 'Escape') cropCancel();
  });
  // Frame size can change on rotate / resize
  window.addEventListener('resize', () => {
    const c = _crop;
    if (!c) return;
    const F = c.frame.clientWidth;
    if (!F || F === c.F) return;
    const k = F / c.F;
    c.x *= k; c.y *= k; c.base *= k; c.F = F;
    cropRender();
  });
}

function cropClose(result) {
  const c = _crop;
  if (!c) return;
  _crop = null;
  document.getElementById('crop-overlay').classList.remove('open');
  URL.revokeObjectURL(c.url);
  c.img.removeAttribute('src');
  c.resolve(result);
}

function cropCancel() { cropClose(null); }

async function cropDone() {
  const c = _crop;
  if (!c) return;
  const btn = document.getElementById('crop-done-btn');
  btn.disabled = true;
  try {
    const s = c.base * c.zoom;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = CROP_OUTPUT;
    const ctx = canvas.getContext('2d');
    // White behind transparent PNGs (JPEG has no alpha)
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, CROP_OUTPUT, CROP_OUTPUT);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c.img, -c.x / s, -c.y / s, c.F / s, c.F / s,
      0, 0, CROP_OUTPUT, CROP_OUTPUT);
    const toBlob = type =>
      new Promise(r => canvas.toBlob(r, type, 0.92));
    // Browsers that can't encode WebP return PNG instead
    let blob = await toBlob('image/webp');
    if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg');
    if (!blob) throw new Error('Canvas export failed');
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const out = new File([blob], `product_${Date.now()}.${ext}`,
      { type: blob.type });
    out._cropped = true;
    cropClose(out);
  } catch (err) {
    console.error('Crop failed, using original:', err);
    cropClose(c.file);
  } finally {
    btn.disabled = false;
  }
}

// ═══════════════════════════════════
// IMAGE PROCESSOR
// Square crop + compress before upload
// Applied to NEW uploads only —
// existing images are never touched
// ═══════════════════════════════════

function processProductImage(file, outputSize, quality) {
  // outputSize default 800, quality default 0.85
  const size = outputSize || 800;
  const q = quality || 0.85;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Not an image file'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image load failed'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // No background fill — transparent canvas
        // The blurred background on the display
        // side handles gaps cleanly
        ctx.clearRect(0, 0, size, size);

        // Contain — never crop, always show full product
        // No padding — use full canvas
        const scale = Math.min(
          size / img.width,
          size / img.height
        );
        const dw = img.width  * scale;
        const dh = img.height * scale;
        const dx = (size - dw) / 2;
        const dy = (size - dh) / 2;

        ctx.drawImage(img, dx, dy, dw, dh);

        // Convert to compressed JPEG blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Canvas conversion failed'));
              return;
            }
            // Create a File from the blob
            const processed = new File(
              [blob],
              'product_' + Date.now() + '.png',
              { type: 'image/png' }
            );
            resolve(processed);
          },
          'image/png'
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleApmImg(e) {
  const picked = e.target.files[0];
  e.target.value = '';
  if (!picked) return;
  const file = await cropProductPhoto(picked);
  if (!file) return;
  apmImageFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    document.getElementById('apm-ipv').src = ev.target.result;
    document.getElementById('apm-ipl').style.display = 'none';
    document.getElementById('apm-ipw').style.display = 'block';
    document.getElementById('apm-iua').classList.add('has-img');
  };
  reader.readAsDataURL(file);
}

async function saveNewProduct() {
  const name = document.getElementById('apm-name').value.trim();
  const price = document.getElementById('apm-price').value.trim();
  const desc = document.getElementById('apm-desc').value.trim();
  if (!name || !price) { showToast('Please enter name and price'); return; }

  const btn = document.getElementById('apm-save-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> Saving...';

  try {
    let imageUrl = null;
    if (apmImageFile) {
      const ext = apmImageFile.name.split('.').pop();
      const fileName = `${curStore.handle}/${Date.now()}.${ext}`;
      const { error: upErr } = await sb.storage.from('product-images').upload(fileName, apmImageFile, { upsert: true });
      if (!upErr) {
        const { data: urlData } = sb.storage.from('product-images').getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }
    }

    const { error } = await sb.from('products').insert({
      store_handle: curStore.handle,
      name, price, description: desc, image_url: imageUrl
    });
    if (error) throw error;

    showToast('Product added! 🎉');
    closeAddProductModal();
    apmImageFile = null;

    // Reload store
    await loadStores();
    openStore(curStore.handle);

  } catch(e) {
    console.error(e);
    showToast('Error saving product');
  }
  btn.disabled = false;
  btn.innerHTML = 'Save Product';
}

// ═══════════════════════════════════
// AI PRODUCT BUILDER — VOICE + PHOTO
// ═══════════════════════════════════

let aiVoiceRecognition = null;
let aiTranscript = '';
let aiIsRecording = false;
let aiStopping = false;

function startVoiceRecording() {
  if (aiVoiceRecognition) return; // already starting/recording — ignore repeat pointerdown

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showToast('Voice not supported — type the details manually');
    return;
  }

  aiStopping = false;
  aiTranscript = '';

  const rec = new SpeechRecognition();
  aiVoiceRecognition = rec;
  rec.continuous = true;
  rec.interimResults = true;
  // English only for now
  rec.lang = 'en-IN';

  const btn = document.getElementById('ai-voice-btn');
  const status = document.getElementById('ai-voice-status');
  const transcriptBox = document.getElementById('ai-transcript-box');

  rec.onstart = () => {
    if (aiVoiceRecognition !== rec) return; // stale — a newer session has already replaced this one
    if (aiStopping) { rec.stop(); return; } // user already released before the mic actually engaged
    aiIsRecording = true;
    btn.textContent = '⏹ Recording... release to stop';
    btn.classList.add('recording');
    status.textContent = 'Listening... speak now 🎙';
    transcriptBox.style.display = 'block';
    transcriptBox.textContent = '...';
  };

  rec.onresult = (event) => {
    if (aiVoiceRecognition !== rec) return;
    let interim = '';
    let final = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        final += t + ' ';
      } else {
        interim += t;
      }
    }
    aiTranscript += final;
    transcriptBox.textContent = (aiTranscript + interim).trim() || '...';
  };

  rec.onerror = (e) => {
    if (aiVoiceRecognition !== rec) return;
    console.error('Voice error:', e.error);
    if (e.error === 'not-allowed') {
      showToast('Microphone permission denied');
    } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
      showToast('Voice error — try again');
    }
  };

  rec.onend = () => {
    if (aiVoiceRecognition !== rec) return;
    if (aiIsRecording && !aiStopping) {
      // Browser cut the session off on its own (e.g. silence timeout) — keep listening
      rec.start();
      return;
    }
    // Real end of the session — final results have been flushed into aiTranscript by now
    finishVoiceRecording();
  };

  rec.start();
}

function stopVoiceRecording() {
  if (!aiVoiceRecognition) return;
  aiStopping = true;
  aiVoiceRecognition.stop();
  // UI + transcript check happen in onend, once pending final results have arrived
}

function finishVoiceRecording() {
  aiIsRecording = false;
  aiStopping = false;
  aiVoiceRecognition = null;

  const btn = document.getElementById('ai-voice-btn');
  const status = document.getElementById('ai-voice-status');
  const generateBtn = document.getElementById('ai-generate-btn');

  btn.textContent = '🎙 Hold to speak';
  btn.classList.remove('recording');

  if (aiTranscript.trim()) {
    status.textContent = '✓ Got it! Now tap Auto-fill.';
    generateBtn.disabled = false;
    document.getElementById('ai-transcript-box').textContent = aiTranscript.trim();
  } else {
    status.textContent = 'No speech detected — try again';
    generateBtn.disabled = true;
  }
}

async function aiGenerateProduct() {
  const generateBtn = document.getElementById('ai-generate-btn');
  const hasPhoto = !!apmImageFile;
  const hasVoice = !!aiTranscript.trim();

  if (!hasVoice && !hasPhoto) {
    showToast('Add a photo or record your voice first');
    return;
  }

  generateBtn.disabled = true;
  generateBtn.innerHTML = '<span class="spin"></span> AI is reading your product...';

  try {
    // Build the request payload — the actual Claude call happens
    // server-side in a Supabase Edge Function, which holds the
    // Anthropic API key as a secret. We never call api.anthropic.com
    // or handle the key directly in the browser.
    const payload = { transcript: aiTranscript.trim() };
    if (hasPhoto) {
      payload.image_base64 = await fileToBase64(apmImageFile);
      payload.image_mime_type = apmImageFile.type || 'image/jpeg';
    }

    const { data, error } = await sb.functions.invoke('ai-generate-product', {
      body: payload
    });

    if (error) {
      // supabase-js wraps a non-2xx edge function response in a generic
      // FunctionsHttpError — the actual reason is in the response body,
      // not error.message, so pull it out for a useful toast.
      let detail = error.message || 'Unknown error';
      if (error.context && typeof error.context.json === 'function') {
        try {
          const body = await error.context.json();
          if (body && body.error) detail = body.error;
        } catch (_) { /* body already consumed or not JSON */ }
      }
      throw new Error(detail);
    }
    const parsed = data;

    // Fill in the form fields
    if (parsed.name) {
      document.getElementById('apm-name').value = parsed.name;
    }
    if (parsed.price && parsed.price > 0) {
      document.getElementById('apm-price').value = parsed.price;
    }
    if (parsed.description) {
      document.getElementById('apm-desc').value = parsed.description;
    }

    // Visual feedback — glow the filled fields
    const box = document.querySelector('.apm-box');
    box.classList.add('ai-filled-glow');
    setTimeout(() => box.classList.remove('ai-filled-glow'), 2000);

    showToast('✨ AI filled your listing! Review and save.');
    generateBtn.innerHTML = '✓ Done — edit if needed';

  } catch(err) {
    console.error('AI generate error:', err);
    showToast('AI error: ' + (err.message || 'could not read product — fill manually'));
    generateBtn.disabled = false;
    generateBtn.innerHTML = '✨ Try again';
  }
}

// Helper: convert File to base64 string
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Strip the data:image/jpeg;base64, prefix
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function showQR() {
  const handle = NS.handle || (curStore && curStore.handle);
  if (!handle) return;
  if (!(await ensureQRLib())) {
    showToast('QR could not be loaded, check your connection');
    return;
  }
  const url = storeLink(handle);
  document.getElementById('qr-url-label').textContent = url;
  document.getElementById('qr-canvas').innerHTML = '';
  new QRCode(document.getElementById('qr-canvas'), {
    text: url, width: 200, height: 200,
    colorDark: '#1A0F0A', colorLight: '#FFFBF4',
    correctLevel: QRCode.CorrectLevel.H
  });
  document.getElementById('qr-modal').classList.add('open');
}

function closeQR() { document.getElementById('qr-modal').classList.remove('open'); }

function downloadQR() {
  const canvas = document.querySelector('#qr-canvas canvas');
  if (!canvas) { showToast('QR not ready yet'); return; }
  const link = document.createElement('a');
  const handle = NS.handle || (curStore && curStore.handle) || 'store';
  link.download = handle + '-qr.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('QR downloaded! 📥');
}

// ═══════════════════════════════════
// UTILS
// ═══════════════════════════════════


// ═══════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════
let currentAuthUser = null;

// Check session on load
async function initAuth() {
  const { data: { session } } = await sb.auth.getSession();
  if (session?.user) {
    currentAuthUser = session.user;
    onAuthSuccess(session.user, false);
  }
  // Listen for auth changes
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      // User clicked reset link in email
      openAuthModal('reset');
    } else if (event === 'SIGNED_IN' && session?.user) {
      currentAuthUser = session.user;
      onAuthSuccess(session.user, false);
    } else if (event === 'SIGNED_OUT') {
      currentAuthUser = null;
      onSignOut();
    }
  });
}

function openAuthModal(tab = 'login') {
  const fab = document.getElementById('chat-fab');
  if (fab) fab.classList.remove('visible');
  switchAuthTab(tab);
  document.getElementById('auth-modal').classList.add('open');
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.remove('open');
  document.getElementById('login-err').classList.remove('show');
  document.getElementById('signup-err').classList.remove('show');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('auth-modal').classList.contains('open')) closeAuthModal();
});

function switchAuthTab(tab) {
  ['login','signup','forgot','reset','otp'].forEach(t => {
    const el = document.getElementById('auth-' + t + '-form');
    if (el) el.style.display = t === tab ? 'block' : 'none';
  });
  document.getElementById('auth-tab-login').classList.toggle('on', tab === 'login');
  document.getElementById('auth-tab-signup').classList.toggle('on', tab === 'signup');

  // Reset forgot form state when switching to it
  if (tab === 'forgot') {
    const s = document.getElementById('forgot-success');
    const e = document.getElementById('forgot-err');
    const em = document.getElementById('forgot-email');
    if (s) s.style.display = 'none';
    if (e) e.textContent = '';
    if (em) em.value = '';
  }
  if (tab === 'otp') otpShowStep('email');
}

// ── Email code (OTP) login — existing accounts only ──
// Supabase emails the code via the "Magic Link" template, which must
// contain {{ .Token }}. New users still sign up with the normal form.
function otpShowStep(step) {
  const codeStep = step === 'code';
  document.getElementById('otp-email-field').style.display = codeStep ? 'none' : 'block';
  document.getElementById('otp-code-field').style.display = codeStep ? 'block' : 'none';
  document.getElementById('otp-resend').style.display = codeStep ? 'block' : 'none';
  document.getElementById('otp-err').classList.remove('show');
  const btn = document.getElementById('otp-btn');
  btn.disabled = false;
  btn.textContent = codeStep ? 'Verify & Log In' : 'Send Code';
  btn.onclick = codeStep ? () => verifyLoginCode() : () => sendLoginCode();
  document.getElementById('otp-sub').textContent = codeStep
    ? `Enter the code we sent to ${document.getElementById('otp-email').value.trim()}`
    : "We'll email you a 6-digit code. No password needed.";
  if (codeStep) {
    document.getElementById('otp-code').value = '';
    document.getElementById('otp-code').focus();
  }
}

async function sendLoginCode(resend) {
  const email = document.getElementById('otp-email').value.trim();
  if (!email) { showAuthErr('otp', 'Please enter your email'); return; }
  const btn = document.getElementById('otp-btn');
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Sending...';
  const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  btn.disabled = false;
  if (error) {
    btn.textContent = resend ? 'Verify & Log In' : 'Send Code';
    const msg = /signups not allowed|not found/i.test(error.message)
      ? 'No account with this email. Please sign up first.'
      : /rate|seconds/i.test(error.message)
        ? 'Please wait a minute before asking for another code.'
        : error.message;
    showAuthErr('otp', msg);
    return;
  }
  otpShowStep('code');
  showToast(resend ? 'New code sent ✉️' : 'Code sent! Check your email ✉️');
}

async function verifyLoginCode() {
  const email = document.getElementById('otp-email').value.trim();
  const token = document.getElementById('otp-code').value.replace(/\D/g, '');
  if (token.length < 6) { showAuthErr('otp', 'Please enter the code from your email'); return; }
  const btn = document.getElementById('otp-btn');
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Verifying...';
  const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
  if (error) {
    btn.disabled = false; btn.textContent = 'Verify & Log In';
    showAuthErr('otp', /expired|invalid/i.test(error.message)
      ? 'Code is wrong or expired. Try again or send a new one.' : error.message);
    return;
  }
  // onAuthStateChange (SIGNED_IN) runs onAuthSuccess, same as password login
  closeAuthModal();
  const savedName = JSON.parse(localStorage.getItem('nukkad_user') || '{}').name;
  showToast('Welcome back' + (savedName ? ', ' + savedName : '') + '! 👋');
}

async function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  const errEl = document.getElementById('login-err');
  const btn = document.getElementById('login-btn');
  if (!email || !pass) { showAuthErr('login', 'Please fill in all fields'); return; }
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Logging in...';
  const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
  if (error) {
    const msg = error.message === 'Invalid login credentials' ? 'Wrong email or password'
      : /banned/i.test(error.message || '') ? 'This account has been removed by the admin.'
      : error.message;
    showAuthErr('login', msg);
    btn.disabled = false; btn.innerHTML = 'Log In';
  } else {
    btn.disabled = false; btn.innerHTML = 'Log In'; // ready for the next login
    closeAuthModal();
    // onAuthStateChange fires SIGNED_IN and calls onAuthSuccess — don't call it twice
    // Auth state change handles onAuthSuccess
    // Just show welcome toast here
    const savedName = JSON.parse(localStorage.getItem('nukkad_user') || '{}').name;
    showToast('Welcome back' + (savedName ? ', ' + savedName : '') + '! 👋');
  }
}

async function doSignup() {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const phone = document.getElementById('signup-phone').value.trim();
  const area = document.getElementById('signup-area').value.trim();
  const city = document.getElementById('signup-city').value.trim();
  const pass = document.getElementById('signup-pass').value;
  const btn = document.getElementById('signup-btn');
  if (!name || !email || !phone || !pass) { showAuthErr('signup', 'Please fill in all fields'); return; }
  if (pass.length < 6) { showAuthErr('signup', 'Password must be at least 6 characters'); return; }
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Creating account...';
  const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name, phone, area, city } } });
  if (error) {
    showAuthErr('signup', error.message);
    btn.disabled = false; btn.innerHTML = 'Create Account';
  } else {
    // Save profile to seller_profiles with area + city
    const { data: profile } = await sb.from('seller_profiles').upsert(
      { email, name, phone, area, city },
      { onConflict: 'email' }
    ).select().single();
    // Save to localStorage including profile id for customer link
    const user = { name, email, phone, area, city, profileId: profile?.id || data.user?.id };
    localStorage.setItem('nukkad_user', JSON.stringify(user));
    USER = user;
    btn.disabled = false; btn.innerHTML = 'Create Account'; // ready for next time
    closeAuthModal();
    showToast('Account created! Welcome to Nukkad 🌿');
    onAuthSuccess(data.user, true);
  }
}

async function doForgotPassword() {
  const email = document.getElementById('forgot-email').value.trim();
  const errEl = document.getElementById('forgot-err');
  const successEl = document.getElementById('forgot-success');
  const btn = document.getElementById('forgot-btn');

  errEl.textContent = '';
  errEl.classList.remove('show');
  successEl.style.display = 'none';

  if (!email) { showAuthErr('forgot', 'Please enter your email'); return; }

  btn.disabled = true;
  btn.textContent = 'Sending...';

  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: 'https://thenukkad.store/?reset=true'
  });

  btn.disabled = false;
  btn.textContent = 'Send Reset Link';

  if (error) { showAuthErr('forgot', error.message); return; }

  successEl.style.display = 'block';
  document.getElementById('forgot-email').value = '';
}

async function doResetPassword() {
  const pass = document.getElementById('reset-pass').value;
  const confirm = document.getElementById('reset-pass-confirm').value;
  const errEl = document.getElementById('reset-err');
  const btn = document.getElementById('reset-btn');

  errEl.textContent = '';
  errEl.classList.remove('show');

  if (!pass || pass.length < 6) { showAuthErr('reset', 'Password must be at least 6 characters'); return; }
  if (pass !== confirm) { showAuthErr('reset', 'Passwords do not match'); return; }

  btn.disabled = true;
  btn.textContent = 'Updating...';

  const { error } = await sb.auth.updateUser({ password: pass });

  btn.disabled = false;
  btn.textContent = 'Update Password';

  if (error) { showAuthErr('reset', error.message); return; }

  showToast('Password updated! Please log in. ✓');
  closeAuthModal();
  switchAuthTab('login');
}

function showAuthErr(form, msg) {
  const el = document.getElementById(form + '-err');
  el.textContent = msg;
  el.classList.add('show');
}

async function onAuthSuccess(user, showWelcome) {
  currentAuthUser = user;
  let saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');

  // CRITICAL: if saved email doesn't match the
  // logged-in user, clear it — it's stale data
  // from a previous user on this device
  if (saved.email && saved.email !== user.email) {
    saved = {};
    localStorage.removeItem('nukkad_user');
    localStorage.removeItem('nukkad_store_slug');
    localStorage.removeItem('nukkad_my_stores');
  }

  // Populate from Supabase user metadata if needed
  if (!saved.name && user.user_metadata?.name) {
    saved = {
      name: user.user_metadata.name,
      email: user.email,
      phone: user.user_metadata.phone || '',
      area: user.user_metadata.area || '',
      city: user.user_metadata.city || ''
    };
    localStorage.setItem('nukkad_user', JSON.stringify(saved));
    USER = saved;
  }

  // Always ensure email matches current user
  if (saved.email !== user.email) {
    saved.email = user.email;
    localStorage.setItem('nukkad_user', JSON.stringify(saved));
    USER = saved;
  }

  // Verify stored store slug belongs to this user
  const storedSlug = localStorage.getItem('nukkad_store_slug');
  if (storedSlug) {
    // Will be re-validated when store loads
    // If it doesn't belong to this user it
    // won't match owner_email check in openStore
    // so safe — but clear if email mismatch
    // was detected above
    // (already cleared in BUG 1 fix above)
  }

  // Always load fresh profile from Supabase
  // to ensure correct user data
  // Profile and store list are independent — fetch in parallel
  const emailToQuery = user.email || saved.email;
  const [profileRes, storesRes] = emailToQuery
    ? await Promise.all([
        sb.from('seller_profiles').select('*').eq('email', emailToQuery).single(),
        sb.from('stores').select('handle, brand_name').eq('owner_email', emailToQuery)
      ])
    : [{}, {}];

  // Deleted by the admin: sign out (Supabase Auth also blocks new logins)
  if (profileRes.data?.deleted_at && !isAdmin()) {
    currentAuthUser = null;
    await sb.auth.signOut();
    onSignOut();
    alert('This account has been removed by the admin.');
    return;
  }

  if (emailToQuery) {
    const profile = profileRes.data;
    if (profile) {
      saved.profileId = profile.id;
      // Only overwrite local data with DB data
      // if DB has more complete info
      if (profile.name) saved.name = profile.name;
      if (profile.phone) saved.phone = profile.phone;
      if (profile.area) saved.area = profile.area;
      if (profile.city) saved.city = profile.city;
      saved.email = emailToQuery;
      localStorage.setItem('nukkad_user', JSON.stringify(saved));
      USER = saved;
    }
  }

  // Also load this user's store slug if any
  if (emailToQuery && !storesRes.error) {
    const myStoreList = (storesRes.data || []).filter(s => s.handle);
    setMyStoresCache(emailToQuery, myStoreList);
    if (myStoreList.length === 0) {
      localStorage.removeItem('nukkad_store_slug');
      localStorage.removeItem('nukkad_my_stores');
    }
  }

  const initial = saved.name ? saved.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();
  const navAv = document.getElementById('nav-av-btn');
  if (navAv) navAv.textContent = initial;
  document.getElementById('nav-login-btn').style.display = 'none';
  document.getElementById('nav-create-btn').style.display = 'block';
  if (showWelcome) showToast('Welcome back, ' + (saved.name || user.email) + '! 👋');

  // If admin — show admin nav option
  if (isAdmin()) {
    const icon = document.getElementById('bn-store-icon');
    const label = document.getElementById('bn-store-label');
    if (icon) icon.textContent = '⚙️';
    if (label) label.textContent = 'Admin';

    // Update My Store button click for admin
    const storeBtn = document.getElementById('bn-mystore');
    if (storeBtn) {
      storeBtn.onclick = () => {
        showPg('admin');
        loadAdminData({ reset: true });
      };
    }
  }
}

function onSignOut() {
  _myStoresCache = null;
  localStorage.removeItem('nukkad_store_slug');
  localStorage.removeItem('nukkad_my_stores');
  localStorage.removeItem('nukkad_user');
  USER = { name:'',email:'',phone:'',area:'',city:'' };
  document.getElementById('nav-login-btn').style.display = 'block';
  document.getElementById('nav-create-btn').style.display = 'none';
  const navAv = document.getElementById('nav-av-btn');
  if (navAv) navAv.textContent = '👤';
  // Re-render store page if open to remove edit/add buttons
  if (curStore) openStore(curStore.handle);
}

async function logOut() {
  await sb.auth.signOut();
  _myStoresCache = null;
  localStorage.removeItem('nukkad_user');
  localStorage.removeItem('nukkad_store_slug');
  localStorage.removeItem('nukkad_my_stores');
  USER = { name:'', email:'', phone:'', area:'', city:'' };
  closePanel();
  showToast('Logged out successfully');
  history.replaceState({page:'home'}, '', '/?page=home');
  showPg('home');
}

function handleCreateClick(tab = 'signup') {
  if (!currentAuthUser) { openAuthModal(tab); return; }
  startCreate();
}

// Seller's own store list, kept in memory so My Account
// opens instantly. Filled on login, refreshed when stale.
let _myStoresCache = null; // { email, list, at }
const MY_STORES_TTL = 60 * 1000;

function setMyStoresCache(email, list) {
  _myStoresCache = { email, list, at: Date.now() };
  const handles = list.map(s => s.handle);
  if (handles.length > 0) {
    localStorage.setItem('nukkad_my_stores', JSON.stringify(handles));
    localStorage.setItem('nukkad_store_slug', handles[0]);
  }
}

async function loadMyStores(storeWrap) {
  const saved = JSON.parse(localStorage.getItem('nukkad_user') || '{}');
  const email = currentAuthUser?.email || saved.email;
  const cached = _myStoresCache && _myStoresCache.email === email
    ? _myStoresCache : null;

  // Show cached list immediately, otherwise a skeleton
  if (cached) {
    renderMyStores(storeWrap, cached.list);
    if (Date.now() - cached.at < MY_STORES_TTL) return;
  } else {
    storeWrap.innerHTML = `
      <div class="pp-store-skel"></div>
      <div class="pp-store-skel"></div>`;
  }

  try {
    let myList = [];
    if (email) {
      const { data, error } = await sb.from('stores').select('handle, brand_name').eq('owner_email', email);
      if (error) throw error;
      myList = (data || []).filter(s => s.handle);
      setMyStoresCache(email, myList);
    }
    // Fallback to localStorage
    if (myList.length === 0) {
      const localSlugs = JSON.parse(localStorage.getItem('nukkad_my_stores') || '[]');
      myList = localSlugs.filter(Boolean).map(slug => {
        const s = allStores.find(x => x.handle === slug);
        return { handle: slug, brand_name: s ? s.brand_name : slug };
      });
    }
    renderMyStores(storeWrap, myList);
  } catch(e) {
    console.error('loadMyStores error:', e);
    // Keep showing the cached list if we have one
    if (!cached) storeWrap.innerHTML = '<div style="font-size:0.8rem;color:var(--rose)">Error loading stores</div>';
  }
}

function renderMyStores(storeWrap, myList) {
    if (myList.length > 0) {
      storeWrap.innerHTML = myList.map(s => `
        <div onclick="openMyStore(this, ${jsArg(s.handle)})" style="cursor:pointer;padding:0.85rem 1rem;background:var(--paper-deep);border-radius:var(--radius-sm);margin-bottom:0.5rem;display:flex;align-items:center;justify-content:space-between;border:1px solid var(--border-light);">
          <div>
            <div style="font-weight:700;font-size:0.9rem;color:var(--ink)">${esc(s.brand_name)}</div>
            <div style="font-size:0.75rem;color:var(--earth);margin-top:0.1rem">thenukkad.store/${esc(s.handle)}</div>
          </div>
          <span class="pp-store-arrow" style="color:var(--ink-light)">→</span>
        </div>`).join('');
      // Warm the store data now so a tap opens instantly
      myList.forEach(s =>
        ensureStoreLoaded(s.handle).catch(e =>
          console.warn('Store prefetch failed:', e)));
    } else {
      storeWrap.innerHTML = `<div class="pp-no-store">
        <p>You haven't created a store yet</p>
        <button class="btn-primary" style="font-size:0.82rem;padding:0.6rem 1.2rem;margin-top:0.8rem" onclick="closePanel();startCreate()">+ Create My Store</button>
      </div>`;
    }
    // Add logout button (only when logged in)
    if (currentAuthUser) {
      storeWrap.innerHTML += `<button onclick="logOut()" style="width:100%;margin-top:1.2rem;background:none;border:1.5px solid var(--rose);color:var(--rose);padding:0.7rem;border-radius:var(--radius-sm);font-size:0.84rem;font-weight:600;cursor:pointer;font-family:var(--font-body);">Log Out</button>`;
    }
}

// Make sure a store's full data (incl. products) is in
// allStores before opening it. allStores may still be
// loading in the background (e.g. after a ?store= link).
async function ensureStoreLoaded(handle) {
  const existing = allStores.find(x => x.handle === handle);
  if (existing && existing.products) return existing;
  const { data, error } = await withTimeout(sb
    .from('stores')
    .select('*, products(*)')
    .eq('handle', handle)
    .maybeSingle(), 10000);
  if (error) throw error;
  if (!data) return null;
  // allStores may have been refilled while we waited
  const fresh = allStores.find(x => x.handle === handle);
  if (fresh && fresh.products) return fresh;
  data.products = data.products || [];
  const i = allStores.findIndex(x => x.handle === handle);
  if (i > -1) allStores[i] = data;
  else allStores.push(data);
  return data;
}

// Open one of the seller's own stores from My Account / bottom nav
async function openMyStore(el, handle) {
  if (!handle) { showToast('Store not found'); return; }
  if (el?.dataset.loading) return;
  const arrow = el?.querySelector('.pp-store-arrow');
  if (el) { el.dataset.loading = '1'; el.style.opacity = '0.6'; }
  if (arrow) arrow.innerHTML = '<span class="spin"></span>';
  try {
    const store = await ensureStoreLoaded(handle);
    if (!store) { showToast('Store not found'); return; }
    // Keep the panel + spinner up until the store page is showing
    await openStore(handle);
    closePanel();
  } catch(e) {
    console.error('openMyStore error:', e);
    showToast('Could not open store — please try again');
  } finally {
    if (el) { delete el.dataset.loading; el.style.opacity = ''; }
    if (arrow) arrow.textContent = '→';
  }
}
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}
function enhanceDesc(textareaId, btn) {
  const textarea = document.getElementById(textareaId);
  const raw = textarea.value.trim();
  if (!raw) { showToast('Type a basic description first ✍️'); return; }

  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> Enhancing...';

  const card = textarea.closest('.pe') || textarea.closest('.apm-box');
  let productName = '';
  if (card) {
    const nameInput = card.querySelector('input[type="text"]') || card.querySelector('.ci');
    if (nameInput) productName = nameInput.value.trim();
  }

  setTimeout(() => {
    try {
      const enhanced = smartEnhance(raw, productName);
      textarea.value = enhanced;
      textarea.style.borderColor = 'var(--gold-light)';
      setTimeout(() => textarea.style.borderColor = '', 2000);
      showToast('Description enhanced! ✨');
    } catch(e) {
      showToast('Could not enhance — try again');
    }
    btn.disabled = false;
    btn.innerHTML = '✨ Enhance';
  }, 600);
}

function smartEnhance(raw, productName) {
  // Extract useful fragments from raw input
  const lower = raw.toLowerCase();
  const name = productName || '';

  // Detect keywords for ingredients / properties
  const ingredients = [];
  const ingredientWords = ['amla','bhringraj','neem','coconut','aloe','turmeric','rose','sandalwood',
    'kesar','saffron','honey','almond','castor','sesame','til','methi','fenugreek','curry leaf',
    'hibiscus','lavender','tea tree','shea','argan','charcoal','multani','besan','milk','cream',
    'chocolate','vanilla','cinnamon','cardamom','elaichi','cashew','kaju','pista','mango',
    'strawberry','lemon','orange','maida','wheat','atta','oats','jaggery','gud','ghee'];
  ingredientWords.forEach(i => { if (lower.includes(i)) ingredients.push(i); });

  // Detect benefit keywords
  const benefits = [];
  if (/hair.?(fall|loss|thin)/i.test(raw)) benefits.push('reduces hair fall');
  if (/dandruff|itchy scalp|flak/i.test(raw)) benefits.push('fights dandruff');
  if (/hair.?(grow|growth|long)/i.test(raw)) benefits.push('promotes hair growth');
  if (/dry.?hair|frizz/i.test(raw)) benefits.push('tames frizz and dryness');
  if (/shine|shiny|gloss/i.test(raw)) benefits.push('adds shine');
  if (/skin|glow|bright/i.test(raw)) benefits.push('gives a natural glow');
  if (/moistur|hydrat/i.test(raw)) benefits.push('deeply moisturises');
  if (/acne|pimple|breakout/i.test(raw)) benefits.push('controls acne and breakouts');
  if (/soft|smooth/i.test(raw)) benefits.push('leaves skin soft and smooth');
  if (/fresh|soft.?cake|moist.?cake|fluffy/i.test(raw)) benefits.push('incredibly soft and moist');
  if (/crunchy|crispy/i.test(raw)) benefits.push('perfectly crunchy');
  if (/spicy|masala|tangy/i.test(raw)) benefits.push('perfectly spiced');
  if (/sweet|mithai|sugar/i.test(raw)) benefits.push('perfectly sweetened');
  if (/protein|calcium|nutrition/i.test(raw)) benefits.push('packed with nutrition');
  if (/preservative|chemical|natural|organic/i.test(raw)) benefits.push('free from preservatives');
  if (/handmade|hand.?craft|homemade|home.?made/i.test(raw)) benefits.push('lovingly handcrafted');
  if (/daily|everyday|routine/i.test(raw)) benefits.push('perfect for daily use');
  if (/gift|occasion|celebrat/i.test(raw)) benefits.push('a perfect gift');
  if (/custom|order|personaliz/i.test(raw)) benefits.push('available in custom sizes');

  // Build sentence parts
  const namePhrase = name ? `**${name}**` : 'This product';
  const ingredientPhrase = ingredients.length > 0
    ? `Made with ${ingredients.slice(0,3).map(i => i.charAt(0).toUpperCase()+i.slice(1)).join(', ')}`
    : null;
  const benefitPhrase = benefits.length > 0
    ? benefits.slice(0,2).join(' and ')
    : null;

  // Closing lines pool — pick based on content
  const closings = [
    'Order now and experience the difference.',
    'Made fresh at home with love and care.',
    'Trusted by customers across Mumbai.',
    'A must-try for every home.',
    'Pure, natural, and made just for you.',
    'Made fresh, delivered with love.',
    'No shortcuts, only the best quality.',
  ];
  const closing = closings[Math.floor(Math.random() * closings.length)];

  // Assemble description
  let parts = [];

  if (ingredientPhrase && benefitPhrase) {
    parts.push(`${namePhrase} is a carefully crafted home-based product. ${ingredientPhrase}, it ${benefitPhrase}.`);
  } else if (ingredientPhrase) {
    parts.push(`${namePhrase} is made with ${ingredients.slice(0,3).join(', ')} — bringing you a pure, natural experience at home.`);
  } else if (benefitPhrase) {
    parts.push(`${namePhrase} is crafted to ${benefitPhrase}, helping you feel your best every day.`);
  } else {
    // Fallback: clean up and expand the raw text
    const cleaned = raw.charAt(0).toUpperCase() + raw.slice(1).replace(/\.$/, '');
    parts.push(`${namePhrase} — ${cleaned}. Carefully made at home with quality ingredients.`);
  }

  parts.push(closing);
  return parts.join(' ').replace(/\*\*/g, '');
}

function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2600);
}
// ═══════════════════════════════════
// CHAT WIDGET
// ═══════════════════════════════════
let chatMsgs = [];
let chatCurStore = null;

function openChatWidget() {
  if (!curStore) return;
  if (chatCurStore !== curStore) {
    chatCurStore = curStore;
    chatMsgs = [];
    document.getElementById('chat-hdr-av').textContent = curStore.emoji || '🌿';
    document.getElementById('chat-hdr-name').textContent = curStore.brand_name;
    renderChatMsgs();
    const prodCount = (curStore.products || []).length;
    const greeting = `Hi! 👋 I'm here to help you find the perfect product from **${curStore.brand_name}**.\n\nWe have ${prodCount} product${prodCount!==1?'s':''} — describe what you're looking for or any concern, and I'll point you to the right one!`;
    appendChatMsg('assistant', greeting);
  }
  document.getElementById('chat-panel').classList.add('open');
  setTimeout(() => document.getElementById('chat-input').focus(), 200);
}

function closeChatWidget() {
  document.getElementById('chat-panel').classList.remove('open');
}

function renderChatMsgs() {
  const container = document.getElementById('chat-msgs');
  container.innerHTML = chatMsgs.map(m => {
    const html = m.content
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
      .replace(/\n/g,'<br>');
    return `<div class="cm cm-${m.role}"><div class="cm-bubble">${html}</div></div>`;
  }).join('');
  container.scrollTop = container.scrollHeight;
}

function appendChatMsg(role, content) {
  chatMsgs.push({role, content});
  renderChatMsgs();
}

function smartChatReply(userText, store) {
  const q = userText.toLowerCase();
  const products = store.products || [];

  // Greeting
  if (/^(hi|hello|hey|hlo|hii|namaste|namaskar|good\s*(morning|evening|afternoon))\b/.test(q)) {
    return `Hi there! 👋 Welcome to **${store.brand_name}**! I'm here to help you find the right product. Tell me what you're looking for or describe your concern!`;
  }

  // Price question
  if (/price|cost|how much|kitna|rate/.test(q)) {
    if (products.length === 0) return `Please reach out to us on WhatsApp for pricing details!`;
    const list = products.map(p => `• **${p.name}** — ₹${p.price}`).join('\n');
    return `Here are our products and prices:\n\n${list}\n\nTap any product's Order button to buy on WhatsApp!`;
  }

  // All products
  if (/all product|what do you sell|what.?s available|show.?all|full list|kya hai/.test(q)) {
    if (products.length === 0) return `We're setting up our product list. Please check back soon or WhatsApp us!`;
    const list = products.map(p => `• **${p.name}** — ₹${p.price}`).join('\n');
    return `Here's everything we offer:\n\n${list}\n\nWant help choosing? Tell me your need and I'll suggest the best one!`;
  }

  // Score each product by keyword match
  const scores = products.map(p => {
    const pText = `${p.name} ${p.description || ''}`.toLowerCase();
    let score = 0;

    // Direct name match — highest weight
    if (q.includes(p.name.toLowerCase())) score += 10;

    // Word overlap
    const qWords = q.split(/\s+/).filter(w => w.length > 3);
    qWords.forEach(w => { if (pText.includes(w)) score += 2; });

    // Hair concerns
    if (/hair.?fall|hair.?loss|baal.?jhar/.test(q) && /fall|loss|bhring|amla|growth/.test(pText)) score += 5;
    if (/dandruff|itchy|scalp|khujli/.test(q) && /dandruff|neem|tea tree|anti.?fung/.test(pText)) score += 5;
    if (/dry.?hair|frizz|rough.?hair/.test(q) && /dry|moistur|smooth|coconut|argan/.test(pText)) score += 5;
    if (/hair.?grow|long.?hair|baal.?badh/.test(q) && /grow|growth|long|bhring|onion/.test(pText)) score += 5;
    if (/shine|shiny|gloss/.test(q) && /shine|gloss|smooth/.test(pText)) score += 4;

    // Skin concerns
    if (/acne|pimple|breakout/.test(q) && /acne|pimple|neem|tea tree|salicyl/.test(pText)) score += 5;
    if (/glow|bright|fair|skin light/.test(q) && /glow|bright|turmeric|saffron|kesar/.test(pText)) score += 5;
    if (/dry.?skin|moistur|hydrat/.test(q) && /moistur|hydrat|aloe|shea/.test(pText)) score += 5;
    if (/oily.?skin|oily.?face/.test(q) && /oily|control|mattif|charcoal|multani/.test(pText)) score += 5;

    // Food concerns
    if (/cake|birthday|celebrat/.test(q) && /cake|bak|celebrat/.test(pText)) score += 5;
    if (/snack|namkeen|farsan|chakli|mathri/.test(q) && /snack|namkeen|farsan|crispy|crunchy/.test(pText)) score += 5;
    if (/sweet|mithai|dessert|meetha/.test(q) && /sweet|mithai|ladoo|barfi|halwa/.test(pText)) score += 5;
    if (/spicy|masala|tangy/.test(q) && /spicy|masala|tangy/.test(pText)) score += 4;
    if (/healthy|diet|protein|nutrition/.test(q) && /healthy|protein|nutrition|oat|wheat/.test(pText)) score += 4;

    // Gift
    if (/gift|present|occasion|someone/.test(q) && /gift|hamper|pack|premium/.test(pText)) score += 4;

    return { p, score };
  });

  // Sort by score
  scores.sort((a, b) => b.score - a.score);
  const top = scores.filter(x => x.score > 0);

  if (top.length === 0) {
    // No match — give a helpful fallback
    if (products.length > 0) {
      const random = products[Math.floor(Math.random() * products.length)];
      return `I'm not sure about that specific concern, but you might want to check out **${random.name}** (₹${random.price}). For personalized advice, tap the WhatsApp button and chat directly with the seller! 😊`;
    }
    return `I'm not sure about that. Please WhatsApp the seller directly for personalized help!`;
  }

  if (top.length === 1 || top[0].score > top[1].score + 3) {
    // Clear winner
    const best = top[0].p;
    const desc = best.description ? ` — ${best.description.slice(0,80)}${best.description.length > 80 ? '...' : ''}` : '';
    return `Based on what you described, I'd recommend **${best.name}** (₹${best.price})${desc}\n\nTap the Order button on that product to place your order on WhatsApp! 🌿`;
  }

  // Multiple good matches
  const topTwo = top.slice(0, 2);
  const options = topTwo.map(x => `• **${x.p.name}** — ₹${x.p.price}`).join('\n');
  return `A couple of products could work for you:\n\n${options}\n\nCan you tell me a bit more about your concern? I'll help narrow it down! 😊`;
}

function sendChatMsg() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text || !curStore) return;
  input.value = '';
  appendChatMsg('user', text);

  // Typing indicator
  const container = document.getElementById('chat-msgs');
  const typingEl = document.createElement('div');
  typingEl.className = 'cm cm-assistant';
  typingEl.id = 'chat-typing';
  typingEl.innerHTML = '<div class="cm-bubble"><span class="chat-dots"><span></span><span></span><span></span></span></div>';
  container.appendChild(typingEl);
  container.scrollTop = container.scrollHeight;
  document.getElementById('chat-send-btn').disabled = true;

  // Simulate thinking delay
  setTimeout(() => {
    document.getElementById('chat-typing')?.remove();
    const reply = smartChatReply(text, curStore);
    appendChatMsg('assistant', reply);
    document.getElementById('chat-send-btn').disabled = false;
    input.focus();
  }, 700);
}

// ═══════════════════════════════════
// NUKKAD ORIGIN STORY
// ═══════════════════════════════════

const STORY_LINES = [
  { text: 'Every lane in India has one.',             style: '',                   pause: 0 },
  { text: 'That one aunty whose pickles',             style: '',                   pause: 0 },
  { text: "you'd cross the city for.",                style: 'accent',             pause: 0 },
  { text: 'That artisan whose craft',                 style: '',                   pause: 0 },
  { text: 'you can feel before you touch.',           style: 'accent',             pause: 0 },
  { text: 'The bakery that smells like',              style: '',                   pause: 0 },
  { text: 'Sunday morning.',                          style: 'accent pause-after', pause: 610 },
  { text: 'They never needed a website.',             style: 'bold',               pause: 0 },
  { text: 'Their reputation was their storefront.',   style: '',                   pause: 0 },
  { text: 'Their neighbourhood was their marketplace.', style: 'pause-after',      pause: 610 },
  { text: 'Then the world moved online.',             style: 'bold',               pause: 0 },
  { text: 'And somehow, they got left behind.',       style: 'accent pause-after', pause: 610 },
  { text: "Not because they weren't good enough.",   style: '',                   pause: 0 },
  { text: 'Because nobody built something for them.', style: 'bold pause-after',  pause: 920 },
  { text: 'Until now.',                               style: 'accent bold',        pause: 0 },
];

let storyTimers = [];
let storySkipped = false;

function openNukkadStory() {
  storySkipped = false;
  storyTimers.forEach(clearTimeout);
  storyTimers = [];

  const overlay = document.getElementById('nukkad-story-overlay');
  const linesContainer = document.getElementById('ns-lines');
  const logo = document.getElementById('ns-logo');
  const endCard = document.getElementById('ns-end-card');

  // Reset
  linesContainer.innerHTML = '';
  logo.style.opacity = '0';
  endCard.style.opacity = '0';

  // Build line elements
  STORY_LINES.forEach((line, i) => {
    const el = document.createElement('div');
    el.className = 'ns-line ' + (line.style || '');
    el.textContent = line.text;
    el.id = 'ns-line-' + i;
    linesContainer.appendChild(el);
  });

  // Show overlay
  overlay.scrollTop = 0;
  overlay.style.display = 'flex';
  requestAnimationFrame(() => {
    overlay.style.opacity = '1';
  });

  // Logo fades in first
  storyTimers.push(setTimeout(() => {
    if (!storySkipped) logo.style.opacity = '1';
  }, 400));

  // Lines appear one by one
  // Reading pace: each line stays alone long enough to be read
  // (~300 words per minute), plus a short beat between lines.
  let delay = 1200;
  const LINE_BEAT = 380;     // ms per line, regardless of length
  const PER_WORD  = 200;     // ms per word

  STORY_LINES.forEach((line, i) => {
    storyTimers.push(setTimeout(() => {
      if (storySkipped) return;
      const el = document.getElementById('ns-line-' + i);
      if (!el) return;
      el.classList.add('visible');
      // On short screens the story scrolls: keep the newest line in view
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

      // Dim all previous lines slightly
      for (let j = 0; j < i; j++) {
        const prev = document.getElementById('ns-line-' + j);
        if (prev && !prev.classList.contains('accent') &&
            !prev.classList.contains('bold')) {
          prev.classList.add('dim');
        }
      }
    }, delay));

    const words = line.text.trim().split(/\s+/).length;
    delay += LINE_BEAT + words * PER_WORD + (line.pause || 0);
  });

  // End card appears after all lines
  storyTimers.push(setTimeout(() => {
    if (storySkipped) return;
    endCard.style.opacity = '1';
    endCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, delay + 800));
}

function closeNukkadStory() {
  storySkipped = true;
  storyTimers.forEach(clearTimeout);
  storyTimers = [];

  const overlay = document.getElementById('nukkad-story-overlay');
  overlay.style.opacity = '0';
  setTimeout(() => {
    overlay.style.display = 'none';
  }, 600);
}

// Footer copyright year: always the current year
(function () {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();
