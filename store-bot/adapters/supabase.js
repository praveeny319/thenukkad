/*!
 * StoreBot Supabase adapter.
 *
 *   const adapter = StoreBot.adapters.supabase({ client: supabaseClient });
 *
 * The defaults match this schema (override any mapper for another project):
 *   stores   (handle, brand_name, emoji, category, tagline, city, template)
 *   products (store_handle, name, price, description, image_url)
 *   storage bucket: product-images
 */
(function (root) {
  'use strict';
  const SB = (root.StoreBot = root.StoreBot || {});
  SB.adapters = SB.adapters || {};

  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '').slice(0, 30) || 'store';

  SB.adapters.supabase = function (cfg) {
    const c = Object.assign({
      functionName: 'store-bot',
      bucket: 'product-images',
      storesTable: 'stores',
      productsTable: 'products',
      handleColumn: 'handle',
      // Columns dropped and retried if the database doesn't have them yet
      optionalStoreColumns: ['template'],
      storeRow: (store, handle) => ({
        handle, brand_name: store.name, emoji: store.emoji, category: store.category,
        tagline: store.tagline, city: store.city, template: store.template
      }),
      productRow: (p, handle, imageUrl) => ({
        store_handle: handle, name: p.title, price: p.price, description: p.description, image_url: imageUrl
      }),
      storeUrl: handle => root.location.origin + root.location.pathname + '?store=' + encodeURIComponent(handle),
      beforePublish: null // async (draft) => {} hook, e.g. to require login
    }, cfg);
    if (!c.client) throw new Error('StoreBot.adapters.supabase: { client } is required');
    const sb = c.client;

    async function ai(body) {
      const { data, error } = await sb.functions.invoke(c.functionName, { body });
      if (error) {
        // Non-2xx: the reason is in the response body, not error.message
        let detail = error.message || 'AI request failed';
        if (error.context && typeof error.context.json === 'function') {
          try { const b = await error.context.json(); if (b && b.error) detail = b.error; } catch (_) { /* not JSON */ }
        }
        throw new Error(detail);
      }
      return data;
    }

    async function uniqueHandle(base) {
      let handle = base;
      for (let i = 0; i < 5; i++) {
        const { data, error } = await sb.from(c.storesTable).select(c.handleColumn).eq(c.handleColumn, handle).maybeSingle();
        if (error) throw error;
        if (!data) return handle;
        handle = base + '_' + Math.random().toString(36).slice(2, 6);
      }
      throw new Error('Could not find a free store link, try another name');
    }

    async function insertStore(row) {
      let r = Object.assign({}, row);
      for (;;) {
        const { error } = await sb.from(c.storesTable).insert(r);
        if (!error) return;
        const missing = c.optionalStoreColumns.find(col => col in r && String(error.message || '').includes(`'${col}'`));
        if (!missing) throw error;
        console.warn(`StoreBot: column "${missing}" not in ${c.storesTable}, saved without it. Run store-bot/server/schema.sql.`);
        delete r[missing];
      }
    }

    async function upload(file, handle, i) {
      if (!file) return null;
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${handle}/${Date.now()}_${i}.${ext}`;
      const { error } = await sb.storage.from(c.bucket).upload(path, file, { upsert: true, contentType: file.type || undefined });
      if (error) { console.error('StoreBot upload error:', error); return null; }
      return sb.storage.from(c.bucket).getPublicUrl(path).data.publicUrl;
    }

    async function publish(draft) {
      if (typeof c.beforePublish === 'function') await c.beforePublish(draft);
      const handle = await uniqueHandle(slug(draft.store.name));
      await insertStore(await c.storeRow(draft.store, handle, draft));

      const urls = [];
      for (let i = 0; i < draft.products.length; i += 4) { // 4 uploads at a time
        const batch = draft.products.slice(i, i + 4);
        urls.push(...await Promise.all(batch.map((p, j) => upload(p.file, handle, i + j))));
      }
      const rows = await Promise.all(draft.products.map((p, i) => c.productRow(p, handle, urls[i], draft)));
      const { error } = await sb.from(c.productsTable).insert(rows);
      if (error) {
        // Don't leave an empty store behind (RLS may refuse; that's fine)
        await sb.from(c.storesTable).delete().eq(c.handleColumn, handle).then(() => {}, () => {});
        throw error;
      }
      return { handle, url: c.storeUrl(handle) };
    }

    return { ai, publish };
  };
})(typeof window !== 'undefined' ? window : globalThis);
