// @ts-check

class ClaimPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.topbar = page.getByRole('navigation', { name: 'Topbar Menu' });
  }

  /** @param {RegExp} name */
  field(name) {
    return this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label').filter({ hasText: name }),
    });
  }

  /** @param {RegExp} name */
  async selectFirstOption(name) {
    await this.field(name).locator('.oxd-select-text').click();
    const option = this.page.getByRole('listbox').getByRole('option')
      .filter({ hasNotText: /^(-- Select --|No Records Found|Searching.*)$/ }).first();
    const value = (await option.innerText()).trim();
    await option.click();
    return value;
  }

  async openSubmitClaim() {
    await this.topbar.getByRole('link', { name: 'Submit Claim', exact: true }).click();
  }

  async openMyClaims() {
    await this.topbar.getByRole('link', { name: 'My Claims', exact: true }).click();
  }
}

module.exports = { ClaimPage };
