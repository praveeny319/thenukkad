// Admin: delete / restore stores and users.
//
// Rules under test (see supabase/admin-delete-restore.sql):
//   * Deleting a store hides it from everyone but the admin; the owner stays.
//   * Deleting a user also deletes all their stores and blocks their login.
//   * Restoring a user brings back only the stores deleted WITH them.
//   * A store can't be restored while its owner is deleted.
const { test, expect } = require('@playwright/test');
const {
  trackErrors, loginAs, waitForApp, openAdmin, acceptDialogs,
  ADMIN_EMAIL, SELLER_EMAIL, OTHER_SELLER_EMAIL,
} = require('../support/helpers');

const storeRow = (page, handle) => page.locator(`#adm-stores-list .adm-store-row[data-handle="${handle}"]`);
const userRow = (page, email) => page.locator(`#adm-users-list .adm-user-row[data-email="${email}"]`);
const marketNames = page => page.locator('#pg-market .store-card .sc-name');

async function adminSetup(page) {
  const errors = trackErrors(page);
  acceptDialogs(page);
  await loginAs(page, ADMIN_EMAIL);
  await page.goto('/');
  await waitForApp(page);
  await openAdmin(page);
  return errors;
}

/** Log out of the admin session in the same tab and view the site as a visitor. */
async function becomeVisitor(page) {
  await page.evaluate(async () => { await sb.auth.signOut(); currentAuthUser = null; await loadStores(); showPg('market'); });
}

test.describe('delete / restore a store', () => {
  test('deleted store moves to the Deleted section and can be restored', async ({ page }) => {
    const errors = await adminSetup(page);

    await storeRow(page, 'hotheadz').getByRole('button', { name: 'Delete' }).click();
    const deleted = storeRow(page, 'hotheadz');
    await expect(deleted).toHaveClass(/adm-deleted-row/);
    await expect(deleted.locator('.adm-del-tag')).toHaveText('Deleted');
    await expect(page.locator('#adm-stores-list .adm-section-label')).toHaveText('Deleted stores (1)');
    await expect(page.locator('#adm-total-stores')).toHaveText('3');

    // Owner is untouched
    await page.locator('#adm-tab-users').click();
    await expect(userRow(page, OTHER_SELLER_EMAIL)).not.toHaveClass(/adm-deleted-row/);

    await page.locator('#adm-tab-stores').click();
    await deleted.getByRole('button', { name: 'Restore' }).click();
    await expect(storeRow(page, 'hotheadz')).not.toHaveClass(/adm-deleted-row/);
    await expect(page.locator('#adm-total-stores')).toHaveText('4');
    expect(errors).toEqual([]);
  });

  test('deleted store disappears for visitors and its direct link', async ({ page, context }) => {
    await adminSetup(page);
    await storeRow(page, 'eatfit').getByRole('button', { name: 'Delete' }).click();
    await expect(storeRow(page, 'eatfit')).toHaveClass(/adm-deleted-row/);

    // The admin's market hides it too
    await page.evaluate(() => showPg('market'));
    await expect(marketNames(page)).not.toContainText(['Eat Fit']);

    // Visitor (same in-memory DB, so use the same tab)
    await becomeVisitor(page);
    await expect(marketNames(page).first()).toBeVisible();
    await expect(marketNames(page)).not.toContainText(['Eat Fit']);
    const visible = await page.evaluate(() => sb.from('products').select('*').eq('store_handle', 'eatfit'));
    expect(visible.data).toEqual([]);
  });

  test('a store deleted while cached in a visitor tab is not shown when opened', async ({ page }) => {
    await page.goto('/');
    await waitForApp(page);
    // Admin deletes it behind the visitor's back
    await page.evaluate(() => { __MOCK_DB.stores.find(s => s.handle === 'zarajewels').deleted_at = new Date().toISOString(); });
    await page.evaluate(() => openStore('zarajewels'));
    await expect(page.locator('#pg-home')).toHaveClass(/\bon\b/);
    expect(await page.evaluate(() => allStores.some(s => s.handle === 'zarajewels'))).toBe(false);
  });
});

test.describe('delete / restore a user', () => {
  test('deleting a user deletes their stores; restoring brings back only those', async ({ page }) => {
    const errors = await adminSetup(page);

    // First delete one of Ravi's stores on its own
    await storeRow(page, 'zarajewels').getByRole('button', { name: 'Delete' }).click();
    await expect(storeRow(page, 'zarajewels')).toHaveClass(/adm-deleted-row/);

    // Now delete Ravi — his 2 remaining live stores go with him
    await page.locator('#adm-tab-users').click();
    await expect(userRow(page, OTHER_SELLER_EMAIL)).toContainText('2 stores');
    await userRow(page, OTHER_SELLER_EMAIL).getByRole('button', { name: 'Delete' }).click();
    await expect(userRow(page, OTHER_SELLER_EMAIL)).toHaveClass(/adm-deleted-row/);
    await expect(userRow(page, OTHER_SELLER_EMAIL)).toContainText('2 stores deleted with them');

    await page.locator('#adm-tab-stores').click();
    for (const h of ['hotheadz', 'eatfit', 'zarajewels']) {
      await expect(storeRow(page, h)).toHaveClass(/adm-deleted-row/);
      // Can't restore a store while its owner is deleted
      await expect(storeRow(page, h)).toContainText('Restore the owner first');
    }
    await expect(storeRow(page, 'hotheadz')).toContainText('deleted with its owner');
    await expect(page.locator('#adm-total-stores')).toHaveText('1');

    // Restore Ravi
    await page.locator('#adm-tab-users').click();
    await userRow(page, OTHER_SELLER_EMAIL).getByRole('button', { name: 'Restore' }).click();
    await expect(userRow(page, OTHER_SELLER_EMAIL)).not.toHaveClass(/adm-deleted-row/);

    await page.locator('#adm-tab-stores').click();
    await expect(storeRow(page, 'hotheadz')).not.toHaveClass(/adm-deleted-row/);
    await expect(storeRow(page, 'eatfit')).not.toHaveClass(/adm-deleted-row/);
    // Deleted separately → still deleted, now restorable on its own
    await expect(storeRow(page, 'zarajewels')).toHaveClass(/adm-deleted-row/);
    await storeRow(page, 'zarajewels').getByRole('button', { name: 'Restore' }).click();
    await expect(storeRow(page, 'zarajewels')).not.toHaveClass(/adm-deleted-row/);
    expect(errors).toEqual([]);
  });

  test('admin cannot delete their own account', async ({ page }) => {
    await adminSetup(page);
    await page.locator('#adm-tab-users').click();
    await expect(userRow(page, ADMIN_EMAIL)).toBeVisible();
    await expect(userRow(page, ADMIN_EMAIL).getByRole('button', { name: 'Delete' })).toHaveCount(0);
    // And the server refuses it too
    const res = await page.evaluate(e => sb.rpc('admin_delete_user', { p_email: e }), ADMIN_EMAIL);
    expect(res.error.message).toMatch(/own admin account/);
  });

  test('deleted user cannot log in', async ({ page }) => {
    await adminSetup(page);
    await page.locator('#adm-tab-users').click();
    await userRow(page, SELLER_EMAIL).getByRole('button', { name: 'Delete' }).click();
    await expect(userRow(page, SELLER_EMAIL)).toHaveClass(/adm-deleted-row/);

    await page.evaluate(async () => { await sb.auth.signOut(); currentAuthUser = null; showPg('home'); });
    await page.evaluate(() => openAuthModal('login'));
    await page.locator('#login-email').fill(SELLER_EMAIL);
    await page.locator('#login-pass').fill('anything');
    await page.locator('#login-btn').click();
    await expect(page.locator('#login-err')).toContainText('removed by the admin');
  });

  test('a deleted user who is still logged in gets signed out', async ({ page }) => {
    let alerted = '';
    page.on('dialog', d => { alerted = d.message(); d.accept(); });
    await loginAs(page, SELLER_EMAIL);
    await page.addInitScript(() => {
      // Delete the profile before the app boots (session already exists)
      document.addEventListener('DOMContentLoaded', () => {
        const p = window.__MOCK_DB && __MOCK_DB.seller_profiles.find(x => x.email === 'demo@nukkad.local');
        if (p) p.deleted_at = new Date().toISOString();
      });
    });
    await page.goto('/');
    await waitForApp(page);
    await expect(page.locator('#nav-login-btn')).toBeVisible();
    expect(alerted).toMatch(/removed by the admin/);
  });
});

test.describe('permissions', () => {
  test('a seller cannot call the admin functions', async ({ page }) => {
    await loginAs(page, SELLER_EMAIL);
    await page.goto('/');
    await waitForApp(page);
    const res = await page.evaluate(() => sb.rpc('admin_delete_store', { p_handle: 'hotheadz' }));
    expect(res.error.message).toBe('Not authorized');
    // Seller cannot un-delete via a plain update either
    await page.evaluate(() => { __MOCK_DB.stores.find(s => s.handle === 'meenasbakehouse').deleted_at = '2026-01-01'; });
    await page.evaluate(() => sb.from('stores').update({ deleted_at: null }).eq('handle', 'meenasbakehouse'));
    expect(await page.evaluate(() => __MOCK_DB.stores.find(s => s.handle === 'meenasbakehouse').deleted_at)).toBe('2026-01-01');
  });

  test('a new store reusing a deleted store\'s handle gets a fresh handle', async ({ page }) => {
    await loginAs(page, SELLER_EMAIL);
    await page.goto('/');
    await waitForApp(page);
    await page.evaluate(() => { __MOCK_DB.stores.find(s => s.handle === 'hotheadz').deleted_at = '2026-01-01'; });
    const handle = await page.evaluate(async () => {
      Object.assign(NS, { handle: 'hotheadz', brand_name: 'Hot Headz 2', emoji: '🚗', category: '📦 Other', tagline: 't', city: 'Pune', whatsapp: '9000000000', bg_idx: 0 });
      NSProducts.length = 0;
      await publish();
      return NS.handle;
    });
    expect(handle).not.toBe('hotheadz');
    expect(handle).toMatch(/^hotheadz_[a-z0-9]{4}$/);
    expect(await page.evaluate(h => __MOCK_DB.stores.some(s => s.handle === h), handle)).toBe(true);
  });
});
