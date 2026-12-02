// Bulk add products: pick many photos → one row per product
// (image · title · description · price · Save). Save is only enabled
// when all four are filled, and a saved product appears on the store.
const { test, expect } = require('@playwright/test');
const { trackErrors, loginAs, waitForApp, SELLER_EMAIL, OTHER_SELLER_EMAIL } = require('../support/helpers');

// A real 1×1 PNG, so the browser can decode and shrink it
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const photo = name => ({ name, mimeType: 'image/png', buffer: PNG });

const rows = page => page.locator('#bulk-list .bulk-row');
const visibleRows = page => page.locator('#bulk-list .bulk-row:not([hidden])');
const count = (page, k) => page.locator('#bulk-n-' + k);

async function openBulk(page, email = SELLER_EMAIL) {
  const errors = trackErrors(page);
  await loginAs(page, email);
  await page.goto('/');
  await waitForApp(page);
  await page.evaluate(() => openStore('meenasbakehouse'));
  await expect(page.locator('#sv-name')).toHaveText("Meena's Bakehouse");
  await page.locator('#sv-bulk-btn').click();
  await expect(page.locator('#bulk-ov')).toBeVisible();
  return errors;
}

async function addPhotos(page, files) {
  await page.locator('#bulk-files').setInputFiles(files);
  await expect(rows(page)).toHaveCount(files.length);
  // Wait for every upload to finish
  await expect(page.locator('#bulk-list .bulk-row.uploading')).toHaveCount(0, { timeout: 20_000 });
}

async function fill(row, { name, desc, price }) {
  if (name !== undefined) await row.locator('.bulk-name').fill(name);
  if (desc !== undefined) await row.locator('.bulk-desc').fill(desc);
  if (price !== undefined) await row.locator('.bulk-price').fill(price);
}

test('only the store owner sees Bulk add', async ({ page }) => {
  await loginAs(page, OTHER_SELLER_EMAIL);
  await page.goto('/');
  await waitForApp(page);
  await page.evaluate(() => openStore('meenasbakehouse'));
  await expect(page.locator('#sv-name')).toHaveText("Meena's Bakehouse");
  await expect(page.locator('#sv-bulk-btn')).toBeHidden();
  await page.evaluate(() => openStore('hotheadz'));
  await expect(page.locator('#sv-bulk-btn')).toBeVisible();
});

test('Save is enabled only when image, title, description and price are all filled', async ({ page }) => {
  const errors = await openBulk(page);
  await addPhotos(page, [photo('Red Velvet Cake.png'), photo('IMG_2041.png'), photo('PXL_20240101.png')]);

  await expect(count(page, 'all')).toHaveText('3');
  await expect(count(page, 'todo')).toHaveText('3');
  // A meaningful file name pre-fills the title; camera names don't
  await expect(rows(page).nth(0).locator('.bulk-name')).toHaveValue('Red Velvet Cake');
  await expect(rows(page).nth(1).locator('.bulk-name')).toHaveValue('');

  const r = rows(page).nth(1);
  const save = r.locator('.bulk-save');
  await expect(save).toBeDisabled();
  await expect(r.locator('.bulk-status')).toHaveText('Missing: title, description, price');

  await fill(r, { name: 'Almond Cookies' });
  await expect(save).toBeDisabled();
  await fill(r, { desc: 'Crunchy, 250g jar' });
  await expect(save).toBeDisabled();
  await fill(r, { price: 'abc' });
  await expect(save).toBeDisabled();
  await expect(r.locator('.bulk-status')).toHaveText('Missing: a valid price');
  await fill(r, { price: '249' });
  await expect(save).toBeEnabled();
  await expect(count(page, 'ready')).toHaveText('1');

  // Clearing a field disables it again
  await fill(r, { name: '' });
  await expect(save).toBeDisabled();
  expect(errors).toEqual([]);
});

test('saving a row puts that product live on the store', async ({ page }) => {
  const errors = await openBulk(page);
  await addPhotos(page, [photo('a.png'), photo('b.png')]);
  const r = rows(page).nth(0);
  await fill(r, { name: 'Pistachio Cake', desc: 'Half kg, fresh pistachios', price: '799' });
  await r.locator('.bulk-save').click();

  await expect(r.locator('.bulk-save')).toHaveText('Saved ✓');
  await expect(r.locator('.bulk-status')).toHaveText('Live on your store');
  await expect(r.locator('.bulk-name')).toBeDisabled();
  await expect(count(page, 'saved')).toHaveText('1');
  await expect(page.locator('#bulk-summary-txt')).toContainText('1 of 2 saved');

  const inDb = await page.evaluate(() => __MOCK_DB.products.find(p => p.name === 'Pistachio Cake'));
  expect(inDb).toMatchObject({ store_handle: 'meenasbakehouse', price: '799', description: 'Half kg, fresh pistachios' });
  expect(inDb.image_url).toBeTruthy();

  await page.locator('.bulk-close').click();
  await expect(page.locator('#bulk-ov')).toBeHidden();
  await expect(page.locator('#sv-prod-grid')).toContainText('Pistachio Cake');
  expect(errors).toEqual([]);
});

test('filters show which products still need details', async ({ page }) => {
  await openBulk(page);
  await addPhotos(page, [photo('1.png'), photo('2.png'), photo('3.png'), photo('4.png')]);
  await fill(rows(page).nth(0), { name: 'A', desc: 'a', price: '10' });
  await fill(rows(page).nth(1), { name: 'B', desc: 'b', price: '20' });
  await rows(page).nth(0).locator('.bulk-save').click();
  await expect(count(page, 'saved')).toHaveText('1');

  await page.locator('.bulk-chip[data-f="todo"]').click();
  await expect(visibleRows(page)).toHaveCount(2);
  await page.locator('.bulk-chip[data-f="ready"]').click();
  await expect(visibleRows(page)).toHaveCount(1);
  await expect(visibleRows(page).locator('.bulk-name')).toHaveValue('B');
  await page.locator('.bulk-chip[data-f="saved"]').click();
  await expect(visibleRows(page)).toHaveCount(1);
  await page.locator('.bulk-chip[data-f="all"]').click();
  await expect(visibleRows(page)).toHaveCount(4);
});

test('"Save all ready" saves every complete row and leaves the rest', async ({ page }) => {
  await openBulk(page);
  await addPhotos(page, [photo('1.png'), photo('2.png'), photo('3.png')]);
  await fill(rows(page).nth(0), { name: 'One', desc: 'x', price: '1' });
  await fill(rows(page).nth(2), { name: 'Three', desc: 'z', price: '3.50' });
  await expect(page.locator('#bulk-saveall')).toHaveText('Save all ready (2)');
  await page.locator('#bulk-saveall').click();
  await expect(count(page, 'saved')).toHaveText('2');
  await expect(count(page, 'todo')).toHaveText('1');
  const names = await page.evaluate(() => __MOCK_DB.products.filter(p => p.store_handle === 'meenasbakehouse').map(p => p.name));
  expect(names).toEqual(expect.arrayContaining(['One', 'Three']));
});

test('unsaved rows survive closing and reloading the page', async ({ page }) => {
  await openBulk(page);
  await addPhotos(page, [photo('1.png'), photo('2.png')]);
  await fill(rows(page).nth(0), { name: 'Half done', price: '50' });
  await page.waitForTimeout(600); // drafts are saved shortly after typing

  await page.reload();
  await waitForApp(page);
  await page.evaluate(() => openStore('meenasbakehouse'));
  await page.locator('#sv-bulk-btn').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).nth(0).locator('.bulk-name')).toHaveValue('Half done');
  await expect(rows(page).nth(0).locator('.bulk-price')).toHaveValue('50');
  await expect(rows(page).nth(0).locator('.bulk-status')).toHaveText('Missing: description');
});

test('removing a row drops it from the list', async ({ page }) => {
  await openBulk(page);
  await addPhotos(page, [photo('1.png'), photo('2.png')]);
  await rows(page).nth(0).locator('.bulk-remove').click();
  await expect(rows(page)).toHaveCount(1);
  await expect(count(page, 'all')).toHaveText('1');
});

test('a failed upload can be retried', async ({ page }) => {
  await openBulk(page);
  await page.evaluate(() => {
    const realFrom = sb.storage.from.bind(sb.storage);
    let failNext = true;
    sb.storage.from = b => {
      const api = realFrom(b);
      const up = api.upload.bind(api);
      api.upload = (...a) => failNext ? (failNext = false, Promise.resolve({ data: null, error: { message: 'network' } })) : up(...a);
      return api;
    };
  });
  await page.locator('#bulk-files').setInputFiles([photo('1.png')]);
  const retry = rows(page).nth(0).locator('.bulk-retry');
  await expect(retry).toBeVisible();
  await expect(rows(page).nth(0).locator('.bulk-status')).toContainText('photo');
  await retry.click();
  await expect(page.locator('#bulk-list .bulk-row.uploading')).toHaveCount(0);
  await fill(rows(page).nth(0), { name: 'N', desc: 'D', price: '5' });
  await expect(rows(page).nth(0).locator('.bulk-save')).toBeEnabled();
});

test('handles 100 photos at once', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = await openBulk(page);
  const files = Array.from({ length: 100 }, (_, i) => photo(`IMG_${1000 + i}.png`));
  await addPhotos(page, files);
  await expect(count(page, 'all')).toHaveText('100');
  await expect(count(page, 'todo')).toHaveText('100');
  await fill(rows(page).nth(99), { name: 'Last one', desc: 'd', price: '99' });
  await rows(page).nth(99).locator('.bulk-save').click();
  await expect(page.locator('#bulk-summary-txt')).toContainText('1 of 100 saved · 99 need details');
  expect(errors).toEqual([]);
});
