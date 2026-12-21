// @ts-check

class DashboardPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Dashboard', exact: true });
    this.userName = page.locator('.oxd-userdropdown-name');
    this.adminLink = page.getByRole('navigation', { name: 'Sidepanel' })
      .getByRole('link', { name: 'Admin', exact: true });
    this.dashboardLink = page.getByRole('navigation', { name: 'Sidepanel' })
      .getByRole('link', { name: 'Dashboard', exact: true });
    this.myActions = page.locator('.oxd-sheet.orangehrm-dashboard-widget')
      .filter({ has: page.getByText('My Actions', { exact: true }) });
    this.actionItems = this.myActions.locator('.orangehrm-todo-list-item p');
  }
}

module.exports = { DashboardPage };
