// Market filters and search.
const { test, expect } = require('@playwright/test');
const { trackErrors, waitForApp } = require('../support/helpers');

const names = page => page.locator('#pg-market .store-card .sc-name');

async function openMarket(page) {
  await page.goto('/');
  await waitForApp(page);
}

test('disabled stores stay hidden after using a category filter or search', async ({ page }) => {
  await openMarket(page);
  await page.evaluate(async () => {
    __MOCK_DB.stores.find(s => s.handle === 'hotheadz').is_disabled = true;
    await loadStores();
    showPg('market');
  });
  await expect(names(page).first()).toBeVisible();
  await expect(names(page)).not.toContainText(['Hot Headz']);

  // "All" chip
  await page.evaluate(() => doFilter('all', document.querySelector('.fchip')));
  await expect(names(page)).not.toContainText(['Hot Headz']);

  // Search for it, then clear the search
  await page.evaluate(() => { document.getElementById('search-inp').value = 'hot'; doSearch(); });
  await expect(names(page)).toHaveCount(0);
  await page.evaluate(() => { document.getElementById('search-inp').value = ''; doSearch(); });
  await expect(names(page).first()).toBeVisible();
  await expect(names(page)).not.toContainText(['Hot Headz']);
});

test('search and filters cope with stores missing a tagline or category', async ({ page }) => {
  const errors = trackErrors(page);
  await openMarket(page);
  await page.evaluate(async () => {
    const s = __MOCK_DB.stores.find(x => x.handle === 'eatfit');
    s.tagline = null; s.category = null;
    await loadStores();
    showPg('market');
    document.getElementById('search-inp').value = 'cake';
    doSearch();
    doFilter('food', document.querySelector('.fchip'));
  });
  await expect(names(page).first()).toBeVisible();
  expect(errors).toEqual([]);
});
