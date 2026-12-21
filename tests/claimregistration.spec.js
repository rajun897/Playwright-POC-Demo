// @ts-check
const { randomUUID } = require('node:crypto');
const { test, expect } = require('@playwright/test');
const { ClaimPage } = require('../pages/ClaimPage');
const { LoginPage } = require('../pages/LoginPage');
const { logout } = require('../utils/hooks');

test.describe.serial('Claim submission and search', () => {
  /** @type {string} */
  let reference;
  /** @type {string} */
  let event;
  /** @type {string} */
  let currency;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).loginAsAdmin();
    await page.getByRole('navigation', { name: 'Sidepanel' })
      .getByRole('link', { name: 'Claim', exact: true }).click();
  });

  test.afterEach(async ({ page }) => {
    await logout(page);
  });

  test('TC007: Admin can submit a claim and capture confirmation', {
    tag: ['@Regression', '@Admin'],
  }, async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    const remarks = `Automation claim ${randomUUID()}`;
    const claim = new ClaimPage(page);
    await claim.openSubmitClaim();
    await expect(page.getByRole('heading', { name: 'Create Claim Request' })).toBeVisible();
    event = await claim.selectFirstOption(/^Event$/);
    currency = await claim.selectFirstOption(/^Currency$/);
    await claim.field(/^Remarks$/).getByRole('textbox').fill(remarks);
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page).toHaveURL(/\/claim\/submitClaim\/id\/\d+(?:[?#]|$)/, { timeout: 30_000 });
    const referenceInput = claim.field(/^Reference Id$/).locator('input');
    await expect(referenceInput).toHaveValue(/\S+/);
    reference = await referenceInput.inputValue();
    await testInfo.attach('claim-reference', { body: reference, contentType: 'text/plain' });
    console.log(`Created claim reference: ${reference}`);

    await page.getByRole('heading', { name: 'Expenses', exact: true }).locator('..')
      .getByRole('button', { name: /Add$/ }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Add Expense', { exact: true })).toBeVisible();
    await claim.selectFirstOption(/^Expense Type$/);
    await dialog.getByPlaceholder('yyyy-dd-mm').fill('2024-01-01');
    await claim.field(/^Amount$/).getByRole('textbox').fill('1.00');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('table').first().locator('.oxd-table-body').getByRole('row').first()).toBeVisible();

    const successMessage = page.locator('.oxd-toast--success');
    await expect(successMessage).toHaveCount(0);
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(successMessage).toContainText('Successfully Saved');
    await testInfo.attach('claim-submission-message', {
      body: await successMessage.innerText(),
      contentType: 'text/plain',
    });
  });

  test('TC008: Submitted claim can be found by reference ID', {
    tag: ['@Regression', '@Admin'],
  }, async ({ page }, testInfo) => {
    expect(reference, 'Run TC007 and TC008 together to search for the newly submitted claim').toBeTruthy();
    await testInfo.attach('claim-reference', { body: reference, contentType: 'text/plain' });
    const claim = new ClaimPage(page);
    await claim.openMyClaims();
    await expect(page.getByRole('heading', { name: 'My Claims', exact: true })).toBeVisible();
    await claim.field(/^Reference Id$/).getByRole('textbox').fill(reference);
    await page.getByRole('listbox').getByRole('option', { name: reference, exact: true }).click();
    const [response] = await Promise.all([
      page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname.endsWith('/api/v2/claim/requests') &&
          url.searchParams.get('referenceId') === reference &&
          url.searchParams.has('limit') &&
          response.request().method() === 'GET';
      }),
      page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
    expect(response.ok()).toBeTruthy();
    const rows = page.locator('.oxd-table-body').getByRole('row');
    await expect(rows).toHaveCount(1);
    const row = rows.filter({ has: page.getByRole('cell', { name: reference, exact: true }) });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell', { name: event, exact: true })).toBeVisible();
    await expect(row.getByRole('cell', { name: currency, exact: true })).toBeVisible();
    await expect(row.getByRole('cell', { name: 'Submitted', exact: true })).toBeVisible();
    await testInfo.attach('submitted-claim', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
