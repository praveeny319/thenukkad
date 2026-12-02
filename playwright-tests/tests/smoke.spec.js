// Basic "does the app work at all" checks for visitors, sellers and the admin.
const { test, expect } = require('@playwright/test');
const { trackErrors, loginAs, waitForApp, openAdmin, SELLER_EMAIL, ADMIN_EMAIL } = require('../support/helpers');

test.describe('visitor', () => {
  test('home page boots with no JavaScript errors', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await waitForApp(page);
    await expect(page.locator('#nav-login-btn')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('market lists stores and a store opens', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/?page=market');
    await waitForApp(page);
    await page.evaluate(() => showPg('market'));
    const card = page.locator('#pg-market .store-card', { hasText: 'Hot Headz' });
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator('#pg-store')).toHaveClass(/\bon\b/);
    await expect(page.locator('#sv-name')).toHaveText('Hot Headz');
    expect(errors).toEqual([]);
  });

  test('direct store link opens the store', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/?store=eatfit');
    await expect(page.locator('#sv-name')).toHaveText('Eat Fit');
    expect(errors).toEqual([]);
  });

  test('unknown store link falls back to home', async ({ page }) => {
    await page.goto('/?store=does-not-exist');
    await expect(page.locator('#pg-home')).toHaveClass(/\bon\b/);
  });
});

test.describe('seller', () => {
  test('logs in through the form and sees their store', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await waitForApp(page);
    await page.locator('#nav-login-btn').click();
    await page.locator('#login-email').fill(SELLER_EMAIL);
    await page.locator('#login-pass').fill('anything');
    await page.locator('#login-btn').click();
    await expect(page.locator('#nav-login-btn')).toBeHidden();
    await page.evaluate(() => openStore('meenasbakehouse'));
    await expect(page.locator('#sv-name')).toHaveText("Meena's Bakehouse");
    expect(errors).toEqual([]);
  });
});

test.describe('admin', () => {
  test('admin panel loads stats, stores, orders and users', async ({ page }) => {
    const errors = trackErrors(page);
    await loginAs(page, ADMIN_EMAIL);
    await page.goto('/');
    await waitForApp(page);
    await openAdmin(page);
    await expect(page.locator('#adm-total-stores')).not.toHaveText('—');
    await expect(page.locator('#adm-stores-list .adm-store-row')).toHaveCount(4);
    await page.locator('#adm-tab-orders').click();
    await expect(page.locator('#adm-orders-list .adm-order-row').first()).toBeVisible();
    await page.locator('#adm-tab-users').click();
    await expect(page.locator('#adm-users-list .adm-user-row').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('non-admin cannot load the admin panel', async ({ page }) => {
    await loginAs(page, SELLER_EMAIL);
    await page.goto('/');
    await waitForApp(page);
    await page.evaluate(() => { showPg('admin'); loadAdminData({ reset: true }); });
    await expect(page.locator('#adm-stores-list .adm-store-row')).toHaveCount(0);
  });
});
