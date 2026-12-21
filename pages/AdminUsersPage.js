// @ts-check

class AdminUsersPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.form = page.locator('form');
    this.successMessage = page.locator('.oxd-toast--success');
  }

  /** @param {RegExp} name */
  field(name) {
    return this.form.locator('.oxd-input-group').filter({
      has: this.page.locator('label').filter({ hasText: name }),
    });
  }

  async openAddUser() {
    await this.page.getByRole('button', { name: 'Add' }).click();
  }

  /** @param {string} username @param {string} password */
  async fillNewUser(username, password) {
    await this.field(/^User Role/).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: 'ESS', exact: true }).click();

    await this.page.getByPlaceholder('Type for hints...').fill('a');
    const employee = this.page.getByRole('listbox').getByRole('option')
      .filter({ hasNotText: /^(Searching|No Records Found)/ }).first();
    const employeeName = (await employee.innerText()).trim();
    await employee.click();

    await this.field(/^Status/).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: 'Enabled', exact: true }).click();
    await this.field(/^Username/).locator('input').fill(username);
    await this.field(/^Password/).locator('input').fill(password);
    await this.field(/^Confirm Password/).locator('input').fill(password);
    return employeeName;
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
  }

  /** @param {string} username */
  async search(username) {
    await this.field(/^Username/).locator('input').fill(username);
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname.endsWith('/api/v2/admin/users') &&
          url.searchParams.get('username') === username &&
          response.request().method() === 'GET';
      }),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
    if (!response.ok()) {
      throw new Error(`User search failed with HTTP ${response.status()}`);
    }
  }

  /** @param {string} username */
  userRow(username) {
    return this.page.locator('.oxd-table-body').getByRole('row').filter({
      has: this.page.getByRole('cell', { name: username, exact: true }),
    });
  }
}

module.exports = { AdminUsersPage };
