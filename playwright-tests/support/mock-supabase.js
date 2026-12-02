/* ════════════════════════════════════════════════════════════
   FAKE SUPABASE for tests and local preview — no network.
   Loaded by playwright-tests/server.js (and dev/preview.py)
   in place of the real supabase-js.
   It mimics the database rules in supabase/*.sql that the app
   relies on (admin RPCs, deleted rows hidden from non-admins,
   unique store handles), so keep it in step with those files.
   Data lives in memory (+ localStorage for the login session),
   so nothing ever reaches the real database.

   Demo seller login:  demo@nukkad.local  / any password
   (owns "Meena's Bakehouse", so you see the owner views,
   dashboard, edit buttons, etc.)
   ════════════════════════════════════════════════════════════ */
(function () {
  const DEMO_EMAIL = 'demo@nukkad.local';
  const OTHER_EMAIL = 'someone@else.local';
  const ADMIN_EMAIL = atob('eTMxOXByYXZlZW5AZ21haWwuY29t'); // same as src/app.js
  const now = Date.now();
  const ago = (days) => new Date(now - days * 864e5).toISOString();
  let idSeq = 1000;
  const uid = () => 'mock-' + (++idSeq);

  // Product "photos": gradient + emoji SVGs, so cards look real-ish
  function pic(emoji, c1, c2) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect width="600" height="600" fill="url(#g)"/>
      <text x="300" y="370" font-size="260" text-anchor="middle">${emoji}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const logo = (emoji, c1, c2) => pic(emoji, c1, c2);

  const stores = [
    { id: 's1', handle: 'meenasbakehouse', brand_name: "Meena's Bakehouse", emoji: '🧁',
      category: '🧁 Baked Goods', tagline: 'Custom cakes & cupcakes baked fresh to order 🎂',
      city: 'Mumbai', whatsapp: '9876543210', bg_idx: 2, owner_email: DEMO_EMAIL,
      logo_url: logo('🧁', '#FDE2EC', '#F9A8D4'),
      story: 'Every order is baked fresh the morning it ships — no freezer stock, no shortcuts.',
      cover_photos: [pic('🎂', '#FCE7F3', '#FBCFE8'), pic('🧁', '#FEF3C7', '#FDE68A'), pic('🍰', '#E0F2FE', '#BAE6FD')],
      is_accepting_orders: true, delivery_areas: 'Bandra, Khar, Santacruz', delivery_time: 'Same day (order before 11am)',
      return_policy: 'Freshly baked — no returns', payment_methods: 'UPI, Cash on delivery', created_at: ago(40) },
    { id: 's2', handle: 'hotheadz', brand_name: 'Hot Headz', emoji: '🏎️',
      category: '📦 Other', tagline: 'Premium 1:64 & 1:32 diecast models', city: 'Mumbai', whatsapp: '9000000001',
      bg_idx: 3, owner_email: 'someone@else.local', logo_url: logo('🏎️', '#1F2937', '#B91C1C'),
      story: 'Every product here is of top quality. All imported from Japan.', cover_photos: null,
      is_accepting_orders: true, created_at: ago(30) },
    { id: 's3', handle: 'eatfit', brand_name: 'Eat Fit', emoji: '🥗',
      category: '🍳 Home-cooked Food', tagline: 'Healthy tiffins & salads, delivered daily', city: 'Pune',
      whatsapp: '9000000002', bg_idx: 0, owner_email: 'someone@else.local', logo_url: logo('🥗', '#DCFCE7', '#4ADE80'),
      story: 'Macro-balanced meals cooked fresh every morning.', cover_photos: null,
      is_accepting_orders: true, created_at: ago(20) },
    { id: 's4', handle: 'zarajewels', brand_name: 'Zara Jewels', emoji: '💍',
      category: '💍 Jewellery', tagline: 'Handmade oxidised & kundan jewellery', city: 'Jaipur',
      whatsapp: '9000000003', bg_idx: 5, owner_email: 'someone@else.local', logo_url: null,
      story: null, cover_photos: null, is_accepting_orders: false, created_at: ago(10) },
  ];

  const P = (store_handle, name, price, description, emoji, c1, c2, extra = {}) => ({
    id: uid(), store_handle, name, price: String(price), description,
    image_url: pic(emoji, c1, c2), images: [], is_hidden: false, created_at: ago(5), ...extra });

  const products = [
    P('meenasbakehouse', 'Chocolate Truffle Cake', 650, 'Rich dark chocolate layers with ganache frosting. Half kg.', '🍫', '#3B2314', '#7C4A2D'),
    P('meenasbakehouse', 'Red Velvet Cupcakes', 280, 'Moist red velvet with cream cheese frosting. Box of 6.', '🧁', '#FDE2EC', '#F472B6'),
    P('meenasbakehouse', 'Mango Cheesecake', 550, 'No-bake cheesecake with fresh Alphonso mango pulp.', '🥭', '#FEF3C7', '#F59E0B'),
    P('meenasbakehouse', 'Almond Biscotti', 220, 'Twice-baked crunchy almond biscotti. 250g jar.', '🍪', '#F5E6D3', '#C8A27A'),
    P('meenasbakehouse', 'Blueberry Muffins', 300, 'Bursting with blueberries. Box of 4.', '🫐', '#E0E7FF', '#818CF8'),
    P('meenasbakehouse', 'Birthday Theme Cake', 1200, 'Custom design of your choice. 1 kg. Order 2 days ahead.', '🎂', '#FCE7F3', '#EC4899'),
    P('hotheadz', 'Ferrari Speciale R', 5499, '1:32 Ferrari die-cast model', '🏎️', '#FEE2E2', '#DC2626'),
    P('hotheadz', 'Porsche GT3 RS', 2457, 'Premium metal car', '🚗', '#F3F4F6', '#9CA3AF'),
    P('hotheadz', 'Hyundai i20', 1599, 'Premium metal licensed diecast', '🚙', '#E5E7EB', '#374151'),
    P('eatfit', 'Paneer Power Bowl', 249, 'Grilled paneer, quinoa, veggies. 32g protein.', '🥗', '#DCFCE7', '#22C55E'),
    P('eatfit', 'Weekly Tiffin Plan', 1499, '5 lunches, Mon–Fri. Changes daily.', '🍱', '#FEF9C3', '#EAB308'),
    P('zarajewels', 'Kundan Jhumkas', 899, 'Handmade kundan earrings with pearl drops.', '💍', '#FEF3C7', '#D97706'),
    P('zarajewels', 'Oxidised Choker', 1299, 'Silver-finish oxidised choker set.', '📿', '#E5E7EB', '#6B7280'),
  ];

  const orders = [
    { id: uid(), store_id: 's1', store_handle: 'meenasbakehouse', store_name: "Meena's Bakehouse", buyer_name: 'Priya Sharma', buyer_phone: '9820011111', buyer_area: 'Andheri East', buyer_city: '', product_name: 'Chocolate Truffle Cake', product_price: '650', status: 'pending', created_at: ago(0.1) },
    { id: uid(), store_id: 's1', store_handle: 'meenasbakehouse', store_name: "Meena's Bakehouse", buyer_name: 'Rohan Mehta', buyer_phone: '9820022222', buyer_area: 'Khar West', buyer_city: '', product_name: 'Red Velvet Cupcakes', product_price: '280', status: 'pending', created_at: ago(0.5) },
    { id: uid(), store_id: 's1', store_handle: 'meenasbakehouse', store_name: "Meena's Bakehouse", buyer_name: 'Aisha Khan', buyer_phone: '9820033333', buyer_area: 'Bandra West', buyer_city: '', product_name: 'Mango Cheesecake', product_price: '550', status: 'accepted', created_at: ago(2) },
    { id: uid(), store_id: 's1', store_handle: 'meenasbakehouse', store_name: "Meena's Bakehouse", buyer_name: 'Neha Joshi', buyer_phone: '9820044444', buyer_area: 'Santacruz', buyer_city: '', product_name: 'Chocolate Truffle Cake', product_price: '650', status: 'accepted', created_at: ago(4) },
    { id: uid(), store_id: 's1', store_handle: 'meenasbakehouse', store_name: "Meena's Bakehouse", buyer_name: 'Kabir Rao', buyer_phone: '9820055555', buyer_area: 'Bandra East', buyer_city: '', product_name: 'Birthday Theme Cake', product_price: '1200', status: 'accepted', created_at: ago(12) },
  ];

  const seller_profiles = [
    { id: 'u-demo', email: DEMO_EMAIL, name: 'Meena Iyer', phone: '9876543210', area: 'Bandra West', city: 'Mumbai', avatar_url: null, created_at: ago(40) },
    { id: 'u-other', email: OTHER_EMAIL, name: 'Ravi Kumar', phone: '9000000001', area: 'Andheri', city: 'Mumbai', avatar_url: null, created_at: ago(30) },
    { id: 'u-admin', email: ADMIN_EMAIL, name: 'Praveen', phone: '9000000009', area: '', city: 'Mumbai', avatar_url: null, created_at: ago(60) },
  ];

  const DB = { stores, products, orders, seller_profiles, admin_actions: [] };
  window.__MOCK_DB = DB; // handy in the browser console

  // ── query builder ──────────────────────────────────────────
  function matches(row, f) {
    const v = row[f.col];
    if (f.op === 'eq') return String(v) === String(f.val);
    if (f.op === 'neq') return String(v) !== String(f.val);
    if (f.op === 'in') return f.val.map(String).includes(String(v));
    return true;
  }

  function withRelations(table, row, select) {
    if (table === 'stores' && /products\s*\(/.test(select || '')) {
      return { ...row, products: DB.products.filter(p => p.store_handle === row.handle && visible('products', p)) };
    }
    return { ...row };
  }

  function query(table) {
    const st = { table, op: 'select', select: '*', filters: [], order: null, single: false, maybe: false, payload: null, returning: false };
    const b = {
      select(s) { if (st.op === 'select') st.select = s || '*'; else st.returning = true; return b; },
      insert(p) { st.op = 'insert'; st.payload = p; return b; },
      update(p) { st.op = 'update'; st.payload = p; return b; },
      upsert(p) { st.op = 'upsert'; st.payload = p; return b; },
      delete() { st.op = 'delete'; return b; },
      eq(col, val) { st.filters.push({ op: 'eq', col, val }); return b; },
      neq(col, val) { st.filters.push({ op: 'neq', col, val }); return b; },
      in(col, val) { st.filters.push({ op: 'in', col, val }); return b; },
      order(col, opts = {}) { st.order = { col, asc: opts.ascending !== false }; return b; },
      limit() { return b; },
      single() { st.single = true; return b; },
      maybeSingle() { st.single = true; st.maybe = true; return b; },
      then(res, rej) { return Promise.resolve(run(st)).then(res, rej); },
    };
    return b;
  }

  // ── row-level security, as in supabase/admin-delete-restore.sql ──
  const sessionEmail = () => { const s = getSess(); return s && s.user ? s.user.email : null; };
  const isAdmin = () => sessionEmail() === ADMIN_EMAIL;
  const purgedEmails = new Set(); // login accounts removed by admin-purge
  const storeIsLive = h => !DB.stores.some(s => s.handle === h && s.deleted_at);
  const userIsLive = e => !DB.seller_profiles.some(p => p.email === e && p.deleted_at);
  function visible(table, row) {
    if (isAdmin()) return true;
    if (table === 'stores') return !row.deleted_at;
    if (table === 'products') return storeIsLive(row.store_handle);
    if (table === 'admin_actions') return false;
    return true;
  }
  const err = (message, code) => ({ data: null, error: { message, code } });

  function run(st) {
    const rows = DB[st.table] || (DB[st.table] = []);
    const hit = r => visible(st.table, r) && st.filters.every(f => matches(r, f));
    let out;
    if (st.op === 'select') {
      out = rows.filter(hit).map(r => withRelations(st.table, r, st.select));
      if (st.order) {
        const { col, asc } = st.order;
        out.sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (asc ? 1 : -1));
      }
    } else if (st.op === 'insert' || st.op === 'upsert') {
      const incoming = Array.isArray(st.payload) ? st.payload : [st.payload];
      if (st.table === 'stores' && st.op === 'insert') {
        if (!isAdmin() && !userIsLive(sessionEmail()))
          return err('new row violates row-level security policy "deleted users cannot create stores"', '42501');
        const dup = incoming.find(p => rows.some(r => r.handle === p.handle));
        if (dup) return err('duplicate key value violates unique constraint "stores_pkey"', '23505');
      }
      if (st.table === 'orders' && incoming.some(o => !storeIsLive(o.store_handle)))
        return err('new row violates row-level security policy "no orders to deleted stores"', '42501');
      const list = (Array.isArray(st.payload) ? st.payload : [st.payload]).map(p => ({ id: uid(), created_at: new Date().toISOString(), ...p }));
      list.forEach(p => {
        const i = st.op === 'upsert' ? rows.findIndex(r => (p.id && r.id === p.id) || (p.email && r.email === p.email)) : -1;
        if (i > -1) rows[i] = { ...rows[i], ...p }; else rows.push(p);
      });
      out = list;
    } else if (st.op === 'update') {
      out = rows.filter(hit);
      const patch = { ...st.payload };
      if (!isAdmin()) { delete patch.deleted_at; delete patch.deleted_with_user; }
      out.forEach(r => Object.assign(r, patch));
    } else if (st.op === 'delete') {
      out = rows.filter(hit);
      DB[st.table] = rows.filter(r => !hit(r));
    }
    if (st.single) {
      if (!out.length) return { data: null, error: st.maybe ? null : { message: 'No rows', code: 'PGRST116' } };
      return { data: out[0], error: null };
    }
    return { data: out, error: null };
  }

  // ── auth ───────────────────────────────────────────────────
  const SKEY = 'nukkad_mock_session';
  const listeners = [];
  const getSess = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };
  const setSess = s => { try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch (e) {} };
  const makeUser = (email, meta = {}) => {
    const prof = DB.seller_profiles.find(p => p.email === email) || {};
    return { id: prof.id || 'u-' + email, email, user_metadata: { name: prof.name || meta.name || email.split('@')[0], phone: prof.phone || meta.phone || '', area: prof.area || meta.area || '', city: prof.city || meta.city || '' } };
  };
  const emit = (ev, s) => setTimeout(() => listeners.forEach(fn => fn(ev, s)), 0);

  const auth = {
    async getSession() { return { data: { session: getSess() }, error: null }; },
    async getUser() { const s = getSess(); return { data: { user: s ? s.user : null }, error: null }; },
    onAuthStateChange(fn) { listeners.push(fn); return { data: { subscription: { unsubscribe() {} } } }; },
    async signInWithPassword({ email }) {
      if (purgedEmails.has(email)) return { data: { user: null, session: null }, error: { message: 'Invalid login credentials', status: 400 } };
      if (!userIsLive(email)) return { data: { user: null, session: null }, error: { message: 'User is banned', status: 400 } };
      const s = { user: makeUser(email) }; setSess(s); emit('SIGNED_IN', s);
      return { data: { user: s.user, session: s }, error: null };
    },
    async signUp({ email, options = {} }) {
      const s = { user: makeUser(email, options.data || {}) }; setSess(s); emit('SIGNED_IN', s);
      return { data: { user: s.user, session: s }, error: null };
    },
    async signOut() { setSess(null); emit('SIGNED_OUT', null); return { error: null }; },
    async resetPasswordForEmail() { return { data: {}, error: null }; },
    async updateUser(attrs) {
      const s = getSess(); if (s && attrs.data) { Object.assign(s.user.user_metadata, attrs.data); setSess(s); }
      return { data: { user: s && s.user }, error: null };
    },
  };

  // ── storage (blob URLs, this tab only) ─────────────────────
  const files = {};
  const storage = {
    from() {
      return {
        async upload(name, file) { files[name] = URL.createObjectURL(file); return { data: { path: name }, error: null }; },
        getPublicUrl(name) { return { data: { publicUrl: files[name] || '' } }; },
        async remove() { return { data: [], error: null }; },
      };
    },
  };

  // ── edge functions ─────────────────────────────────────────
  const functions = {
    async invoke(name, opts = {}) {
      await new Promise(r => setTimeout(r, 800));
      const body = opts.body || {};
      if (name === 'store-bot' && body.action === 'profile') {
        const named = (body.text || '').match(/(?:called|named|name is)\s+["“]?([^,."”\n]+)/i);
        const food = /food|pickle|cake|sweet|snack|tiffin|cook|bake/i.test(body.text || '');
        return { data: {
          brand_name: named ? named[1].trim() : (body.known && body.known.name) || '',
          tagline: 'Homemade with love, just like at home',
          category: (body.categories || []).find(c => (food ? /food/i : /other/i).test(c)) || '',
          city: (body.known && body.known.city) || '', emoji: food ? '🫙' : '🌿', vibe: 'homely, warm',
          recommended_templates: food ? ['menu', 'classic'] : ['classic', 'minimal'],
          follow_up_question: named || (body.known && body.known.name) ? '' : "What's your store called?"
        }, error: null };
      }
      if (name === 'store-bot' && body.action === 'describe') {
        const t = body.title || 'Homemade Special';
        return { data: { title: t, description: `${t}, made fresh in small batches at home. A lovely pick for your family or as a gift.`, highlights: ['Small batch'], image_matches_title: true, note: '' }, error: null };
      }
      if (name === 'admin-purge') return adminPurge(body);
      if (name === 'ai-generate-product') {
        return { data: { name: 'Handmade Coconut Ladoo', price: 349, description: 'Soft coconut ladoos made with jaggery and cardamom. Box of 12, no preservatives.' }, error: null };
      }
      return { data: null, error: { message: 'Mock: unknown function ' + name } };
    },
  };

  // ── database functions (supabase/admin-delete-restore.sql) ──
  const now_ = () => new Date().toISOString();
  const audit = (action, target_type, target, detail) =>
    DB.admin_actions.push({ id: uid(), action, target_type, target, detail: detail || null, admin_email: sessionEmail(), created_at: now_() });
  const RPC = {
    admin_delete_store({ p_handle }) {
      const s = DB.stores.find(x => x.handle === p_handle && !x.deleted_at);
      if (!s) throw [`Store "${p_handle}" not found or already deleted`, 'P0002'];
      s.deleted_at = now_(); s.deleted_with_user = false;
      audit('delete', 'store', p_handle);
      return null;
    },
    admin_restore_store({ p_handle }) {
      const s = DB.stores.find(x => x.handle === p_handle && x.deleted_at);
      if (!s) throw [`Store "${p_handle}" not found or not deleted`, 'P0002'];
      if (s.owner_email && !userIsLive(s.owner_email)) throw [`The owner (${s.owner_email}) is deleted. Restore the user first.`, 'P0001'];
      s.deleted_at = null; s.deleted_with_user = false;
      audit('restore', 'store', p_handle);
      return null;
    },
    admin_delete_user({ p_email }) {
      if ((p_email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase()) throw ['You cannot delete your own admin account', 'P0001'];
      const p = DB.seller_profiles.find(x => x.email === p_email && !x.deleted_at);
      if (!p) throw [`User "${p_email}" not found or already deleted`, 'P0002'];
      p.deleted_at = now_();
      const hit = DB.stores.filter(s => s.owner_email === p_email && !s.deleted_at);
      hit.forEach(s => { s.deleted_at = now_(); s.deleted_with_user = true; });
      audit('delete', 'user', p_email, { stores_deleted: hit.length });
      return hit.length;
    },
    admin_restore_user({ p_email }) {
      const p = DB.seller_profiles.find(x => x.email === p_email && x.deleted_at);
      if (!p) throw [`User "${p_email}" not found or not deleted`, 'P0002'];
      p.deleted_at = null;
      const hit = DB.stores.filter(s => s.owner_email === p_email && s.deleted_with_user);
      hit.forEach(s => { s.deleted_at = null; s.deleted_with_user = false; });
      audit('restore', 'user', p_email, { stores_restored: hit.length });
      return hit.length;
    },
  };
  async function rpc(name, args = {}) {
    await new Promise(r => setTimeout(r, 50));
    if (!RPC[name]) return err(`Could not find the function public.${name}`, 'PGRST202');
    if (!sessionEmail()) return err(`permission denied for function ${name}`, '42501');
    if (!isAdmin()) return err('Not authorized', '42501');
    try { return { data: RPC[name](args), error: null }; }
    catch (e) { return Array.isArray(e) ? err(e[0], e[1]) : err(String(e), 'XX000'); }
  }

  // ── Edge Function admin-purge (supabase/functions/admin-purge) ──
  function purgeStore(handle) {
    DB.orders = DB.orders.filter(o => o.store_handle !== handle);
    DB.products = DB.products.filter(p => p.store_handle !== handle);
    DB.store_messages = (DB.store_messages || []).filter(m => m.store_handle !== handle);
    DB.stores = DB.stores.filter(s => s.handle !== handle);
  }
  function adminPurge({ type, target }) {
    const fail = (status, message) => ({ data: null, error: { message: 'Edge Function returned a non-2xx status code',
      context: new Response(JSON.stringify({ error: message }), { status, headers: { 'Content-Type': 'application/json' } }) } });
    if (!sessionEmail()) return fail(401, 'Not logged in');
    if (!isAdmin()) return fail(403, 'Not authorized');
    let result;
    if (type === 'store') {
      const s = DB.stores.find(x => x.handle === target);
      if (!s) return fail(404, `Store "${target}" not found`);
      if (!s.deleted_at) return fail(409, 'Delete the store first. Only deleted stores can be deleted forever.');
      purgeStore(target);
      result = { handle: target };
    } else if (type === 'user') {
      if ((target || '').toLowerCase() === ADMIN_EMAIL.toLowerCase()) return fail(400, 'You cannot delete your own admin account');
      const p = DB.seller_profiles.find(x => x.email === target);
      if (!p) return fail(404, `User "${target}" not found`);
      if (!p.deleted_at) return fail(409, 'Delete the user first. Only deleted users can be deleted forever.');
      const handles = DB.stores.filter(s => s.owner_email === target).map(s => s.handle);
      handles.forEach(purgeStore);
      DB.orders.forEach(o => { if (o.buyer_id === p.id) o.buyer_id = null; });
      DB.seller_profiles = DB.seller_profiles.filter(x => x.email !== target);
      purgedEmails.add(target);
      result = { email: target, stores: handles };
    } else {
      return fail(400, 'type must be "store" or "user"');
    }
    audit('purge', type, target, result);
    return { data: { ok: true, result }, error: null };
  }

  window.supabase = { createClient: () => ({ from: query, rpc, auth, storage, functions }) };

  // ── Cloudflare proxy (https://thenukkad.store/api/rest/v1/...) ──
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;
    const m = url.match(/^https:\/\/thenukkad\.store\/api\/rest\/v1\/([a-z_]+)\?(.*)$/);
    if (!m) return realFetch(input, init);
    const table = m[1];
    const params = new URLSearchParams(m[2]);
    let rows = (DB[table] || []).filter(r => table === 'stores' ? !r.deleted_at
      : table === 'products' ? storeIsLive(r.store_handle) : true);
    for (const [k, v] of params) {
      if (k === 'select' || k === 'order') continue;
      if (v.startsWith('eq.')) rows = rows.filter(r => String(r[k]) === decodeURIComponent(v.slice(3)));
      else if (v.startsWith('in.(')) { const set = v.slice(4, -1).split(','); rows = rows.filter(r => set.includes(String(r[k]))); }
    }
    return new Response(JSON.stringify(rows), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  console.info('%cNukkad local preview: fake backend (no Supabase). Demo seller: ' + DEMO_EMAIL, 'color:#16A34A;font-weight:700');
})();
