const { test } = require('../fixtures/bankFixtures');
const { getCredentials, SAVINGS_ACCOUNT_DATA } = require('../test-data/accounts.data');

test.describe('QA Playground Bank — Login & Savings Account Creation', () => {
  test(`${SAVINGS_ACCOUNT_DATA.tcId} (${SAVINGS_ACCOUNT_DATA.flowId}): Complete E2E Login, Create Savings Account (Mr. Kundu), Verify Balance, and Logout`, async ({
    loginPage,
    dashboardPage,
    accountsPage,
    addAccountModal,
    appShell,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Sign in to SecureBank', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
    });

    await test.step('Navigate to Accounts via sidebar', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
    });

    await test.step('Create a new Savings account via Add New Account modal', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.createAccount({
        name: SAVINGS_ACCOUNT_DATA.name,
        type: SAVINGS_ACCOUNT_DATA.type,
        startingBalance: SAVINGS_ACCOUNT_DATA.startingBalance,
        acceptTerms: SAVINGS_ACCOUNT_DATA.acceptTerms,
      });
    });

    await test.step('Verify newly created Savings account row details', async () => {
      await accountsPage.expectAccountDetails({
        name: SAVINGS_ACCOUNT_DATA.name,
        type: SAVINGS_ACCOUNT_DATA.type,
        expectedBalance: SAVINGS_ACCOUNT_DATA.expectedBalance,
        expectedStatus: SAVINGS_ACCOUNT_DATA.expectedStatus,
      });
    });

    await test.step('Log out and verify redirection to login page', async () => {
      await appShell.logout();
      await loginPage.expectLoaded();
    });
  });
});
