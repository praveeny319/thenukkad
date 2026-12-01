/*!
 * StoreBot mock adapter: no network, no API key. For demos, UI work and tests.
 *   const adapter = StoreBot.adapters.mock({ delay: 600 });
 */
(function (root) {
  'use strict';
  const SB = (root.StoreBot = root.StoreBot || {});
  SB.adapters = SB.adapters || {};

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const cap = s => s.replace(/(^|\s)\S/g, m => m.toUpperCase());

  SB.adapters.mock = function (cfg) {
    const o = Object.assign({ delay: 700, failRate: 0 }, cfg);

    async function ai(req) {
      await wait(o.delay * (0.6 + Math.random() * 0.8));
      if (Math.random() < o.failRate) throw new Error('Mock failure');
      if (req.action === 'profile') {
        const t = req.text.toLowerCase();
        const named = req.text.match(/(?:called|named|name is)\s+["“]?([^,."”\n]+)/i);
        const city = req.text.match(/\bin\s+([A-Z][a-z]+)/);
        const food = /food|pickle|achar|cake|bake|sweet|snack|tiffin|cook/.test(t);
        const wear = /cloth|dress|kurta|saree|jewel|earring/.test(t);
        const pick = (re) => (req.categories || []).find(c => re.test(c.toLowerCase())) || (req.categories || [])[0] || '';
        return {
          brand_name: named ? cap(named[1].trim()) : (req.known && req.known.name) || '',
          tagline: food ? 'Homemade with love, just like at home' : wear ? 'Handpicked pieces made to be worn' : 'Made by hand, made with care',
          category: food ? pick(/food|bake/) : wear ? pick(/cloth|jewel/) : pick(/other/),
          city: city ? city[1] : (req.known && req.known.city) || '',
          emoji: food ? '🍲' : wear ? '👗' : '🌿',
          vibe: food ? 'homely, warm, traditional' : 'elegant, simple',
          recommended_templates: food ? ['menu', 'classic'] : wear ? ['boutique', 'lookbook'] : ['classic', 'minimal'],
          follow_up_question: named || (req.known && req.known.name) ? '' : "What's the name of your store?"
        };
      }
      if (req.action === 'describe') {
        const title = req.title || 'Handmade Product';
        const store = (req.store && req.store.name) || 'our store';
        let d = `${cap(title)} from ${store}, made in small batches with care. A lovely pick for everyday use or as a thoughtful gift.`;
        if (req.instruction && /short/i.test(req.instruction)) d = `${cap(title)}, made in small batches with care.`;
        if (req.instruction && /detail/i.test(req.instruction)) d += ' Each piece is checked by hand before it is packed and sent to you.';
        return { title: cap(title), description: d, highlights: ['Small batch', 'Handmade'], image_matches_title: true, note: '' };
      }
      throw new Error('Unknown action');
    }

    async function publish(draft) {
      await wait(o.delay * 2);
      console.log('[StoreBot mock] publish', draft);
      return { handle: draft.store.name.toLowerCase().replace(/[^a-z0-9]/g, ''), url: null };
    }

    return { ai, publish };
  };
})(typeof window !== 'undefined' ? window : globalThis);
