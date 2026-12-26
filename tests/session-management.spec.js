const { test, expect } = require('../fixtures/bankFixtures');
const { getCredentials } = require('../test-data/accounts.data');
const { PROTECTED_ROUTES } = require('../test-data/auth.data');

test.describe('QA Playground Bank — Session Management', () => {
  test('TC-BANK-022: Successful Logout from Accounts Page Redirects to Login', async ({
    loginPage,
    dashboardPage,
    appShell,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Sign in and navigate to /bank/accounts', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
    });

    await test.step('Click Logout and verify immediate redirection to /bank/login', async () => {
      await appShell.logout();
      await loginPage.expectLoaded();
    });
  });

  test('TC-BANK-023: Protected Routes Cannot Be Accessed After Logout', async ({
    page,
    loginPage,
    dashboardPage,
    appShell,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Sign in, view /bank/accounts, and log out', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await expect(accountsPage.getAccountRow('Everyday Checking')).toBeVisible();

      await appShell.logout();
      await loginPage.expectLoaded();
    });

    await test.step('Verify browser Back navigation cannot restore protected /bank/accounts view', async () => {
      await page.goBack();
      await loginPage.expectLoaded();
      await expect(accountsPage.heading).toBeHidden();
      await expect(page.getByText('Everyday Checking')).toBeHidden();
    });

    await test.step('Verify direct navigation to /bank/accounts after logout redirects to /bank/login', async () => {
      await page.goto(PROTECTED_ROUTES.accounts);
      await loginPage.expectLoaded();
      await expect(page.getByText('Everyday Checking')).toBeHidden();
    });

    await test.step('Verify direct navigation to /bank/dashboard after logout redirects to /bank/login', async () => {
      await page.goto(PROTECTED_ROUTES.dashboard);
      await loginPage.expectLoaded();
    });
  });

  test('TC-BANK-024: Unauthenticated Direct Navigation to Protected Routes Redirects to Login', async ({
    page,
    loginPage,
    accountsPage,
    dashboardPage,
  }) => {
    await test.step('Navigate directly to /bank/accounts in a fresh unauthenticated session', async () => {
      await page.goto(PROTECTED_ROUTES.accounts);
      await loginPage.expectLoaded();
      await expect(accountsPage.heading).toBeHidden();
    });

    await test.step('Navigate directly to /bank/dashboard in a fresh unauthenticated session', async () => {
      await page.goto(PROTECTED_ROUTES.dashboard);
      await loginPage.expectLoaded();
      await expect(dashboardPage.welcomeHeading).toBeHidden();
    });
  });
});
