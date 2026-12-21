// @ts-check
const { test, expect } = require('@playwright/test');
const { logout } = require('../utils/hooks');

test('logout uses the user menu and returns to the login page', async ({ page }) => {
  await page.route('**/web/index.php/**', async route => {
    const isLogin = new URL(route.request().url()).pathname.endsWith('/auth/login');
    await route.fulfill({
      contentType: 'text/html',
      body: isLogin
        ? '<button>Login</button>'
        : `<button class="oxd-userdropdown-tab" onclick="document.querySelector('a').hidden = false">User</button>
           <a role="menuitem" href="/web/index.php/auth/login" hidden>Logout</a>`,
    });
  });
  await page.goto('http://127.0.0.1:32123/web/index.php/dashboard/index');

  await logout(page);

  await expect(page).toHaveURL(/\/auth\/login$/);
});

test('logout skips pages that are not logged in', async ({ page }) => {
  await logout(page);
  await page.route('**/web/index.php/auth/login', route => route.fulfill({ body: 'Login' }));
  await page.goto('http://127.0.0.1:32123/web/index.php/auth/login');

  await logout(page);

  await expect(page).toHaveURL(/\/auth\/login$/);
});
