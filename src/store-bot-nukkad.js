// ═══════════════════════════════════
// STORE BOT: Nukkad glue
// The generic module lives in /store-bot (portable, no Nukkad code).
// This file only connects it to Nukkad's globals:
// sb, NS, USER, BG, cropProductPhoto, loadStores, renderMarket, _myStoresCache.
// Opened from the Brand step of the create-store wizard, so NS.whatsapp
// and NS.city are already filled in from step 1.
// ═══════════════════════════════════

function openStoreBot() {
  if (!window.StoreBot || !StoreBot.open) { showToast('Assistant is still loading, try again'); return; }

  const categories = [...document.querySelectorAll('#c-cats .chip')].map(c => c.textContent.trim());
  const nameNow = (document.getElementById('c-bname') || {}).value || '';
  const tagNow = (document.getElementById('c-tag') || {}).value || '';
  const css = getComputedStyle(document.documentElement);

  const adapter = StoreBot.adapters.supabase({
    client: sb,
    functionName: 'store-bot',
    storeRow: async (store, handle) => {
      const { data: { user } } = await sb.auth.getUser();
      return {
        handle,
        brand_name: store.name,
        emoji: store.emoji,
        category: store.category,
        tagline: store.tagline,
        city: store.city || NS.city,
        whatsapp: NS.whatsapp || USER.phone || '',
        bg_idx: Math.floor(Math.random() * BG.length),
        owner_email: user ? user.email : (USER.email || ''),
        template: store.template
      };
    }
  });

  const bot = StoreBot.open({
    adapter,
    categories,
    currency: '₹',
    prefill: { name: nameNow.trim(), city: NS.city, tagline: tagNow.trim(), category: NS.category },
    cropImage: cropProductPhoto,
    zIndex: 3450, // above Nukkad modals, below #crop-overlay (3500)
    onPublished: (result, draft) => {
      // Same bookkeeping as publish() in app.js
      Object.assign(NS, {
        handle: result.handle, brand_name: draft.store.name, emoji: draft.store.emoji,
        category: draft.store.category, tagline: draft.store.tagline, city: draft.store.city
      });
      _myStoresCache = null;
      localStorage.setItem('nukkad_store_slug', result.handle);
      const mine = JSON.parse(localStorage.getItem('nukkad_my_stores') || '[]');
      if (!mine.includes(result.handle)) mine.push(result.handle);
      localStorage.setItem('nukkad_my_stores', JSON.stringify(mine));
      loadStores().then(() => renderMarket(allStores)).catch(() => {});

      // Hand over to Nukkad's own success screen (share link, WhatsApp, QR)
      setTimeout(() => {
        bot.close();
        document.getElementById('so-hdl').textContent = result.handle;
        document.getElementById('success-ov').classList.add('show');
        window.scrollTo(0, 0);
      }, 1200);
    }
  });

  // Match Nukkad's accent in both themes
  const accent = css.getPropertyValue('--gold').trim();
  const onAccent = css.getPropertyValue('--on-accent').trim();
  if (accent) { bot.el.style.setProperty('--sbot-accent', accent); bot.el.style.setProperty('--sbot-me', accent); }
  if (onAccent) { bot.el.style.setProperty('--sbot-on-accent', onAccent); bot.el.style.setProperty('--sbot-on-me', onAccent); }
}
