/*!
 * StoreBot templates: 8 storefront layouts.
 * Standalone: a storefront page can load only templates.js + templates.css.
 *
 *   StoreBot.renderStore(containerEl, store, products, {
 *     templateId: 'classic',          // one of StoreBot.templates[].id
 *     currency: '₹',
 *     orderLabel: 'Order',
 *     onAction: (action, product, index) => {}   // action: 'order' | 'open'
 *   });
 *
 *   store    = { name, tagline, category, city, emoji, logo }
 *   products = [{ title, price, description, image, tags? }]
 */
(function (root) {
  'use strict';
  const SB = (root.StoreBot = root.StoreBot || {});

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  // Only http(s), data:image and blob: URLs reach an <img src>
  function safeUrl(u) {
    const s = String(u ?? '').trim();
    return /^(https?:|data:image\/|blob:)/i.test(s) ? esc(s) : '';
  }
  function price(p, cur) {
    const raw = String(p ?? '').trim();
    if (!raw) return '';
    return /^[\d.,\s]+$/.test(raw) ? esc((cur ?? '₹') + raw) : esc(raw);
  }
  function img(p, store, cls) {
    const src = safeUrl(p.image);
    return src
      ? `<img class="${cls}" src="${src}" alt="${esc(p.title)}" loading="lazy">`
      : `<div class="${cls} sbt-noimg" aria-hidden="true">${esc(store.emoji || '🛍️')}</div>`;
  }
  function orderBtn(i, o, cls) {
    return `<button type="button" class="sbt-order ${cls || ''}" data-sbt-action="order" data-sbt-index="${i}">${esc(o.orderLabel)}</button>`;
  }
  function header(store, extraCls) {
    const meta = [store.category, store.city && '📍 ' + store.city].filter(Boolean);
    const logo = safeUrl(store.logo);
    return `<header class="sbt-head ${extraCls || ''}">
      <div class="sbt-logo">${logo ? `<img src="${logo}" alt="">` : esc(store.emoji || '🛍️')}</div>
      <h1 class="sbt-name">${esc(store.name)}</h1>
      ${store.tagline ? `<p class="sbt-tagline">${esc(store.tagline)}</p>` : ''}
      ${meta.length ? `<div class="sbt-meta">${meta.map(m => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
    </header>`;
  }
  const open = i => `data-sbt-action="open" data-sbt-index="${i}"`;

  const templates = [
    {
      id: 'classic',
      name: 'Classic Grid',
      tagline: 'Clean product cards in a grid. Works for almost anything.',
      bestFor: ['general', 'skincare', 'herbal', 'other'],
      render(s, ps, o) {
        return `${header(s)}
        <div class="sbt-grid">${ps.map((p, i) => `
          <article class="sbt-card">
            <div class="sbt-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <div class="sbt-body">
              <h3 class="sbt-title">${esc(p.title)}</h3>
              <p class="sbt-desc">${esc(p.description)}</p>
              <div class="sbt-foot"><span class="sbt-price">${price(p.price, o.currency)}</span>${orderBtn(i, o)}</div>
            </div>
          </article>`).join('')}
        </div>`;
      }
    },
    {
      id: 'menu',
      name: 'Menu Card',
      tagline: 'Reads like a restaurant menu, with prices on the right.',
      bestFor: ['food', 'bakery', 'sweets', 'tiffin'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-menu')}
        <div class="sbt-menu-rule" aria-hidden="true">✦</div>
        <ul class="sbt-menu-list">${ps.map((p, i) => `
          <li class="sbt-menu-item">
            <div class="sbt-menu-thumb" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <div class="sbt-menu-text">
              <div class="sbt-menu-line"><h3 class="sbt-title">${esc(p.title)}</h3><span class="sbt-dots"></span><span class="sbt-price">${price(p.price, o.currency)}</span></div>
              <p class="sbt-desc">${esc(p.description)}</p>
              ${orderBtn(i, o, 'sbt-order-text')}
            </div>
          </li>`).join('')}
        </ul>`;
      }
    },
    {
      id: 'boutique',
      name: 'Boutique',
      tagline: 'Large photos and elegant type for fashion and jewellery.',
      bestFor: ['clothing', 'jewellery', 'accessories'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-boutique')}
        <div class="sbt-bq-grid">${ps.map((p, i) => `
          <article class="sbt-bq-item">
            <div class="sbt-bq-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <h3 class="sbt-title">${esc(p.title)}</h3>
            <div class="sbt-price">${price(p.price, o.currency)}</div>
            <p class="sbt-desc">${esc(p.description)}</p>
            ${orderBtn(i, o, 'sbt-order-outline')}
          </article>`).join('')}
        </div>`;
      }
    },
    {
      id: 'catalogue',
      name: 'Catalogue List',
      tagline: 'Compact rows, so customers can scan many items quickly.',
      bestFor: ['grocery', 'herbal', 'many-items', 'stationery'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-row')}
        <div class="sbt-count">${ps.length} item${ps.length === 1 ? '' : 's'}</div>
        <div class="sbt-rows">${ps.map((p, i) => `
          <article class="sbt-row">
            <div class="sbt-row-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <div class="sbt-row-text">
              <h3 class="sbt-title">${esc(p.title)}</h3>
              <p class="sbt-desc">${esc(p.description)}</p>
            </div>
            <div class="sbt-row-end"><span class="sbt-price">${price(p.price, o.currency)}</span>${orderBtn(i, o)}</div>
          </article>`).join('')}
        </div>`;
      }
    },
    {
      id: 'lookbook',
      name: 'Lookbook',
      tagline: 'Photo-first collage. Best when the products look great.',
      bestFor: ['decor', 'art', 'handmade', 'clothing'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-lookbook')}
        <div class="sbt-masonry">${ps.map((p, i) => `
          <figure class="sbt-lb-item">
            <div class="sbt-lb-media" ${open(i)}>${img(p, s, 'sbt-img')}
              <figcaption class="sbt-lb-cap"><span class="sbt-title">${esc(p.title)}</span><span class="sbt-price">${price(p.price, o.currency)}</span></figcaption>
            </div>
            <p class="sbt-desc">${esc(p.description)}</p>
            ${orderBtn(i, o, 'sbt-order-text')}
          </figure>`).join('')}
        </div>`;
      }
    },
    {
      id: 'minimal',
      name: 'Minimal',
      tagline: 'Quiet and premium, with lots of white space.',
      bestFor: ['skincare', 'premium', 'candles', 'decor'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-minimal')}
        <div class="sbt-min-grid">${ps.map((p, i) => `
          <article class="sbt-min-item">
            <div class="sbt-min-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <h3 class="sbt-title">${esc(p.title)}</h3>
            <p class="sbt-desc">${esc(p.description)}</p>
            <div class="sbt-price">${price(p.price, o.currency)}</div>
            ${orderBtn(i, o, 'sbt-order-text')}
          </article>`).join('')}
        </div>`;
      }
    },
    {
      id: 'festive',
      name: 'Festive',
      tagline: 'Bright and celebratory, made for gifts, sweets and festivals.',
      bestFor: ['sweets', 'gifts', 'festival', 'kids'],
      render(s, ps, o) {
        return `${header(s, 'sbt-head-festive')}
        <div class="sbt-grid sbt-fest-grid">${ps.map((p, i) => `
          <article class="sbt-card sbt-fest-card">
            ${i === 0 ? '<span class="sbt-ribbon">Bestseller</span>' : ''}
            <div class="sbt-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <div class="sbt-body">
              <h3 class="sbt-title">${esc(p.title)}</h3>
              <p class="sbt-desc">${esc(p.description)}</p>
              <div class="sbt-foot"><span class="sbt-price">${price(p.price, o.currency)}</span>${orderBtn(i, o)}</div>
            </div>
          </article>`).join('')}
        </div>`;
      }
    },
    {
      id: 'spotlight',
      name: 'Spotlight',
      tagline: 'One hero product up top and the rest in a swipeable row. Good for small ranges.',
      bestFor: ['few-items', 'signature-product', 'launch'],
      render(s, ps, o) {
        const [hero, ...rest] = ps;
        if (!hero) return header(s);
        return `${header(s, 'sbt-head-spot')}
        <section class="sbt-hero">
          <div class="sbt-hero-media" ${open(0)}>${img(hero, s, 'sbt-img')}</div>
          <div class="sbt-hero-text">
            <span class="sbt-kicker">Featured</span>
            <h2 class="sbt-title">${esc(hero.title)}</h2>
            <p class="sbt-desc">${esc(hero.description)}</p>
            <div class="sbt-foot"><span class="sbt-price">${price(hero.price, o.currency)}</span>${orderBtn(0, o)}</div>
          </div>
        </section>
        ${rest.length ? `<h3 class="sbt-section">More from ${esc(s.name)}</h3>
        <div class="sbt-rail">${rest.map((p, j) => { const i = j + 1; return `
          <article class="sbt-rail-item">
            <div class="sbt-media" ${open(i)}>${img(p, s, 'sbt-img')}</div>
            <h3 class="sbt-title">${esc(p.title)}</h3>
            <p class="sbt-desc">${esc(p.description)}</p>
            <div class="sbt-foot"><span class="sbt-price">${price(p.price, o.currency)}</span>${orderBtn(i, o)}</div>
          </article>`; }).join('')}
        </div>` : ''}`;
      }
    }
  ];

  function getTemplate(id) {
    return templates.find(t => t.id === id) || templates[0];
  }

  // Returns the HTML string (no event wiring), for previews or SSR
  function renderStoreHTML(store, products, opts) {
    const o = Object.assign({ templateId: 'classic', currency: '₹', orderLabel: 'Order' }, opts || {});
    const t = getTemplate(o.templateId);
    return `<div class="sbt sbt-${t.id}">${t.render(store || {}, products || [], o)}</div>`;
  }

  // Renders into a container and wires Order / open clicks via delegation
  function renderStore(container, store, products, opts) {
    const o = opts || {};
    container.innerHTML = renderStoreHTML(store, products, o);
    if (container._sbtHandler) container.removeEventListener('click', container._sbtHandler);
    if (typeof o.onAction === 'function') {
      container._sbtHandler = e => {
        const el = e.target.closest('[data-sbt-action]');
        if (!el || !container.contains(el)) return;
        const i = +el.dataset.sbtIndex;
        o.onAction(el.dataset.sbtAction, products[i], i);
      };
      container.addEventListener('click', container._sbtHandler);
    }
    return container.firstElementChild;
  }

  SB.templates = templates;
  SB.getTemplate = getTemplate;
  SB.renderStoreHTML = renderStoreHTML;
  SB.renderStore = renderStore;
  SB._util = { esc, safeUrl };
})(typeof window !== 'undefined' ? window : globalThis);
