// @ts-check
const { randomUUID } = require('node:crypto');
const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../pages/DashboardPage');
const { AdminUsersPage } = require('../pages/AdminUsersPage');
const { LoginPage } = require('../pages/LoginPage');
const { logout } = require('../utils/hooks');

test.afterEach(async ({ page }) => {
  await logout(page);
});

test('TC004: Admin can create and search for an ESS user', {
  tag: ['@Regression', '@Admin'],
}, async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const { NEW_USER_PASSWORD } = process.env;
  if (!NEW_USER_PASSWORD) {
    throw new Error('Set NEW_USER_PASSWORD in .env or the environment');
  }

  const username = `test_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
  await testInfo.attach('created-username', { body: username, contentType: 'text/plain' });
  console.log(`New username: ${username}`);

  await new LoginPage(page).loginAsAdmin();
  const dashboard = new DashboardPage(page);
  await dashboard.adminLink.click();

  const admin = new AdminUsersPage(page);
  await admin.openAddUser();
  const employeeName = await admin.fillNewUser(username, NEW_USER_PASSWORD);
  await admin.save();

  await expect(admin.successMessage).toContainText('Successfully Saved');
  await testInfo.attach('success-message', {
    body: await admin.successMessage.innerText(),
    contentType: 'text/plain',
  });
  await testInfo.attach('User creation successful', {
  body: await admin.successMessage.screenshot(),
  contentType: 'image/png',
  });

  await expect(page).toHaveURL(/\/admin\/viewSystemUsers(?:[?#]|$)/);
  await expect(page.locator('.oxd-table-body').getByRole('row').first()).toBeVisible();
  await admin.search(username);
  await expect(page.locator('.oxd-table-body').getByRole('row')).toHaveCount(1);
  const row = admin.userRow(username);
  await expect(row).toHaveCount(1);
  await expect(row.getByRole('cell', { name: 'ESS', exact: true })).toBeVisible();
  const expectedNames = employeeName.split(/\s+/);
  const displayedNames = (await row.getByRole('cell').nth(3).innerText()).trim().split(/\s+/);
  expect(displayedNames[0]).toBe(expectedNames[0]);
  expect(displayedNames[displayedNames.length - 1]).toBe(expectedNames[expectedNames.length - 1]);
  await expect(row.getByRole('cell', { name: 'Enabled', exact: true })).toBeVisible();
  await testInfo.attach('User search successful', {
  body: await page.screenshot({ fullPage: true }),
  contentType: 'image/png',
  });
});
