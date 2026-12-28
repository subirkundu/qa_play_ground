const { test } = require('../fixtures/bankFixtures');

const {
  getCredentials,
  CHECKING_ACCOUNT_DATA,
  CREDIT_ACCOUNT_DATA,
  DECIMAL_SAVINGS_ACCOUNT_DATA,
  CANCEL_DRAFT_DATA,
} = require('../test-data/accounts.data');

test.describe('QA Playground Bank — Account Creation', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, appShell, accountsPage }) => {
    const { username, password } = getCredentials();
    await loginPage.goto();
    await loginPage.login(username, password);
    await dashboardPage.expectLoaded();
    await appShell.goToAccounts();
    await accountsPage.expectLoaded();
  });

  test(`${CHECKING_ACCOUNT_DATA.tcId}: Create New Checking Account with Valid Details`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    await test.step('Open Add New Account modal and create Checking account', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.createAccount({
        name: CHECKING_ACCOUNT_DATA.name,
        type: CHECKING_ACCOUNT_DATA.type,
        startingBalance: CHECKING_ACCOUNT_DATA.startingBalance,
        acceptTerms: CHECKING_ACCOUNT_DATA.acceptTerms,
      });
    });

    await test.step('Verify Checking account row displays formatted balance and Active status', async () => {
      await accountsPage.expectAccountDetails({
        name: CHECKING_ACCOUNT_DATA.name,
        type: CHECKING_ACCOUNT_DATA.type,
        expectedBalance: CHECKING_ACCOUNT_DATA.expectedBalance,
        expectedStatus: CHECKING_ACCOUNT_DATA.expectedStatus,
      });
    });
  });

  test(`${CREDIT_ACCOUNT_DATA.tcId}: Create New Credit Account with Valid Details`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    await test.step('Open Add New Account modal and create Credit account', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.createAccount({
        name: CREDIT_ACCOUNT_DATA.name,
        type: CREDIT_ACCOUNT_DATA.type,
        startingBalance: CREDIT_ACCOUNT_DATA.startingBalance,
        acceptTerms: CREDIT_ACCOUNT_DATA.acceptTerms,
      });
    });

    await test.step('Verify Credit account row displays formatted balance and Active status', async () => {
      await accountsPage.expectAccountDetails({
        name: CREDIT_ACCOUNT_DATA.name,
        type: CREDIT_ACCOUNT_DATA.type,
        expectedBalance: CREDIT_ACCOUNT_DATA.expectedBalance,
        expectedStatus: CREDIT_ACCOUNT_DATA.expectedStatus,
      });
    });
  });

  test(`${CANCEL_DRAFT_DATA.tcId}: Cancel Add New Account Modal Without Creating an Account`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    const initialRowCount = await accountsPage.getAccountRowCount();

    await test.step('Fill draft account details and dismiss modal via Cancel button', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.fillForm(CANCEL_DRAFT_DATA.firstDraft);
      await addAccountModal.cancel();
    });

    await test.step('Verify no account was created after Cancel', async () => {
      await accountsPage.expectAccountRowCount(initialRowCount);
      await accountsPage.expectAccountNotPresent(CANCEL_DRAFT_DATA.firstDraft.name);
    });

    await test.step('Reopen modal, verify unsaved input was cleared, enter new draft, and dismiss via Close (X)', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.expectOpen();
      await addAccountModal.expectEmptyForm();
      await addAccountModal.fillAccountName(CANCEL_DRAFT_DATA.secondDraft.name);
      await addAccountModal.close();
    });

    await test.step('Verify neither draft account exists and table row count remains unchanged', async () => {
      await accountsPage.expectAccountRowCount(initialRowCount);
      await accountsPage.expectAccountNotPresent(CANCEL_DRAFT_DATA.firstDraft.name);
      await accountsPage.expectAccountNotPresent(CANCEL_DRAFT_DATA.secondDraft.name);
    });
  });

  test(`${DECIMAL_SAVINGS_ACCOUNT_DATA.tcId}: Currency Formatting for Decimal Starting Balance`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    await test.step('Create a Savings account with decimal starting balance 1234.56', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.createAccount({
        name: DECIMAL_SAVINGS_ACCOUNT_DATA.name,
        type: DECIMAL_SAVINGS_ACCOUNT_DATA.type,
        startingBalance: DECIMAL_SAVINGS_ACCOUNT_DATA.startingBalance,
        acceptTerms: DECIMAL_SAVINGS_ACCOUNT_DATA.acceptTerms,
      });
    });

    await test.step('Verify balance is formatted as $1,234.56 with currency symbol, comma, and two decimals', async () => {
      await accountsPage.expectAccountDetails({
        name: DECIMAL_SAVINGS_ACCOUNT_DATA.name,
        type: DECIMAL_SAVINGS_ACCOUNT_DATA.type,
        expectedBalance: DECIMAL_SAVINGS_ACCOUNT_DATA.expectedBalance,
        expectedStatus: DECIMAL_SAVINGS_ACCOUNT_DATA.expectedStatus,
      });
    });
  });
});
