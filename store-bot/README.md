# StoreBot

A chat assistant that builds an online store from product photos. The seller:

1. **Describes the store** in their own words (Hinglish is fine). AI fills in the name, tagline, category, city and emoji, and suggests a look.
2. **Adds product photos** with a **price** and an optional **name**. If the name is left blank, AI suggests one from the photo.
3. **Gets AI descriptions** for every product. Each one is editable, with *Shorter / More detail / Try again* rewrites. AI flags a photo that doesn't match its title.
4. **Picks one of 8 looks**, each previewed live with the seller's own products.
5. **Publishes.**

Plain JavaScript with no build step and no framework. The folder is self-contained: copy it into any project.

```
store-bot/
├── templates.js / templates.css     8 storefront layouts (usable on their own)
├── store-bot.js / store-bot.css     the chat assistant
├── adapters/
│   ├── supabase.js                  AI via an Edge Function + saving to Supabase
│   └── mock.js                      fake AI + fake save, for demos and UI work
├── server/
│   ├── supabase/functions/store-bot/index.ts   AI endpoint (Claude), holds the API key
│   └── schema.sql                   adds stores.template
└── demo.html                        open in a browser, no setup needed
```

## Try it

Open `demo.html` directly in a browser. It uses the mock adapter, so it needs no network and no key. The bottom half of the page shows all 8 templates with sample data.

## Add it to a project

```html
<link rel="stylesheet" href="store-bot/templates.css">
<link rel="stylesheet" href="store-bot/store-bot.css">
<script src="store-bot/templates.js"></script>
<script src="store-bot/store-bot.js"></script>
<script src="store-bot/adapters/supabase.js"></script>
<script>
  const adapter = StoreBot.adapters.supabase({ client: supabaseClient });
  button.onclick = () => StoreBot.open({
    adapter,
    categories: ['Food', 'Clothing', 'Jewellery', 'Other'],   // optional; AI picks from these
    onPublished: (result) => location.href = result.url
  });
</script>
```

Load `templates.js` before `store-bot.js`.

### Options for `StoreBot.open(options)`

| Option | Default | |
|---|---|---|
| `adapter` | required | `{ ai, publish }`, see below |
| `categories` | `[]` | List the AI must choose from. Empty means free text. |
| `currency` | `'₹'` | |
| `prefill` | `{}` | `{ name, city, category, tagline, emoji }` already known |
| `cropImage` | none | `async file => File \| null`. Your own cropper; `null` skips the photo. |
| `templates` | all 8 | Array of template ids to offer |
| `maxProducts` | `30` | |
| `language` | `'English'` | Language the AI writes in, e.g. `'Hindi'` |
| `botName`, `intro`, `quickReplies` | | Wording |
| `theme` | `'auto'` | `'light'` / `'dark'`. Auto follows `<html data-theme>`, then the OS. |
| `accent` | green | Any CSS colour. Or set `--sbot-accent` / `--sbot-on-accent` on `.sbot`. |
| `zIndex` | `10000` | Overlay z-index. Keep your own modals (e.g. a cropper) above it. |
| `container` | none | Element to render inline instead of as a full-screen overlay |
| `onPublished(result, draft)` / `onClose()` | | |

`StoreBot.open()` returns the bot. `bot.getDraft()` gives the current data and `bot.close()` closes it.

## Adapter contract

An adapter is any object with two async functions. Write your own for a different backend (Firebase, your own API, and so on).

```js
{
  // AI calls. Forward the request to your server; never put an API key in the browser.
  async ai(request) { ... },

  // Save the finished store, return { url?, handle? }
  async publish(draft) { ... }
}
```

**`ai({ action: 'profile', text, known, categories, templates, language })`** returns
`{ brand_name, tagline, category, city, emoji, vibe, recommended_templates: [id], follow_up_question }`

**`ai({ action: 'describe', title, price, currency, image_base64?, image_mime_type?, store: { name, category, vibe }, instruction?, previous_description?, language })`** returns
`{ title, description, highlights: [], image_matches_title, note }`

Images are sent as JPEG, at most 1024px on the long side.

**`publish(draft)`** receives:

```js
{
  store:    { name, tagline, category, city, emoji, vibe, template },
  products: [{ title, price, description, highlights, file /* File, ≤1400px JPEG */, image /* blob: preview URL */ }]
}
```

If the AI fails, the bot keeps going: the seller fills the store card and the descriptions by hand.

### Supabase adapter

```js
StoreBot.adapters.supabase({
  client,                         // supabase-js client (required)
  functionName: 'store-bot',
  bucket: 'product-images',
  storesTable: 'stores', productsTable: 'products', handleColumn: 'handle',
  storeRow:   (store, handle, draft) => ({ ... }),          // may be async
  productRow: (product, handle, imageUrl, draft) => ({ ... }),
  optionalStoreColumns: ['template'],  // dropped and retried if the column doesn't exist yet
  storeUrl: handle => `${location.origin}/?store=${handle}`,
  beforePublish: async (draft) => {}   // e.g. throw if not logged in
})
```

By default it writes `stores(handle, brand_name, emoji, category, tagline, city, template)` and `products(store_handle, name, price, description, image_url)`. Override `storeRow` / `productRow` to fit another schema. It builds a store link (the handle) from the name, makes it unique, uploads photos 4 at a time, and removes the store row again if inserting the products fails.

## Templates

| id | Name | Good for |
|---|---|---|
| `classic` | Classic Grid | Almost anything |
| `menu` | Menu Card | Home food, bakery, tiffin |
| `boutique` | Boutique | Clothing, jewellery |
| `catalogue` | Catalogue List | Many items, groceries, herbal |
| `lookbook` | Lookbook | Decor, art, photogenic products |
| `minimal` | Minimal | Premium skincare, candles |
| `festive` | Festive | Sweets, gifts, festivals |
| `spotlight` | Spotlight | 1 to 5 products, a signature item |

To render a saved store on your storefront page (only `templates.js` + `templates.css` are needed):

```js
StoreBot.renderStore(document.getElementById('store'), store, products, {
  templateId: store.template,       // from the database
  currency: '₹',
  orderLabel: 'Order',
  onAction: (action, product, index) => {   // 'order' or 'open' (photo tapped)
    if (action === 'order') openWhatsApp(product);
  }
});
// store = { name, tagline, category, city, emoji, logo }, products = [{ title, price, description, image }]
```

`StoreBot.renderStoreHTML(...)` returns the HTML string without wiring clicks. Everything is scoped under `.sbt`. Rebrand a template by overriding its variables, e.g. `.sbt-menu { --sbt-accent: #8a2be2; }`. To add a template, push `{ id, name, tagline, bestFor, render(store, products, opts) }` onto `StoreBot.templates` before opening the bot.

## Server (AI endpoint)

`server/supabase/functions/store-bot/index.ts` is a Supabase Edge Function that calls Claude with structured JSON output.

```bash
# from your project root (copy server/supabase/functions/store-bot into supabase/functions/)
supabase functions deploy store-bot
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
# optional
supabase secrets set STORE_BOT_MODEL=claude-opus-5-5     # default
supabase secrets set ALLOWED_ORIGINS=https://yourdomain.com
supabase secrets set STORE_BOT_PUBLIC=true               # allow signed-out use (default: login required)
```

Then run `server/schema.sql` once in the SQL editor so the chosen look is saved.

- **Model and cost:** defaults to `claude-opus-5-5` at low effort. One description is a single request with a 1024px image. For a much cheaper option, set `STORE_BOT_MODEL=claude-haiku-5-5` and compare a few listings first.
- **Safety:** login is required by default, so random visitors can't spend your API credit. Inputs are length-capped and images are size-checked. Seller text goes to the model as data, not instructions. The prompt forbids invented ingredients, sizes and health claims, so sellers should still review descriptions before publishing, and the UI tells them to.
- **Other hosts:** the function is plain `Deno.serve`. For Cloudflare Workers or Node, keep `profile()` / `describe()` / `askClaude()`, change the `npm:` imports to normal package imports, and replace the Supabase auth check with your own.
