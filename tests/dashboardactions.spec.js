// @ts-check
const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../pages/DashboardPage');
const { actionSummary, logout, openDashboard } = require('../utils/hooks');

test.afterEach(async ({ page }) => {
  await logout(page);
});

test('TC005: Dashboard review actions show review statuses', {
  tag: ['@Regression', '@Admin'],
}, async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const { dashboard, actions } = await openDashboard(page);
  if (actions.length === 0) {
    await expect(dashboard.myActions.getByText('No Pending Actions to Perform')).toBeVisible();
    await testInfo.attach('my-actions', { body: 'No pending actions assigned.', contentType: 'text/plain' });
    await testInfo.attach('my-actions-empty-screenshot', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    return;
  }

  await expect(dashboard.actionItems.first()).toBeVisible();
  const actionTexts = await dashboard.actionItems.allInnerTexts();
  await testInfo.attach('my-actions', { body: actionTexts.join('\n'), contentType: 'text/plain' });
  await testInfo.attach('my-actions-list-screenshot', {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  const reviewActions = actionTexts.filter(text =>
    /Pending Self Review|Performance Review to Evaluate/i.test(text));
  if (reviewActions.length === 0) {
    await testInfo.attach('review-statuses', {
      body: 'No performance review actions assigned.',
      contentType: 'text/plain',
    });
    await testInfo.attach('review-statuses-empty-screenshot', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    return;
  }

  for (const [index, action] of reviewActions.entries()) {
    if (index > 0) {
      const summary = page.waitForResponse(actionSummary);
      await dashboard.dashboardLink.click();
      expect((await summary).ok()).toBeTruthy();
    }

    await dashboard.actionItems.filter({ hasText: action }).click();
    await expect(page).toHaveURL(/\/performance\/(?:myPerformanceReview|searchEvaluatePerformanceReview)(?:[?#]|$)/);
    await expect(page.getByRole('heading', { name: 'Performance', exact: true })).toBeVisible();
    const table = page.getByRole('table');
    const headers = table.getByRole('columnheader');
    await expect(headers.filter({ hasText: /^Review Status/ })).toHaveCount(1);
    const headerTexts = await headers.allInnerTexts();
    const statusIndex = headerTexts.findIndex(text => /^Review Status\b/.test(text.trim()));
    expect(statusIndex).toBeGreaterThanOrEqual(0);

    const rows = table.locator('.oxd-table-body').getByRole('row');
    await expect(rows.first()).toBeVisible();
    const statuses = [];
    for (let row = 0; row < await rows.count(); row++) {
      const status = (await rows.nth(row).getByRole('cell').nth(statusIndex).innerText()).trim();
      expect(status).not.toBe('');
      statuses.push(status);
    }
    await testInfo.attach(`review-statuses-${index + 1}`, {
      body: `${action}\n${statuses.join('\n')}`,
      contentType: 'text/plain',
    });
    await testInfo.attach(`review-statuses-${index + 1}-screenshot`, {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    console.log(`${action}: ${statuses.join(', ')}`);
  }
});
