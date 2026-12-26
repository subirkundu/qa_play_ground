const { test } = require('../fixtures/bankFixtures');
const { getCredentials, ACCOUNT_VALIDATION_DATA } = require('../test-data/accounts.data');

test.describe('QA Playground Bank — Account Creation Validation', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, appShell, accountsPage }) => {
    const { username, password } = getCredentials();
    await loginPage.goto();
    await loginPage.login(username, password);
    await dashboardPage.expectLoaded();
    await appShell.goToAccounts();
    await accountsPage.expectLoaded();
  });

  test(`${ACCOUNT_VALIDATION_DATA.uncheckedTerms.tcId}: Prevent Account Creation When Terms and Conditions Checkbox Is Unchecked`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    const data = ACCOUNT_VALIDATION_DATA.uncheckedTerms;
    const initialRowCount = await accountsPage.getAccountRowCount();

    await test.step('Fill account fields while leaving Terms and Conditions unchecked and click Add Account', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.fillForm({
        name: data.name,
        type: data.type,
        startingBalance: data.startingBalance,
        acceptTerms: data.acceptTerms,
      });
      await addAccountModal.clickSubmit();
    });

    await test.step('Verify modal stays open with validation message and no account row is added', async () => {
      await addAccountModal.expectOpen();
      await addAccountModal.expectValidationError(data.expectedError);
      await accountsPage.expectAccountRowCount(initialRowCount);
      await accountsPage.expectAccountNotPresent(data.name);
    });
  });

  test(`${ACCOUNT_VALIDATION_DATA.blankOrWhitespaceName.tcId}: Prevent Account Creation When Account Name Is Blank or Whitespace`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    const data = ACCOUNT_VALIDATION_DATA.blankOrWhitespaceName;
    const initialRowCount = await accountsPage.getAccountRowCount();

    await test.step('Submit form with blank Account Name and verify validation blocks submission', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.fillForm({
        name: data.blankName,
        type: data.type,
        startingBalance: data.startingBalance,
        acceptTerms: data.acceptTerms,
      });
      await addAccountModal.clickSubmit();

      await addAccountModal.expectOpen();
      await addAccountModal.expectValidationError(data.expectedError);
      await accountsPage.expectAccountRowCount(initialRowCount);
    });

    await test.step('Submit form with whitespace-only Account Name and verify validation blocks submission', async () => {
      await addAccountModal.fillAccountName(data.whitespaceName);
      await addAccountModal.clickSubmit();

      await addAccountModal.expectOpen();
      await addAccountModal.expectValidationError(data.expectedError);
      await accountsPage.expectAccountRowCount(initialRowCount);
    });
  });

  test(`${ACCOUNT_VALIDATION_DATA.missingAccountType.tcId}: Prevent Account Creation When Account Type Is Not Selected`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    const data = ACCOUNT_VALIDATION_DATA.missingAccountType;
    const initialRowCount = await accountsPage.getAccountRowCount();

    await test.step('Fill Account Name, Balance, and accept terms without selecting Account Type', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.fillForm({
        name: data.name,
        startingBalance: data.startingBalance,
        acceptTerms: data.acceptTerms,
      });
      await addAccountModal.clickSubmit();
    });

    await test.step('Verify modal stays open with Account Type validation error and no row is added', async () => {
      await addAccountModal.expectOpen();
      await addAccountModal.expectValidationError(data.expectedError);
      await accountsPage.expectAccountRowCount(initialRowCount);
      await accountsPage.expectAccountNotPresent(data.name);
    });
  });

  test(`${ACCOUNT_VALIDATION_DATA.negativeBalance.tcId}: Prevent Account Creation with Negative Starting Balance`, async ({
    accountsPage,
    addAccountModal,
  }) => {
    test.fail(
      true,
      'Live app defect (TC-BANK-016): Add New Account modal accepts negative Starting Balance (-500) for Savings accounts — modal closes and creates an Overdrawn row (-$500.00) instead of blocking submission with a validation error.'
    );

    const data = ACCOUNT_VALIDATION_DATA.negativeBalance;
    const initialRowCount = await accountsPage.getAccountRowCount();

    await test.step('Enter negative Starting Balance (-500) for a Savings account and click Add Account', async () => {
      await accountsPage.openAddAccountModal();
      await addAccountModal.fillForm({
        name: data.name,
        type: data.type,
        startingBalance: data.startingBalance,
        acceptTerms: data.acceptTerms,
      });
      await addAccountModal.clickSubmit();
    });

    await test.step('Verify submission is rejected, modal stays open with validation error, and account is not created', async () => {
      await addAccountModal.expectOpen();
      await addAccountModal.expectValidationError();
      await accountsPage.expectAccountRowCount(initialRowCount);
      await accountsPage.expectAccountNotPresent(data.name);
    });
  });
});
