const { test, expect } = require('../fixtures/bankFixtures');
const { getCredentials } = require('../test-data/accounts.data');
const {
  SOURCE_ACCOUNTS,
  EXISTING_PAYEES,
  SEND_TO_EXISTING_PAYEE_DATA,
  ADD_NEW_PAYEE_AND_SEND_DATA,
  CANCEL_SEND_DATA,
  SEND_VALIDATION_ERRORS,
  INVALID_AMOUNT_DATA,
  ADD_PAYEE_VALIDATION_DATA,
  FROZEN_SEND_MONEY_DATA,
} = require('../test-data/send-money.data');

test.describe('QA Playground Bank — Send Money (/bank/send-money)', () => {
  test('TC-SND-001: Send Money to Existing Payee, Verify Confirmation Receipt and Balance Deduction', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();
    const {
      fromAccount,
      payee,
      amount,
      formattedAmount,
      note,
      expectedUpdatedCheckingBalance,
    } = SEND_TO_EXISTING_PAYEE_DATA;

    await test.step('Log in as standard user and navigate to Send Money', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Select source account, existing payee, amount, and note', async () => {
      await sendMoneyPage.fillSendForm({
        fromAccount: fromAccount.optionPattern,
        payee: payee.optionLabel,
        amount,
        note,
      });
      await sendMoneyPage.expectSelectedPayeeSummary(payee.expectedSummary);
    });

    await test.step('Review payment summary and confirm Send Money', async () => {
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectConfirmDialogOpen({
        fromAccount: fromAccount.name,
        toPayee: payee.name,
        formattedAmount,
        note,
      });
      await sendMoneyPage.clickConfirmSend();
    });

    await test.step('Verify confirmation receipt page and payment details', async () => {
      await sendMoneyPage.expectConfirmationReceipt({
        fromAccount: fromAccount.name,
        toPayee: payee.name,
        formattedAmount,
        note,
      });
    });

    await test.step('Verify source account balance is deducted on /bank/accounts', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: fromAccount.name,
        type: fromAccount.type,
        expectedBalance: expectedUpdatedCheckingBalance,
        expectedStatus: fromAccount.status,
      });
      await accountsPage.expectAccountDetails({
        name: SOURCE_ACCOUNTS.savings.name,
        type: SOURCE_ACCOUNTS.savings.type,
        expectedBalance: SOURCE_ACCOUNTS.savings.initialBalance,
        expectedStatus: SOURCE_ACCOUNTS.savings.status,
      });
    });
  });

  test('TC-SND-002: Add New External Payee and Complete Send Money Payment', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();
    const {
      fromAccount,
      newPayee,
      amount,
      formattedAmount,
      note,
      expectedUpdatedSavingsBalance,
    } = ADD_NEW_PAYEE_AND_SEND_DATA;

    await test.step('Log in as standard user and open Send Money', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Add a new external payee via the Add New Payee modal', async () => {
      await sendMoneyPage.addPayee(newPayee);
      await sendMoneyPage.expectSelectedPayeeSummary(newPayee.expectedSummary);
    });

    await test.step('Fill source account, decimal amount, and note, then review and confirm', async () => {
      await sendMoneyPage.fillSendForm({
        fromAccount: fromAccount.optionPattern,
        amount,
        note,
      });
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectConfirmDialogOpen({
        fromAccount: fromAccount.name,
        toPayee: newPayee.name,
        formattedAmount,
        note,
      });
      await sendMoneyPage.clickConfirmSend();
    });

    await test.step('Verify confirmation receipt displays newly added payee and decimal amount', async () => {
      await sendMoneyPage.expectConfirmationReceipt({
        fromAccount: fromAccount.name,
        toPayee: newPayee.name,
        formattedAmount,
        note,
      });
    });

    await test.step('Verify High-Yield Savings balance is deducted on /bank/accounts', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: fromAccount.name,
        type: fromAccount.type,
        expectedBalance: expectedUpdatedSavingsBalance,
        expectedStatus: fromAccount.status,
      });
      await accountsPage.expectAccountDetails({
        name: SOURCE_ACCOUNTS.checking.name,
        type: SOURCE_ACCOUNTS.checking.type,
        expectedBalance: SOURCE_ACCOUNTS.checking.initialBalance,
        expectedStatus: SOURCE_ACCOUNTS.checking.status,
      });
    });
  });

  test('TC-SND-003: Cancel from Confirm Dialog and Cancel Form Without Deducting Balance', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();
    const { fromAccount, payee, amount, formattedAmount, note } = CANCEL_SEND_DATA;

    await test.step('Log in and navigate to Send Money', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Fill Send Money form and open Confirm Send Money dialog', async () => {
      await sendMoneyPage.fillSendForm({
        fromAccount: fromAccount.optionPattern,
        payee: payee.optionLabel,
        amount,
        note,
      });
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectConfirmDialogOpen({
        fromAccount: fromAccount.name,
        toPayee: payee.name,
        formattedAmount,
        note,
      });
    });

    await test.step('Cancel the confirmation dialog and verify form stays intact on /bank/send-money', async () => {
      await sendMoneyPage.cancelConfirmation();
      await sendMoneyPage.expectLoaded();
      await expect(sendMoneyPage.amountInput).toHaveValue(amount);
      await expect(sendMoneyPage.noteInput).toHaveValue(note);
    });

    await test.step('Click form Cancel button and verify redirect to Dashboard', async () => {
      await sendMoneyPage.cancelForm();
      await dashboardPage.expectLoaded();
    });

    await test.step('Verify source account balance was not deducted on /bank/accounts', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: fromAccount.name,
        type: fromAccount.type,
        expectedBalance: fromAccount.initialBalance,
        expectedStatus: fromAccount.status,
      });
    });
  });

  test('TC-SND-004: Send Money Form Validation — Missing Required Fields', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Log in and open Send Money page', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Submit empty form and verify missing account error', async () => {
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.missingAccount);
      await sendMoneyPage.expectConfirmDialogHidden();
    });

    await test.step('Select source account only and verify missing payee error', async () => {
      await sendMoneyPage.selectFromAccount(SOURCE_ACCOUNTS.checking.optionPattern);
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.missingPayee);
      await sendMoneyPage.expectConfirmDialogHidden();
    });

    await test.step('Select payee without amount and verify missing amount error', async () => {
      await sendMoneyPage.selectPayee(EXISTING_PAYEES.rahul.optionLabel);
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.invalidAmount);
      await sendMoneyPage.expectConfirmDialogHidden();
    });
  });

  test('TC-SND-005: Send Money Validation — Zero and Negative Amounts Rejected', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Log in, open Send Money, and select account and payee', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
      await sendMoneyPage.fillSendForm({
        fromAccount: SOURCE_ACCOUNTS.checking.optionPattern,
        payee: EXISTING_PAYEES.rahul.optionLabel,
      });
    });

    await test.step('Submit zero amount and verify validation error', async () => {
      await sendMoneyPage.fillAmount(INVALID_AMOUNT_DATA.zero);
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.invalidAmount);
      await sendMoneyPage.expectConfirmDialogHidden();
    });

    await test.step('Submit negative amount and verify validation error', async () => {
      await sendMoneyPage.fillAmount(INVALID_AMOUNT_DATA.negative);
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.invalidAmount);
      await sendMoneyPage.expectConfirmDialogHidden();
    });
  });

  test('TC-SND-006: Insufficient Funds Rejected on Confirmation Without Deducting Balance', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
    accountsPage,
  }) => {
    const { username, password } = getCredentials();

    await test.step('Log in and open Send Money', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Enter an amount exceeding Everyday Checking balance and confirm payment', async () => {
      await sendMoneyPage.fillSendForm({
        fromAccount: SOURCE_ACCOUNTS.checking.optionPattern,
        payee: EXISTING_PAYEES.rahul.optionLabel,
        amount: INVALID_AMOUNT_DATA.exceedsCheckingBalance,
      });
      await sendMoneyPage.clickReviewAndSend();
      await sendMoneyPage.expectConfirmDialogOpen({
        fromAccount: SOURCE_ACCOUNTS.checking.name,
        toPayee: EXISTING_PAYEES.rahul.name,
        formattedAmount: INVALID_AMOUNT_DATA.exceedsCheckingFormatted,
      });
      await sendMoneyPage.clickConfirmSend();
    });

    await test.step('Verify insufficient funds error is displayed and user remains on /bank/send-money', async () => {
      await sendMoneyPage.expectConfirmDialogHidden();
      await sendMoneyPage.expectLoaded();
      await sendMoneyPage.expectError(SEND_VALIDATION_ERRORS.insufficientFundsChecking);
    });

    await test.step('Verify Everyday Checking balance remains unchanged on /bank/accounts', async () => {
      await appShell.goToAccounts();
      await accountsPage.expectLoaded();
      await accountsPage.expectAccountDetails({
        name: SOURCE_ACCOUNTS.checking.name,
        type: SOURCE_ACCOUNTS.checking.type,
        expectedBalance: SOURCE_ACCOUNTS.checking.initialBalance,
        expectedStatus: SOURCE_ACCOUNTS.checking.status,
      });
    });
  });

  test('TC-SND-007: Add New Payee Modal Validation — Required Fields, Routing, and Account Number', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
  }) => {
    const { username, password } = getCredentials();
    const {
      validName,
      validBank,
      invalidRouting,
      validRouting,
      invalidAccount,
      errors,
    } = ADD_PAYEE_VALIDATION_DATA;

    await test.step('Log in, open Send Money, and open Add New Payee modal', async () => {
      await loginPage.goto();
      await loginPage.login(username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
      await sendMoneyPage.openAddPayeeModal();
    });

    await test.step('Submit empty Add Payee modal and verify missing payee name error', async () => {
      await sendMoneyPage.clickSavePayee();
      await sendMoneyPage.expectAddPayeeError(errors.missingName);
    });

    await test.step('Provide Payee Name only and verify missing bank name error', async () => {
      await sendMoneyPage.fillAddPayeeForm({ name: validName });
      await sendMoneyPage.clickSavePayee();
      await sendMoneyPage.expectAddPayeeError(errors.missingBank);
    });

    await test.step('Provide invalid routing number and verify 9-digit routing validation error', async () => {
      await sendMoneyPage.fillAddPayeeForm({
        bankName: validBank,
        routingNumber: invalidRouting,
        accountNumber: ADD_PAYEE_VALIDATION_DATA.validAccount,
      });
      await sendMoneyPage.clickSavePayee();
      await sendMoneyPage.expectAddPayeeError(errors.invalidRouting);
    });

    await test.step('Provide invalid account number and verify 8–17 digit account validation error', async () => {
      await sendMoneyPage.fillAddPayeeForm({
        routingNumber: validRouting,
        accountNumber: invalidAccount,
      });
      await sendMoneyPage.clickSavePayee();
      await sendMoneyPage.expectAddPayeeError(errors.invalidAccount);
    });

    await test.step('Cancel Add New Payee modal and verify dialog closes cleanly', async () => {
      await sendMoneyPage.cancelAddPayeeModal();
    });
  });

  test('TC-SND-008: Frozen Account Restriction Enforced on Send Money (frozen_user)', async ({
    loginPage,
    dashboardPage,
    appShell,
    sendMoneyPage,
  }) => {
    const { password } = getCredentials();

    await test.step('Log in as frozen_user and navigate to Send Money', async () => {
      await loginPage.goto();
      await loginPage.login(FROZEN_SEND_MONEY_DATA.username, password);
      await dashboardPage.expectLoaded();
      await appShell.goToSendMoney();
      await sendMoneyPage.expectLoaded();
    });

    await test.step('Verify frozen account banners are visible and all Send Money inputs/actions are disabled', async () => {
      await sendMoneyPage.expectFrozenRestriction({
        globalMessage: FROZEN_SEND_MONEY_DATA.globalMessage,
        pageMessage: FROZEN_SEND_MONEY_DATA.pageMessage,
      });
    });
  });
});
