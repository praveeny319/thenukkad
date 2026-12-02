// Admin: "Delete forever" (permanent delete via the admin-purge Edge Function).
// Only items already in a Deleted section can be purged, and the admin must
// type the handle / email to confirm.
const { test, expect } = require('@playwright/test');
const {
  trackErrors, loginAs, waitForApp, openAdmin, ADMIN_EMAIL, SELLER_EMAIL, OTHER_SELLER_EMAIL,
} = require('../support/helpers');

const storeRow = (page, handle) => page.locator(`#adm-stores-list .adm-store-row[data-handle="${handle}"]`);
const userRow = (page, email) => page.locator(`#adm-users-list .adm-user-row[data-email="${email}"]`);

/** Answer confirm() with OK and prompt() with `typed`. */
function answerDialogs(page, typed) {
  page.on('dialog', d => (d.type() === 'prompt' ? d.accept(typed()) : d.accept()));
}

async function adminSetup(page, typed) {
  const errors = trackErrors(page);
  answerDialogs(page, typed);
  await loginAs(page, ADMIN_EMAIL);
  await page.goto('/');
  await waitForApp(page);
  await openAdmin(page);
  return errors;
}

const db = (page, fn, arg) => page.evaluate(fn, arg);

test('a deleted store can be deleted forever (rows and orders gone)', async ({ page }) => {
  let typed = 'meenasbakehouse';
  const errors = await adminSetup(page, () => typed);

  // Live stores have no "Delete forever" button
  await expect(storeRow(page, 'meenasbakehouse').getByRole('button', { name: 'Delete forever' })).toHaveCount(0);

  await storeRow(page, 'meenasbakehouse').getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(storeRow(page, 'meenasbakehouse')).toHaveClass(/adm-deleted-row/);
  await storeRow(page, 'meenasbakehouse').getByRole('button', { name: 'Delete forever' }).click();
  await expect(storeRow(page, 'meenasbakehouse')).toHaveCount(0);

  const left = await db(page, () => ({
    store: __MOCK_DB.stores.some(s => s.handle === 'meenasbakehouse'),
    products: __MOCK_DB.products.filter(p => p.store_handle === 'meenasbakehouse').length,
    orders: __MOCK_DB.orders.filter(o => o.store_handle === 'meenasbakehouse').length,
    audit: __MOCK_DB.admin_actions.map(a => a.action + ':' + a.target),
  }));
  expect(left).toEqual({ store: false, products: 0, orders: 0, audit: ['delete:meenasbakehouse', 'purge:meenasbakehouse'] });
  // The owner account is untouched
  await page.locator('#adm-tab-users').click();
  await expect(userRow(page, SELLER_EMAIL)).not.toHaveClass(/adm-deleted-row/);
  expect(errors).toEqual([]);
});

test('typing the wrong confirmation deletes nothing', async ({ page }) => {
  await adminSetup(page, () => 'wrong');
  await storeRow(page, 'eatfit').getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(storeRow(page, 'eatfit')).toHaveClass(/adm-deleted-row/);
  await storeRow(page, 'eatfit').getByRole('button', { name: 'Delete forever' }).click();
  await expect(page.locator('#toast')).toContainText('nothing was deleted');
  await expect(storeRow(page, 'eatfit')).toHaveCount(1);
});

test('a deleted user can be deleted forever with all their stores; they can no longer log in', async ({ page }) => {
  const errors = await adminSetup(page, () => OTHER_SELLER_EMAIL);
  await page.locator('#adm-tab-users').click();
  await userRow(page, OTHER_SELLER_EMAIL).getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(userRow(page, OTHER_SELLER_EMAIL)).toHaveClass(/adm-deleted-row/);
  await userRow(page, OTHER_SELLER_EMAIL).getByRole('button', { name: 'Delete forever' }).click();
  await expect(userRow(page, OTHER_SELLER_EMAIL)).toHaveCount(0);

  await page.locator('#adm-tab-stores').click();
  for (const h of ['hotheadz', 'eatfit', 'zarajewels']) await expect(storeRow(page, h)).toHaveCount(0);
  await expect(storeRow(page, 'meenasbakehouse')).toHaveCount(1);

  const login = await db(page, e => sb.auth.signInWithPassword({ email: e, password: 'x' }), OTHER_SELLER_EMAIL);
  expect(login.error.message).toBe('Invalid login credentials');
  expect(errors).toEqual([]);
});

test('the server refuses to purge live items or to run for non-admins', async ({ page }) => {
  await adminSetup(page, () => '');
  const live = await db(page, async () => {
    const { error } = await sb.functions.invoke('admin-purge', { body: { type: 'store', target: 'hotheadz' } });
    return (await error.context.json()).error;
  });
  expect(live).toMatch(/Delete the store first/);

  await db(page, () => sb.auth.signOut());
  await db(page, e => sb.auth.signInWithPassword({ email: e, password: 'x' }), SELLER_EMAIL);
  const seller = await db(page, async () => {
    const { error } = await sb.functions.invoke('admin-purge', { body: { type: 'user', target: 'someone@else.local' } });
    return error.context.status;
  });
  expect(seller).toBe(403);
});
