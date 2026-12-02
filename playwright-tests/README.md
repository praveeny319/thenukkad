# Nukkad browser tests (Playwright)

These tests open the real Nukkad site in a real browser and click through it
the way a visitor, a seller and the admin would.

**They never touch the real database.** `server.js` serves the site with the
Supabase library swapped for `support/mock-supabase.js`, a fake in-memory
backend with sample stores, products, orders and users. Every test starts
with fresh sample data.

## First-time setup

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
cd playwright-tests
npm install
npx playwright install chromium   # downloads the test browser (once)
```

## Running the tests

| What you want | Command |
| --- | --- |
| Run everything (desktop + mobile) | `npm test` |
| Watch the browser while it runs | `npm run test:headed` |
| Step through tests visually (best for debugging) | `npm run test:ui` |
| One file only | `npx playwright test tests/market.spec.js` |
| Desktop only | `npx playwright test --project=desktop` |
| Open the last HTML report (screenshots + traces of failures) | `npm run report` |
| Just open the site with the fake backend | `npm run serve`, then http://127.0.0.1:8770 |

## Sample logins (fake backend only)

Any password works.

| Email | Role |
| --- | --- |
| `demo@nukkad.local` | Seller, owns *Meena's Bakehouse* |
| `someone@else.local` | Seller, owns *Hot Headz*, *Eat Fit*, *Zara Jewels* |
| The admin email in `src/app.js` | Admin, sees the Admin panel |

## What's covered

| File | Covers |
| --- | --- |
| `tests/smoke.spec.js` | Site boots without errors, market, opening a store, direct store links, seller login, admin panel loads, non-admins can't load it |
| `tests/market.spec.js` | Category filters and search (disabled stores stay hidden, missing fields don't crash) |
| `tests/admin-delete-restore.spec.js` | Admin deleting and restoring stores and users, including the cascade rules and permissions |
| `tests/bulk-add.spec.js` | Store owner bulk-adding products: Save enabled only when all fields are filled, saving puts it live, filters, Save all, drafts survive reload, retry failed upload, 100 photos |
| `tests/admin-purge.spec.js` | Admin "Delete forever" (permanent delete), confirmation, server-side refusals |

The Edge Function's own logic has unit tests too:
`deno test --node-modules-dir=none supabase/functions/` (from the repo root).

## Runs automatically on GitHub

`.github/workflows/tests.yml` runs these tests plus the Edge Function unit
tests on every pull request and on pushes to `main` / `dev`. Results show
as a check on the PR. If a test fails, open the run, then download the
**playwright-report** artifact and open its `index.html` to see screenshots
and a step-by-step trace.

## Folder layout

```
playwright-tests/
├── playwright.config.js     settings: browsers, base URL, starts server.js
├── server.js                serves the site with the fake backend
├── support/
│   ├── mock-supabase.js     fake Supabase (data + rules that mirror supabase/*.sql)
│   └── helpers.js           loginAs(), openAdmin(), trackErrors() …
└── tests/                   the tests themselves (*.spec.js)
```

## Writing a new test

```js
const { test, expect } = require('@playwright/test');
const { loginAs, waitForApp, SELLER_EMAIL } = require('../support/helpers');

test('seller sees their store', async ({ page }) => {
  await loginAs(page, SELLER_EMAIL);
  await page.goto('/');
  await waitForApp(page);
  await page.evaluate(() => openStore('meenasbakehouse'));
  await expect(page.locator('#sv-name')).toHaveText("Meena's Bakehouse");
});
```

`npx playwright codegen http://127.0.0.1:8770` (with `npm run serve` running)
records your clicks and writes the test code for you.

## Keeping the fake backend honest

When you change a database rule in `supabase/*.sql` (a new column, an RLS
policy, an RPC function), make the same change in `support/mock-supabase.js`.
Otherwise the tests check behaviour that production doesn't have.
