// @ts-check
const { expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

const actionSummary = '**/api/v2/dashboard/employees/action-summary';

/** @param {import('@playwright/test').Page} page */
async function logout(page) {
  if (page.url() === 'about:blank' || /\/auth\/login(?:[?#]|$)/.test(page.url())) {
    return;
  }

  await page.locator('.oxd-userdropdown-tab').click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/auth\/login(?:[?#]|$)/);
  await expect(new LoginPage(page).loginButton).toBeVisible();
}

/** @param {import('@playwright/test').Page} page */
async function openDashboard(page) {
  const initialSummary = page.waitForResponse(actionSummary);
  await new LoginPage(page).loginAsAdmin();
  expect((await initialSummary).ok()).toBeTruthy();

  const dashboard = new DashboardPage(page);
  const summary = page.waitForResponse(actionSummary);
  await dashboard.dashboardLink.click();
  const response = await summary;
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(Array.isArray(body.data)).toBe(true);
  await expect(dashboard.myActions).toBeVisible();
  return { dashboard, actions: body.data };
}

module.exports = { actionSummary, logout, openDashboard };
