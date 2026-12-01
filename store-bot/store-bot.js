/*!
 * StoreBot: a chat assistant that builds a store from product photos.
 * Requires templates.js (loaded first) + store-bot.css + templates.css.
 *
 *   const bot = StoreBot.open({
 *     adapter,                 // required, see README "Adapter contract"
 *     categories: [...],       // optional list the AI must pick from
 *     currency: '₹',
 *     prefill: { name, city, category, tagline },
 *     cropImage: async file => file,   // optional host cropper, return null to cancel
 *     onPublished: (result, draft) => {},
 *     onClose: () => {},
 *     container: el,           // optional: render inline instead of a full-screen overlay
 *     zIndex: 10000            // optional overlay z-index
 *   });
 */
(function (root) {
  'use strict';
  const SB = (root.StoreBot = root.StoreBot || {});
  if (!SB.templates) throw new Error('StoreBot: load templates.js before store-bot.js');
  const { esc } = SB._util;

  const STEPS = ['about', 'products', 'describe', 'look', 'publish'];
  const STEP_LABEL = { about: 'Your store', products: 'Products', describe: 'Descriptions', look: 'Store look', publish: 'Go live' };
  const DEFAULTS = {
    botName: 'Store Assistant',
    currency: '₹',
    maxProducts: 30,
    theme: 'auto',
    concurrency: 3,
    language: 'English',
    intro: "Hi! I'll set up your store with you. Tell me in a line or two what you sell, what your store is called, and which city you're in.",
    quickReplies: ['I make homemade food', 'I sell handmade clothes', 'Skincare & herbal products', 'Jewellery & accessories']
  };

  const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const cleanPrice = v => String(v ?? '').replace(/[₹$,\s]|rs\.?|inr/gi, '').trim();
  const validPrice = v => /^\d+(\.\d{1,2})?$/.test(cleanPrice(v)) && +cleanPrice(v) > 0;

  // ─── images ───────────────────────────────────────────
  async function decode(file) {
    if (root.createImageBitmap) {
      try { return await createImageBitmap(file); } catch (_) { /* fall through */ }
    }
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); res(im); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not open image')); };
      im.src = url;
    });
  }
  function scaleTo(src, max, type, q) {
    const w = src.width, h = src.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // JPEG has no alpha
    ctx.drawImage(src, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, type, q));
  }
  function blobToBase64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.onerror = rej;
      r.readAsDataURL(blob);
    });
  }
  // Small JPEG for the AI, a larger one for upload. Images the browser can't
  // decode (e.g. HEIC on desktop) are uploaded as-is and described from the title.
  async function prepareImage(file) {
    try {
      const bmp = await decode(file);
      const [aiBlob, upBlob] = await Promise.all([scaleTo(bmp, 1024, 'image/jpeg', 0.85), scaleTo(bmp, 1400, 'image/jpeg', 0.86)]);
      const upload = new File([upBlob], 'product_' + Date.now() + '.jpg', { type: 'image/jpeg' });
      return { file: upload, preview: URL.createObjectURL(upload), aiBase64: await blobToBase64(aiBlob), aiMime: 'image/jpeg' };
    } catch (_) {
      return { file, preview: URL.createObjectURL(file), aiBase64: null, aiMime: null };
    }
  }

  // ─── bot ──────────────────────────────────────────────
  class Bot {
    constructor(opts) {
      if (!opts || !opts.adapter || typeof opts.adapter.ai !== 'function' || typeof opts.adapter.publish !== 'function') {
        throw new Error('StoreBot: options.adapter with ai() and publish() is required');
      }
      this.o = Object.assign({}, DEFAULTS, opts);
      const allowed = this.o.templates;
      this.templates = allowed ? SB.templates.filter(t => allowed.includes(t.id)) : SB.templates.slice();
      const pf = this.o.prefill || {};
      this.draft = {
        store: { name: pf.name || '', tagline: pf.tagline || '', category: pf.category || '', city: pf.city || '', emoji: pf.emoji || '🛍️', vibe: '' },
        products: [],
        templateId: this.templates[0].id,
        recommended: []
      };
      this.step = 'about';
      this.busy = false;
      this._build();
      this._say(this.o.intro);
      this._quickReplies();
    }

    // ── shell ──
    _build() {
      const o = this.o;
      const el = html(`<div class="sbot" role="dialog" aria-label="${esc(o.botName)}">
        <div class="sbot-top">
          <div class="sbot-av" aria-hidden="true">✨</div>
          <div class="sbot-top-text"><div class="sbot-top-name">${esc(o.botName)}</div><div class="sbot-top-step"></div></div>
          <button type="button" class="sbot-x" aria-label="Close">✕</button>
        </div>
        <div class="sbot-progress"><div class="sbot-progress-bar"></div></div>
        <div class="sbot-log" role="log" aria-live="polite"></div>
        <form class="sbot-composer" autocomplete="off">
          <button type="button" class="sbot-cam" aria-label="Add product photos" title="Add product photos">📷</button>
          <input class="sbot-input" type="text" maxlength="600" placeholder="Type here…" aria-label="Message">
          <button type="submit" class="sbot-send" aria-label="Send">➤</button>
        </form>
        <input class="sbot-file" type="file" accept="image/*" multiple hidden>
      </div>`);
      if (o.theme !== 'auto') el.dataset.theme = o.theme;
      if (o.accent) el.style.setProperty('--sbot-accent', o.accent);
      this.el = el;
      this.log = el.querySelector('.sbot-log');
      this.input = el.querySelector('.sbot-input');
      this.fileInput = el.querySelector('.sbot-file');
      el.querySelector('.sbot-x').addEventListener('click', () => this.close());
      el.querySelector('.sbot-cam').addEventListener('click', () => this.fileInput.click());
      el.querySelector('.sbot-composer').addEventListener('submit', e => { e.preventDefault(); this._onText(); });
      this.fileInput.addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; this._addFiles(f); });

      if (o.container) {
        el.classList.add('sbot-inline');
        o.container.appendChild(el);
      } else {
        this.wrap = html('<div class="sbot-overlay"></div>');
        if (o.zIndex) this.wrap.style.zIndex = o.zIndex; // keep host overlays (e.g. a cropper) above the bot
        this.wrap.appendChild(el);
        document.body.appendChild(this.wrap);
        this._prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        this._onKey = e => { if (e.key === 'Escape' && !this.el.querySelector('.sbot-modal')) this.close(); };
        document.addEventListener('keydown', this._onKey);
      }
      this._setStep('about');
    }

    close() {
      if (this.closed) return;
      if (this.draft.products.length && !this.published && !root.confirm('Close the assistant? Your progress will be lost.')) return;
      this.closed = true;
      this.draft.products.forEach(p => p.preview && URL.revokeObjectURL(p.preview));
      if (this.wrap) { this.wrap.remove(); document.body.style.overflow = this._prevOverflow || ''; document.removeEventListener('keydown', this._onKey); }
      else this.el.remove();
      if (typeof this.o.onClose === 'function') this.o.onClose(this.published || null);
    }

    _setStep(step) {
      this.step = step;
      const i = STEPS.indexOf(step);
      this.el.querySelector('.sbot-top-step').textContent = `Step ${i + 1} of ${STEPS.length} · ${STEP_LABEL[step]}`;
      this.el.querySelector('.sbot-progress-bar').style.width = ((i + 1) / STEPS.length * 100) + '%';
      this.el.dataset.step = step;
      this.input.placeholder = step === 'about' ? 'e.g. Homemade pickles in Pune, called Aai\'s Kitchen' : 'Tap 📷 to add more photos';
      this.input.disabled = step !== 'about';
      this.el.querySelector('.sbot-send').disabled = step !== 'about';
      this.el.querySelector('.sbot-cam').disabled = !(step === 'products' || step === 'about');
    }

    // ── log helpers ──
    _scroll() { requestAnimationFrame(() => { this.log.scrollTop = this.log.scrollHeight; }); }
    _say(text) { const m = html('<div class="sbot-msg sbot-bot"></div>'); m.textContent = text; this.log.appendChild(m); this._scroll(); return m; }
    _me(text) { const m = html('<div class="sbot-msg sbot-me"></div>'); m.textContent = text; this.log.appendChild(m); this._scroll(); }
    _card(node) { const c = html('<div class="sbot-card"></div>'); c.appendChild(node); this.log.appendChild(c); this._scroll(); return c; }
    _typing() { const t = html('<div class="sbot-msg sbot-bot sbot-typing" aria-label="Typing"><span></span><span></span><span></span></div>'); this.log.appendChild(t); this._scroll(); return t; }
    _retireCards() { this.log.querySelectorAll('.sbot-card:not(.sbot-done)').forEach(c => { c.classList.add('sbot-done'); c.querySelectorAll('button,input,textarea,select').forEach(x => { x.disabled = true; }); }); }
    _toast(msg) {
      const t = html('<div class="sbot-toast" role="status"></div>'); t.textContent = msg;
      this.el.appendChild(t); setTimeout(() => t.remove(), 2800);
    }
    async _ai(req) {
      const res = await this.o.adapter.ai(Object.assign({ language: this.o.language }, req));
      if (!res || typeof res !== 'object') throw new Error('Empty AI response');
      return res;
    }

    _quickReplies() {
      const row = html('<div class="sbot-chips"></div>');
      this.o.quickReplies.forEach(q => {
        const b = html('<button type="button" class="sbot-chip"></button>'); b.textContent = q;
        b.addEventListener('click', () => { this.input.value = q + ' '; this.input.focus(); });
        row.appendChild(b);
      });
      this.log.appendChild(row);
    }

    // ── step 1: about the store ──
    async _onText() {
      const text = this.input.value.trim();
      if (!text || this.busy || this.step !== 'about') return;
      this.input.value = '';
      this.log.querySelectorAll('.sbot-chips').forEach(c => c.remove());
      this._me(text);
      this.busy = true;
      const typing = this._typing();
      const s = this.draft.store;
      try {
        const r = await this._ai({
          action: 'profile',
          text,
          known: { name: s.name, city: s.city, category: s.category, tagline: s.tagline },
          categories: this.o.categories || [],
          templates: this.templates.map(t => ({ id: t.id, name: t.name, bestFor: t.bestFor }))
        });
        s.name = r.brand_name || s.name;
        s.tagline = r.tagline || s.tagline;
        s.category = r.category || s.category;
        s.city = r.city || s.city;
        s.emoji = r.emoji || s.emoji;
        s.vibe = r.vibe || '';
        this.draft.recommended = (r.recommended_templates || []).filter(id => this.templates.some(t => t.id === id));
        if (this.draft.recommended[0]) this.draft.templateId = this.draft.recommended[0];
        typing.remove();
        this._say("Here's what I understood. Fix anything that's off.");
        this._profileCard(r.follow_up_question);
      } catch (e) {
        console.error('StoreBot profile error:', e);
        typing.remove();
        this._say("I couldn't reach the assistant just now. Please fill in your store details below.");
        this._profileCard();
      }
      this.busy = false;
    }

    _profileCard(question) {
      this._retireCards();
      const s = this.draft.store;
      const cats = this.o.categories || [];
      const catField = cats.length
        ? `<select class="sbot-f" data-k="category"><option value="">Choose…</option>${cats.map(c => `<option${c === s.category ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>`
        : '<input class="sbot-f" data-k="category" maxlength="40">';
      const node = html(`<div>
        <div class="sbot-profile-head"><input class="sbot-f sbot-emoji" data-k="emoji" maxlength="4" aria-label="Store emoji"><input class="sbot-f sbot-pname" data-k="name" maxlength="40" placeholder="Store name" aria-label="Store name"></div>
        <label class="sbot-l">Tagline<input class="sbot-f" data-k="tagline" maxlength="80" placeholder="One line about your store"></label>
        <div class="sbot-2col">
          <label class="sbot-l">Category${catField}</label>
          <label class="sbot-l">City<input class="sbot-f" data-k="city" maxlength="40"></label>
        </div>
        ${question ? `<p class="sbot-note">💬 ${esc(question)}</p>` : ''}
        <div class="sbot-actions"><button type="button" class="sbot-btn sbot-primary" data-go>Looks good, add products →</button></div>
      </div>`);
      node.querySelectorAll('[data-k]').forEach(f => {
        if (f.tagName !== 'SELECT') f.value = s[f.dataset.k] || '';
        f.addEventListener('input', () => { s[f.dataset.k] = f.value.trim(); });
        f.addEventListener('change', () => { s[f.dataset.k] = f.value.trim(); });
      });
      node.querySelector('[data-go]').addEventListener('click', () => {
        if (!s.name) { this._toast('Please add a store name'); node.querySelector('.sbot-pname').focus(); return; }
        if (cats.length && !s.category) { this._toast('Please choose a category'); return; }
        this._goProducts();
      });
      this._card(node);
    }

    // ── step 2: photos + title + price ──
    _goProducts() {
      this._retireCards();
      this._setStep('products');
      this._me(`${this.draft.store.emoji} ${this.draft.store.name}`);
      this._say("Now send me photos of your products. For each one, add the price and a name. If you leave the name blank, I'll suggest one from the photo.");
      this._productsCard();
    }

    _productsCard() {
      const node = html(`<div>
        <div class="sbot-plist"></div>
        <button type="button" class="sbot-drop" data-add>📷 Add product photos<span>You can pick several at once</span></button>
        <div class="sbot-actions">
          <button type="button" class="sbot-btn sbot-ghost" data-back>← Back</button>
          <button type="button" class="sbot-btn sbot-primary" data-go>✨ Write descriptions</button>
        </div>
      </div>`);
      this.plist = node.querySelector('.sbot-plist');
      node.querySelector('[data-add]').addEventListener('click', () => this.fileInput.click());
      node.querySelector('[data-back]').addEventListener('click', () => { this._setStep('about'); this._profileCard(); });
      node.querySelector('[data-go]').addEventListener('click', () => this._validateProducts() && this._goDescribe());
      const drop = node.querySelector('[data-add]');
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('sbot-over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('sbot-over'));
      drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('sbot-over'); this._addFiles([...e.dataTransfer.files]); });
      this.draft.products.forEach(p => this.plist.appendChild(this._productRow(p)));
      this._card(node);
    }

    async _addFiles(files) {
      files = files.filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
      if (!files.length) return;
      if (this.step === 'about') { this._toast('Tell me about your store first'); return; }
      if (this.step !== 'products') return;
      const room = this.o.maxProducts - this.draft.products.length;
      if (files.length > room) { this._toast(`You can add up to ${this.o.maxProducts} products`); files = files.slice(0, Math.max(0, room)); }
      for (const f of files) {
        let file = f;
        if (typeof this.o.cropImage === 'function') {
          file = await this.o.cropImage(f);
          if (!file) continue;
        }
        const p = Object.assign({ id: uid(), title: '', price: '', description: '', highlights: [], note: '' }, await prepareImage(file));
        this.draft.products.push(p);
        if (this.plist) { this.plist.appendChild(this._productRow(p)); this._scroll(); }
      }
      const first = this.plist && this.plist.querySelector('.sbot-prow:not(.sbot-filled) [data-k="price"]');
      if (first) first.focus({ preventScroll: true });
    }

    _productRow(p) {
      const row = html(`<div class="sbot-prow">
        <img class="sbot-thumb" alt="">
        <div class="sbot-prow-fields">
          <input class="sbot-f" data-k="title" maxlength="60" placeholder="Name (optional)" aria-label="Product name">
          <div class="sbot-price-wrap"><span>${esc(this.o.currency)}</span><input class="sbot-f" data-k="price" inputmode="decimal" maxlength="10" placeholder="Price" aria-label="Price"></div>
        </div>
        <button type="button" class="sbot-rm" aria-label="Remove product">✕</button>
      </div>`);
      row.querySelector('img').src = p.preview;
      const sync = () => row.classList.toggle('sbot-filled', validPrice(p.price));
      row.querySelectorAll('[data-k]').forEach(f => {
        f.value = p[f.dataset.k] || '';
        f.addEventListener('input', () => { p[f.dataset.k] = f.value.trim(); f.classList.remove('sbot-bad'); sync(); });
      });
      row.querySelector('.sbot-rm').addEventListener('click', () => {
        this.draft.products = this.draft.products.filter(x => x !== p);
        URL.revokeObjectURL(p.preview);
        row.remove();
      });
      sync();
      return row;
    }

    _validateProducts() {
      const ps = this.draft.products;
      if (!ps.length) { this._toast('Add at least one product photo'); return false; }
      let firstBad = null;
      ps.forEach((p, i) => {
        if (!validPrice(p.price)) {
          const f = this.plist.children[i] && this.plist.children[i].querySelector('[data-k="price"]');
          if (f) { f.classList.add('sbot-bad'); firstBad = firstBad || f; }
        }
      });
      if (firstBad) { this._toast('Every product needs a price (numbers only)'); firstBad.focus(); return false; }
      ps.forEach(p => { p.price = cleanPrice(p.price); });
      return true;
    }

    // ── step 3: AI descriptions ──
    async _goDescribe() {
      this._retireCards();
      this._setStep('describe');
      this._me(`${this.draft.products.length} product${this.draft.products.length > 1 ? 's' : ''} added`);
      // Only new products: going back and forward keeps the seller's edits
      const ps = this.draft.products.filter(p => !p.description);
      if (!ps.length) { this._say('Your descriptions are below. Edit anything you like.'); this._reviewCard(); return; }
      const status = this._say(`Writing descriptions… 0 of ${ps.length}`);
      let done = 0, failed = 0;
      const queue = ps.slice();
      const worker = async () => {
        while (queue.length) {
          const p = queue.shift();
          try { await this._describe(p); } catch (e) { failed++; console.error('StoreBot describe error:', e); }
          status.textContent = `Writing descriptions… ${++done} of ${ps.length}`;
        }
      };
      await Promise.all(Array.from({ length: Math.min(this.o.concurrency, ps.length) }, worker));
      status.textContent = failed
        ? `Done. I couldn't write ${failed} of them, so please add those yourself. Read through and edit anything that doesn't sound right.`
        : 'Done! Read through and edit anything that doesn\'t sound right. Only you know your products.';
      this._reviewCard();
    }

    async _describe(p, instruction) {
      const s = this.draft.store;
      const r = await this._ai({
        action: 'describe',
        title: p.title, price: p.price, currency: this.o.currency,
        image_base64: p.aiBase64 || undefined, image_mime_type: p.aiMime || undefined,
        store: { name: s.name, category: s.category, vibe: s.vibe },
        previous_description: instruction ? p.description : undefined,
        instruction: instruction || undefined
      });
      // Suggested name only when the seller left it blank; otherwise accept a capitalisation fix only
      if (r.title && (!p.title || r.title.toLowerCase() === p.title.toLowerCase())) p.title = r.title;
      if (r.description) p.description = r.description;
      p.highlights = Array.isArray(r.highlights) ? r.highlights.slice(0, 3) : [];
      p.note = r.image_matches_title === false && r.note ? r.note : '';
    }

    _reviewCard() {
      const node = html(`<div>
        <div class="sbot-review"></div>
        <div class="sbot-actions">
          <button type="button" class="sbot-btn sbot-ghost" data-back>← Photos</button>
          <button type="button" class="sbot-btn sbot-primary" data-go>Choose a look →</button>
        </div>
      </div>`);
      const list = node.querySelector('.sbot-review');
      this.draft.products.forEach(p => list.appendChild(this._reviewItem(p)));
      node.querySelector('[data-back]').addEventListener('click', () => { this._retireCards(); this._setStep('products'); this._productsCard(); });
      node.querySelector('[data-go]').addEventListener('click', () => {
        const missing = this.draft.products.find(p => !p.title);
        if (missing) { this._toast('Every product needs a name'); return; }
        this._goLook();
      });
      this._card(node);
    }

    _reviewItem(p) {
      const item = html(`<div class="sbot-ritem">
        <img class="sbot-thumb" alt="">
        <div class="sbot-ritem-body">
          <div class="sbot-ritem-top"><input class="sbot-f sbot-rtitle" data-k="title" maxlength="60" aria-label="Product name"><span class="sbot-rprice">${esc(this.o.currency + p.price)}</span></div>
          <textarea class="sbot-f" data-k="description" rows="3" maxlength="600" aria-label="Description"></textarea>
          <p class="sbot-warn" hidden></p>
          <div class="sbot-redo"><span>✨ Rewrite:</span>
            <button type="button" class="sbot-mini" data-i="Make it shorter, one or two sentences.">Shorter</button>
            <button type="button" class="sbot-mini" data-i="Add a bit more useful detail for the buyer.">More detail</button>
            <button type="button" class="sbot-mini" data-i="Rewrite it with different wording.">Try again</button>
          </div>
        </div>
      </div>`);
      item.querySelector('img').src = p.preview;
      const fill = () => {
        item.querySelectorAll('[data-k]').forEach(f => { f.value = p[f.dataset.k] || ''; });
        const w = item.querySelector('.sbot-warn');
        w.hidden = !p.note; w.textContent = p.note ? '⚠️ ' + p.note : '';
      };
      item.querySelectorAll('[data-k]').forEach(f => f.addEventListener('input', () => { p[f.dataset.k] = f.value.trim(); }));
      item.querySelectorAll('.sbot-mini').forEach(b => b.addEventListener('click', async () => {
        const btns = item.querySelectorAll('.sbot-mini');
        btns.forEach(x => { x.disabled = true; });
        b.classList.add('sbot-loading');
        try { await this._describe(p, b.dataset.i); fill(); }
        catch (e) { console.error(e); this._toast('Could not rewrite, try again'); }
        b.classList.remove('sbot-loading');
        btns.forEach(x => { x.disabled = false; });
      }));
      fill();
      return item;
    }

    // ── step 4: template ──
    _goLook() {
      this._retireCards();
      this._setStep('look');
      const rec = this.draft.recommended.map(id => SB.getTemplate(id).name);
      this._say(rec.length
        ? `How should customers see your store? For ${this.draft.store.category || 'your products'} I'd suggest ${rec[0]}${rec[1] ? ' or ' + rec[1] : ''}. Tap any look to see it full size.`
        : 'How should customers see your store? Tap any look to see it full size.');
      this._lookCard();
    }

    _previewData(limit) {
      return {
        store: Object.assign({}, this.draft.store),
        products: this.draft.products.slice(0, limit || 99).map(p => ({ title: p.title, price: p.price, description: p.description, image: p.preview }))
      };
    }

    _lookCard() {
      const { store, products } = this._previewData(4);
      const ordered = this.templates.slice().sort((a, b) => {
        const ra = this.draft.recommended.indexOf(a.id), rb = this.draft.recommended.indexOf(b.id);
        return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
      });
      const node = html(`<div>
        <div class="sbot-tpls" role="radiogroup" aria-label="Store look"></div>
        <div class="sbot-actions">
          <button type="button" class="sbot-btn sbot-ghost" data-back>← Descriptions</button>
          <button type="button" class="sbot-btn sbot-primary" data-go>Use this look →</button>
        </div>
      </div>`);
      const grid = node.querySelector('.sbot-tpls');
      const mark = () => grid.querySelectorAll('.sbot-tpl').forEach(t => {
        const on = t.dataset.id === this.draft.templateId;
        t.classList.toggle('sbot-sel', on); t.setAttribute('aria-checked', on);
      });
      ordered.forEach(t => {
        const tile = html(`<button type="button" class="sbot-tpl" role="radio" data-id="${esc(t.id)}">
          <div class="sbot-tpl-frame"><div class="sbot-tpl-scale" aria-hidden="true"></div></div>
          <div class="sbot-tpl-name">${esc(t.name)}${this.draft.recommended.includes(t.id) ? '<span class="sbot-badge">Suggested</span>' : ''}</div>
          <div class="sbot-tpl-tag">${esc(t.tagline)}</div>
        </button>`);
        tile.querySelector('.sbot-tpl-scale').innerHTML = SB.renderStoreHTML(store, products, { templateId: t.id, currency: this.o.currency });
        tile.addEventListener('click', () => { this.draft.templateId = t.id; mark(); this._previewModal(); });
        grid.appendChild(tile);
      });
      mark();
      node.querySelector('[data-back]').addEventListener('click', () => { this._retireCards(); this._setStep('describe'); this._reviewCard(); });
      node.querySelector('[data-go]').addEventListener('click', () => this._goPublish());
      this._card(node);
      const fit = () => grid.querySelectorAll('.sbot-tpl-frame').forEach(f => {
        if (f.clientWidth) f.firstElementChild.style.setProperty('--k', f.clientWidth / 400);
      });
      fit();
      if (root.ResizeObserver) new ResizeObserver(fit).observe(grid);
    }

    _previewModal() {
      const { store, products } = this._previewData();
      const m = html(`<div class="sbot-modal" role="dialog" aria-label="Store preview">
        <div class="sbot-modal-bar">
          <div class="sbot-tabs" role="tablist"></div>
          <button type="button" class="sbot-x" aria-label="Close preview">✕</button>
        </div>
        <div class="sbot-modal-body"></div>
        <div class="sbot-modal-foot"><button type="button" class="sbot-btn sbot-primary" data-use>Use this look</button></div>
      </div>`);
      const body = m.querySelector('.sbot-modal-body');
      const tabs = m.querySelector('.sbot-tabs');
      const show = () => {
        SB.renderStore(body, store, products, { templateId: this.draft.templateId, currency: this.o.currency });
        body.scrollTop = 0;
        tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.id === this.draft.templateId));
        this.el.querySelectorAll('.sbot-card:not(.sbot-done) .sbot-tpl').forEach(t => {
          const on = t.dataset.id === this.draft.templateId; t.classList.toggle('sbot-sel', on); t.setAttribute('aria-checked', on);
        });
      };
      this.templates.forEach(t => {
        const b = html(`<button type="button" role="tab" data-id="${esc(t.id)}">${esc(t.name)}</button>`);
        b.addEventListener('click', () => { this.draft.templateId = t.id; show(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
        tabs.appendChild(b);
      });
      const close = () => m.remove();
      m.querySelector('.sbot-x').addEventListener('click', close);
      m.querySelector('[data-use]').addEventListener('click', () => { close(); this._goPublish(); });
      m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
      this.el.appendChild(m);
      show();
      const sel = tabs.querySelector(`[data-id="${CSS.escape(this.draft.templateId)}"]`);
      if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
      m.querySelector('[data-use]').focus();
    }

    // ── step 5: publish ──
    _goPublish() {
      if (this.step === 'publish') return;
      this._retireCards();
      this._setStep('publish');
      const d = this.draft;
      this._me(`${SB.getTemplate(d.templateId).name} look`);
      this._say('All set. Ready to put your store online?');
      const node = html(`<div>
        <div class="sbot-summary">
          <div class="sbot-sum-emoji">${esc(d.store.emoji)}</div>
          <div><div class="sbot-sum-name">${esc(d.store.name)}</div>
          <div class="sbot-sum-sub">${d.products.length} product${d.products.length > 1 ? 's' : ''} · ${esc(SB.getTemplate(d.templateId).name)} look</div></div>
        </div>
        <div class="sbot-actions">
          <button type="button" class="sbot-btn sbot-ghost" data-back>← Change look</button>
          <button type="button" class="sbot-btn sbot-ghost" data-preview>Preview</button>
          <button type="button" class="sbot-btn sbot-primary" data-go>🚀 Publish store</button>
        </div>
      </div>`);
      node.querySelector('[data-back]').addEventListener('click', () => { this._retireCards(); this._setStep('look'); this._lookCard(); });
      node.querySelector('[data-preview]').addEventListener('click', () => this._previewModal());
      const go = node.querySelector('[data-go]');
      go.addEventListener('click', async () => {
        if (this.busy) return;
        this.busy = true;
        go.disabled = true; go.textContent = 'Publishing…';
        try {
          const out = this.getDraft();
          const result = await this.o.adapter.publish(out);
          this.published = result || {};
          this._retireCards();
          this._say(`🎉 ${d.store.name} is live!`);
          if (this.published.url) {
            const a = html('<a class="sbot-btn sbot-primary sbot-link" target="_blank" rel="noopener">Open my store ↗</a>');
            a.href = this.published.url;
            this._card(a);
          }
          if (typeof this.o.onPublished === 'function') this.o.onPublished(this.published, out);
        } catch (e) {
          console.error('StoreBot publish error:', e);
          this._toast('Could not publish: ' + (e.message || 'please try again'));
          go.disabled = false; go.textContent = '🚀 Publish store';
        }
        this.busy = false;
      });
      this._card(node);
    }

    // Everything the host needs to save the store
    getDraft() {
      const d = this.draft;
      return {
        store: Object.assign({}, d.store, { template: d.templateId }),
        products: d.products.map(p => ({
          title: p.title, price: p.price, description: p.description, highlights: p.highlights.slice(),
          file: p.file, image: p.preview
        }))
      };
    }
  }

  SB.open = opts => new Bot(opts);
  SB.Bot = Bot;
  SB.prepareImage = prepareImage;
})(typeof window !== 'undefined' ? window : globalThis);
