# OrangeHRM login tests

For an explanation of the framework structure and test execution flow, see
[the Playwright Framework Guide](./FRAMEWORK_GUIDE.md).

The local `.env` file contains the account usernames and passwords and is
ignored by Git. For a new checkout, copy `.env.example` to `.env` and fill in
the passwords. Existing environment variables take precedence over `.env`.
Run the tests with:

```powershell
npx playwright test login.spec.js
```

To create and search for an enabled ESS user, set `NEW_USER_PASSWORD` in `.env`
and run:

```powershell
npx playwright test create-user.spec.js --project=chromium
```

Each run selects an existing employee and creates a uniquely named user that is
left in the shared demo. The username and success message are attached to the
test report. Running multiple browser projects or retries creates additional users.

To check My Actions and capture the displayed Review Status values, run:

```powershell
npx playwright test dashboard-actions.spec.js --project=chromium
```

The test reports when there are no pending actions or no performance review
actions. The empty-actions case is also tested with a mocked dashboard response.
Captured statuses cover the review rows displayed on the first results page.

To submit a claim and verify it appears in My Claims, run:

```powershell
npx playwright test claimregistration.spec.js --project=chromium
```

The two serial tests submit a claim and then search for its reference ID; run
them together. Each run creates a claim with a 1.00 expense and leaves it
submitted in the configured deployment. The reference ID, submission message,
and search screenshot are attached to the report. Browser projects and retries
each create additional claims.

`LoginPage.loginAsAdmin()` handles the shared admin login flow. The helper in
`utils/hooks.js`, `openDashboard`, uses it and also loads and validates the
dashboard action summary for dashboard tests.
The shared `logout` helper runs after each test and signs out authenticated
users, including when a test fails; it skips pages that never logged in.

The tests default to the public OrangeHRM demo. To use another deployment, set
`BASE_URL` in `.env` or the environment to its origin. The demo is shared and its
accounts and display names can change or be reset. The admin test expects the
display name to contain `Test Study`, ignoring case.

Run a tagged subset with Playwright's `--grep`, for example:

```powershell
npx playwright test login.spec.js --grep '@Smoke'
npx playwright test login.spec.js --grep '@Regression'
npx playwright test login.spec.js --grep '@Admin'
npx playwright test login.spec.js --grep '@Non-Admin'
```
