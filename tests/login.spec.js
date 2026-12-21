// @ts-check
const { test, expect } = require('@playwright/test');
const { LoginPage, requiredCredential } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { logout } = require('../utils/hooks');

test.afterEach(async ({ page }) => {
  await logout(page);
});

test('TC001: Login page title includes OrangeHRM', { tag: ['@Regression', '@Smoke', '@Admin', '@Non-Admin'] }, async ({ page }) => {
  await new LoginPage(page).goto();
  await expect(page).toHaveTitle(/OrangeHRM/i);
});

test('TC002: Admin can log in', { tag: ['@Regression', '@Smoke', '@Admin'] }, async ({ page }, testInfo) => {
  await new LoginPage(page).loginAsAdmin();

  const dashboard = new DashboardPage(page);
  await expect(page).toHaveURL(/\/dashboard\/index(?:[?#]|$)/);
  await expect(dashboard.heading).toBeVisible();
  //await expect(dashboard.userName).toHaveText('manda Test study item');
  //await expect(dashboard.userName).toContainText(/test study/);
  await expect(dashboard.adminLink).toBeVisible();
  await testInfo.attach('Admin dashboard after login', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
});

test('TC003: Non-admin can log in', { tag: ['@Regression', '@Smoke', '@Non-Admin'] }, async ({ page }, testInfo) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(requiredCredential('NON_ADMIN_USERNAME'), requiredCredential('NON_ADMIN_PASSWORD'));

  const dashboard = new DashboardPage(page);
  await expect(page).toHaveURL(/\/dashboard\/index(?:[?#]|$)/);
  await expect(dashboard.heading).toBeVisible();
  //await expect(dashboard.userName).toHaveText('manda Test study item');
  await expect(dashboard.adminLink).toHaveCount(0);
  await testInfo.attach('Non-admin dashboard after login', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
});

test('TC004: Invalid credentials are rejected', { tag: ['@Regression', '@Admin', '@Non-Admin'] }, async ({ page }, testInfo) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('invalid-user', 'invalid-password');

  await expect(loginPage.error).toHaveText('Invalid credentials');
  await expect(page).toHaveURL(/\/auth\/login(?:[?#]|$)/);
  await testInfo.attach('Invalid credentials error', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
  
});
