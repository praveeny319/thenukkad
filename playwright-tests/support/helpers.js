// Shared helpers for the Nukkad tests.
const { expect } = require('@playwright/test');

// Same obfuscation as src/app.js, so the address isn't spelled out here.
const ADMIN_EMAIL = Buffer.from('eTMxOXByYXZlZW5AZ21haWwuY29t', 'base64').toString();
const SELLER_EMAIL = 'demo@nukkad.local';      // owns meenasbakehouse
const OTHER_SELLER_EMAIL = 'someone@else.local'; // owns hotheadz, eatfit, zarajewels

/**
 * Collects uncaught page errors and console.error calls so a test can
 * assert the app ran cleanly. Call before page.goto().
 */
function trackErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push('console.error: ' + m.text());
  });
  return errors;
}

/** Start the page already logged in (skips the login form). */
async function loginAs(page, email) {
  await page.addInitScript(e => {
    if (!sessionStorage.getItem('__mock_login_done')) {
      localStorage.setItem('nukkad_mock_session', JSON.stringify({ user: { id: 'u-' + e, email: e, user_metadata: {} } }));
      sessionStorage.setItem('__mock_login_done', '1');
    }
  }, email);
}

/** Wait until the app has booted (fragments + app.js loaded, market rendered). */
async function waitForApp(page) {
  await page.waitForFunction(() => typeof window.showPg === 'function' && typeof window.loadStores === 'function');
  await expect(page.locator('#pg-home.on, #pg-market.on, #pg-store.on, #pg-admin.on, #pg-profile.on').first()).toBeVisible();
}

/** Open the admin panel the same way the app does. */
async function openAdmin(page) {
  await page.evaluate(() => { showPg('admin'); loadAdminData({ reset: true }); });
  await expect(page.locator('#adm-stores-list .adm-store-row').first()).toBeVisible();
}

/** Auto-accept confirm() dialogs (admin actions ask for confirmation). */
function acceptDialogs(page) {
  page.on('dialog', d => d.accept());
}

module.exports = { ADMIN_EMAIL, SELLER_EMAIL, OTHER_SELLER_EMAIL, trackErrors, loginAs, waitForApp, openAdmin, acceptDialogs };
