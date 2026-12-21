// @ts-check

/** @param {string} variable */
function requiredCredential(variable) {
  const value = process.env[variable];
  if (!value) {
    throw new Error(`Set ${variable} in .env or the environment before running this test`);
  }
  return value;
}

class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/web/index.php/auth/login');
  }

  /** @param {string} username @param {string} password */
  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async loginAsAdmin() {
    await this.goto();
    await this.login(requiredCredential('ADMIN_USERNAME'), requiredCredential('ADMIN_PASSWORD'));
    await this.page.waitForURL(/\/dashboard\/index(?:[?#]|$)/);
    await this.page.getByRole('heading', { name: 'Dashboard' }).waitFor({ state: 'visible' });
  }
}

module.exports = { LoginPage, requiredCredential };
