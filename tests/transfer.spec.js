const { test, expect } = require('../fixtures/bankFixtures');
const { getCredentials } = require('../test-data/accounts.data');
const {
  SEEDED_ACCOUNTS,
  IMMEDIATE_TRANSFER_DATA,
  SCHEDULED_TRANSFER_DATA,
  CANCEL_REVIEW_TRANSFER_DATA,
  TRANSFER_VALIDATION_DATA,
  TRANSFER_ERROR_MESSAGES,
  FROZEN_USER_TRANSFER_DATA,
} = require('../test-data/transfer.data');

test.describe('QA Playground Bank — Transfer Money (Standard User)', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, appShell, transferPage }) => {
    const { username, password } = getCredentials();
    await loginPage.goto();
    await loginPage.login(username, password);
    await dashboardPage.expectLoaded();
    await appShell.goToTransfer();
    await transferPage.expectLoaded();
  });

  test(`${IMMEDIATE_TRANSFER_DATA.tcId}: Immediate Transfer Between Checking and Savings Updates Account Balances`, async ({
    transferPage,
    appShell,
    accountsPage,
  }) => {
    const data = IMMEDIATE_TRANSFER_DATA;

    await test.step('Verify To Account starts disabled and selects only non-source accounts after From Account is chosen', async () => {
      await expect(transferPage.toAccountSelect).toBeDisabled();
      await transferPage.selectFromAccount(data.fromAccount);
      await expect(transferPage.availableBalance).toHaveText(SEEDED_ACCOUNTS.checking.initialBalance);
      await transferPage.expectToAccountExcludes(data.fromAccount);
    });

    await test.step('Complete immediate transfer form with amount and memo, then review details', async () => {
      await transferPage.fillTransferForm({
        toAccount: data.toAccount,
        amount: data.amount,
        memo: data.memo,
        dateType: 'today',
      });
      await transferPage.openReviewDialog();
      await transferPage.expectReviewSummary({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
        memo: data.memo,
      });
    });

    await test.step('Confirm transfer and verify confirmation page displays reference ID and transfer summary', async () => {
      await transferPage.confirmTransfer();
      await transferPage.expectConfirmationDetails({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
        expectedDate: data.expectedDatePattern,
        memo: data.memo,
      });
      await expect(transferPage.backToDashboardButton).toBeVisible();
      await expect(transferPage.anotherTransferButton).toBeVisible();
    });

    await test.step('Navigate to Accounts and verify source and destination balances are updated accurately', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.checking.name,
        type: SEEDED_ACCOUNTS.checking.type,
        expectedBalance: data.updatedBalances.checking,
        expectedStatus: SEEDED_ACCOUNTS.checking.status,
      });
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.savings.name,
        type: SEEDED_ACCOUNTS.savings.type,
        expectedBalance: data.updatedBalances.savings,
        expectedStatus: SEEDED_ACCOUNTS.savings.status,
      });
    });
  });

  test(`${SCHEDULED_TRANSFER_DATA.tcId}: Schedule Future-Dated Transfer Between Savings and Checking`, async ({
    transferPage,
  }) => {
    const data = SCHEDULED_TRANSFER_DATA;

    await test.step('Fill transfer form with Schedule for later and a future date', async () => {
      await transferPage.fillTransferForm({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        amount: data.amount,
        dateType: 'scheduled',
        scheduledDate: data.scheduledDateIso,
      });
      await expect(transferPage.availableBalance).toHaveText(SEEDED_ACCOUNTS.savings.initialBalance);
    });

    await test.step('Review scheduled transfer details in confirmation modal and confirm', async () => {
      await transferPage.openReviewDialog();
      await transferPage.expectReviewSummary({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
        expectedDate: data.scheduledDateIso,
      });
      await transferPage.confirmTransfer();
    });

    await test.step('Verify confirmation page shows formatted scheduled date and Make Another Transfer returns to /bank/transfer', async () => {
      await transferPage.expectConfirmationDetails({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
        expectedDate: data.expectedConfirmationDate,
      });
      await transferPage.startAnotherTransfer();
    });
  });

  test(`${CANCEL_REVIEW_TRANSFER_DATA.tcId}: Dismissing Review Dialog Preserves Form Inputs and Cancelling Transfer Leaves Balances Unchanged`, async ({
    transferPage,
    dashboardPage,
    appShell,
    accountsPage,
  }) => {
    const data = CANCEL_REVIEW_TRANSFER_DATA;

    await test.step('Fill transfer form and open Confirm Transfer review dialog', async () => {
      await transferPage.fillTransferForm({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        amount: data.amount,
        memo: data.memo,
      });
      await transferPage.openReviewDialog();
      await transferPage.expectReviewSummary({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
        memo: data.memo,
      });
    });

    await test.step('Cancel inside review dialog and verify form values remain intact for editing', async () => {
      await transferPage.cancelReviewDialog();
      await transferPage.expectLoaded();
      await expect(transferPage.amountInput).toHaveValue(data.amount);
      await expect(transferPage.memoInput).toHaveValue(data.memo);
    });

    await test.step('Cancel the transfer form, return to Dashboard, and verify account balances are unchanged', async () => {
      await transferPage.cancelTransfer();
      await dashboardPage.expectLoaded();

      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.checking.name,
        type: SEEDED_ACCOUNTS.checking.type,
        expectedBalance: SEEDED_ACCOUNTS.checking.initialBalance,
        expectedStatus: SEEDED_ACCOUNTS.checking.status,
      });
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.savings.name,
        type: SEEDED_ACCOUNTS.savings.type,
        expectedBalance: SEEDED_ACCOUNTS.savings.initialBalance,
        expectedStatus: SEEDED_ACCOUNTS.savings.status,
      });
    });
  });

  test(`${TRANSFER_VALIDATION_DATA.missingAccounts.tcId}: Validation Blocks Transfer When Required From or To Account Is Missing`, async ({
    transferPage,
  }) => {
    const data = TRANSFER_VALIDATION_DATA.missingAccounts;

    await test.step('Submit empty transfer form and verify From Account validation error', async () => {
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.missingFromAccount);
      await transferPage.expectReviewDialogHidden();
    });

    await test.step('Select From Account only and verify To Account validation error', async () => {
      await transferPage.selectFromAccount(data.fromAccount);
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.missingToAccount);
      await transferPage.expectReviewDialogHidden();
    });
  });

  test(`${TRANSFER_VALIDATION_DATA.invalidAmounts.tcId}: Validation Blocks Transfer for Empty, Zero, and Negative Amounts`, async ({
    transferPage,
  }) => {
    const data = TRANSFER_VALIDATION_DATA.invalidAmounts;

    await test.step('Select valid From and To accounts and submit with empty amount', async () => {
      await transferPage.fillTransferForm({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
      });
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.invalidAmount);
      await transferPage.expectReviewDialogHidden();
    });

    await test.step('Submit with zero amount (0) and verify validation blocks submission', async () => {
      await transferPage.fillAmount(data.zeroAmount);
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.invalidAmount);
      await transferPage.expectReviewDialogHidden();
    });

    await test.step('Submit with negative amount (-50) and verify validation blocks submission', async () => {
      await transferPage.fillAmount(data.negativeAmount);
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.invalidAmount);
      await transferPage.expectReviewDialogHidden();
    });
  });

  test(`${TRANSFER_VALIDATION_DATA.scheduledDateValidation.tcId}: Validation Blocks Scheduled Transfer When Date Is Missing or in the Past`, async ({
    transferPage,
  }) => {
    const data = TRANSFER_VALIDATION_DATA.scheduledDateValidation;

    await test.step('Select Schedule for later without entering a date and verify validation error', async () => {
      await transferPage.fillTransferForm({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        amount: data.amount,
        dateType: 'scheduled',
      });
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.missingTransferDate);
      await transferPage.expectReviewDialogHidden();
    });

    await test.step('Enter a past date and verify validation blocks submission', async () => {
      await transferPage.selectScheduledDate(data.pastDateIso);
      await transferPage.clickReviewTransfer();
      await transferPage.expectError(TRANSFER_ERROR_MESSAGES.pastTransferDate);
      await transferPage.expectReviewDialogHidden();
    });
  });

  test(`${TRANSFER_VALIDATION_DATA.insufficientFunds.tcId}: Transfer Exceeding Available Source Balance Is Rejected with Insufficient Funds Error`, async ({
    transferPage,
    appShell,
    accountsPage,
  }) => {
    const data = TRANSFER_VALIDATION_DATA.insufficientFunds;

    await test.step('Enter transfer amount exceeding Everyday Checking balance and open review dialog', async () => {
      await transferPage.fillTransferForm({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        amount: data.amount,
      });
      await transferPage.openReviewDialog();
      await transferPage.expectReviewSummary({
        fromAccount: data.fromAccount,
        toAccount: data.toAccount,
        formattedAmount: data.formattedAmount,
      });
    });

    await test.step('Confirm transfer and verify insufficient funds error is displayed without leaving /bank/transfer', async () => {
      await transferPage.clickConfirmTransfer();
      await transferPage.expectReviewDialogHidden();
      await transferPage.expectError(data.expectedError);
    });

    await test.step('Verify account balances remain unchanged on /bank/accounts', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.checking.name,
        type: SEEDED_ACCOUNTS.checking.type,
        expectedBalance: SEEDED_ACCOUNTS.checking.initialBalance,
        expectedStatus: SEEDED_ACCOUNTS.checking.status,
      });
      await accountsPage.expectAccountDetails({
        name: SEEDED_ACCOUNTS.savings.name,
        type: SEEDED_ACCOUNTS.savings.type,
        expectedBalance: SEEDED_ACCOUNTS.savings.initialBalance,
        expectedStatus: SEEDED_ACCOUNTS.savings.status,
      });
    });
  });
});

test.describe('QA Playground Bank — Transfer Money (Frozen User)', () => {
  test(`${FROZEN_USER_TRANSFER_DATA.tcId}: Frozen User Account Cannot Initiate Transfers`, async ({
    loginPage,
    dashboardPage,
    appShell,
    transferPage,
  }) => {
    const { password } = getCredentials();

    await test.step('Sign in as frozen_user and navigate to /bank/transfer', async () => {
      await loginPage.goto();
      await loginPage.login(FROZEN_USER_TRANSFER_DATA.username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToTransfer();
    });

    await test.step('Verify frozen account alerts are displayed and all transfer controls are disabled', async () => {
      await transferPage.expectFrozenRestriction({
        globalBanner: FROZEN_USER_TRANSFER_DATA.globalBanner,
        transferBanner: FROZEN_USER_TRANSFER_DATA.transferBanner,
      });
    });

    await test.step('Verify Cancel link remains active and returns frozen_user to /bank/dashboard', async () => {
      await transferPage.cancelTransfer();
      await dashboardPage.expectLoaded();
    });
  });
});
