const { test, expect } = require('../fixtures/bankFixtures');
const { getCredentials } = require('../test-data/accounts.data');
const { AUTH_NEGATIVE_DATA, LOGIN_ERROR_MESSAGES } = require('../test-data/auth.data');

test.describe('QA Playground Bank — Authentication', () => {
  test('TC-BANK-002: Successful Login with Valid Standard User Credentials', async ({
    loginPage,
    dashboardPage,
    appShell,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Navigate to SecureBank login page and sign in with valid credentials', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
    });

    await test.step('Verify dashboard landing page, welcome heading, Total Net Worth card, and Accounts sidebar link', async () => {
      await dashboardPage.expectLoaded();
      await dashboardPage.expectSummaryCardVisible();
      await expect(appShell.accountsNavLink).toBeVisible();
    });
  });

  test('TC-BANK-003: Login Rejected with Invalid Password', async ({ loginPage }) => {
    const { username } = getCredentials();

    await test.step('Submit valid username with an invalid password', async () => {
      await loginPage.goto();
      await loginPage.login(username, AUTH_NEGATIVE_DATA.invalidPassword);
    });

    await test.step('Verify authentication fails and invalid-credentials error is displayed', async () => {
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.invalidCredentials);
    });
  });

  test('TC-BANK-004: Login Rejected with Non-Existent Username', async ({ loginPage }) => {
    const { password } = getCredentials();

    await test.step('Submit a non-existent username with valid password', async () => {
      await loginPage.goto();
      await loginPage.login(AUTH_NEGATIVE_DATA.nonExistentUsername, password);
    });

    await test.step('Verify authentication fails and user remains on /bank/login', async () => {
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.invalidCredentials);
    });
  });

  test('TC-BANK-005: Login Validation When Username and Password Are Empty', async ({ loginPage }) => {
    const { username, password } = getCredentials();

    await test.step('Open login page', async () => {
      await loginPage.goto();
    });

    await test.step('Submit with both Username and Password blank', async () => {
      await loginPage.login('', '');
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.missingUsername);
    });

    await test.step('Submit with Username populated and Password blank', async () => {
      await loginPage.login(username, '');
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.missingPassword);
    });

    await test.step('Submit with Username blank and Password populated', async () => {
      await loginPage.login('', password);
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.missingUsername);
    });
  });

  test('TC-BANK-006: Login Blocked for Locked User Account (locked_user)', async ({ loginPage }) => {
    const { password } = getCredentials();

    await test.step('Attempt to sign in as locked_user', async () => {
      await loginPage.goto();
      await loginPage.login(AUTH_NEGATIVE_DATA.lockedUsername, password);
    });

    await test.step('Verify login is blocked with suspended/locked account error message', async () => {
      await loginPage.expectError(LOGIN_ERROR_MESSAGES.lockedAccount);
    });
  });
});
