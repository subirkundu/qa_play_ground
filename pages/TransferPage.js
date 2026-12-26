const { expect } = require('@playwright/test');

class TransferPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = '/bank/transfer';
    this.confirmationUrlPattern = /\/bank\/transfer\/confirmation$/;

    // Transfer form (/bank/transfer)
    this.heading = page.getByRole('heading', { name: 'Transfer Money' });
    this.form = page.getByTestId('transfer-form');
    this.errorAlert = page.getByTestId('transfer-error-message');
    this.globalFrozenBanner = page.getByTestId('frozen-account-banner');
    this.transferFrozenBanner = page.getByTestId('transfer-frozen-banner');

    this.fromAccountSelect = page.getByTestId('transfer-from-select');
    this.fromAccountOptions = page.getByTestId('transfer-from-option');
    this.toAccountSelect = page.getByTestId('transfer-to-select');
    this.toAccountOptions = page.getByTestId('transfer-to-option');

    this.availableBalance = page.getByTestId('transfer-available-balance');
    this.amountInput = page.getByTestId('transfer-amount-input');
    // Memo input has a dynamic Base UI id without a linked <label for> or data-testid
    this.memoInput = page.getByPlaceholder('e.g. Rent, vacation fund…');

    this.dateTypeGroup = page.getByTestId('transfer-date-type');
    this.todayOptionLabel = page.getByTestId('date-type-today');
    this.todayRadio = this.todayOptionLabel.getByRole('radio');
    this.scheduledOptionLabel = page.getByTestId('date-type-scheduled');
    this.scheduledRadio = this.scheduledOptionLabel.getByRole('radio');
    this.scheduledDateInput = page.getByTestId('transfer-scheduled-date-input');

    this.reviewTransferButton = page.getByTestId('review-transfer-btn');
    this.cancelButton = page.getByTestId('cancel-transfer-btn');

    // Review & Confirm Transfer dialog (Base UI portal)
    this.confirmDialog = page.getByRole('dialog', { name: 'Confirm transfer' });
    this.confirmDialogTitle = this.confirmDialog.getByRole('heading', { name: 'Confirm Transfer' });
    this.confirmDialogSummary = this.confirmDialog.getByTestId('transfer-confirm-summary');
    this.confirmDialogCancelButton = this.confirmDialog.getByTestId('cancel-confirm-transfer-btn');
    this.confirmTransferButton = this.confirmDialog.getByTestId('confirm-transfer-btn');

    // Confirmation page (/bank/transfer/confirmation)
    this.confirmationPage = page.getByTestId('transfer-confirmation-page');
    this.successHeading = page.getByTestId('transfer-success-heading');
    this.referenceNumber = page.getByTestId('transfer-ref-id');
    this.confirmFromAccount = page.getByTestId('confirm-from-account');
    this.confirmToAccount = page.getByTestId('confirm-to-account');
    this.confirmAmount = page.getByTestId('confirm-amount');
    this.confirmDate = page.getByTestId('confirm-date');
    this.confirmMemo = page.getByTestId('confirm-memo');
    this.backToDashboardButton = page.getByTestId('back-to-dashboard-btn');
    this.anotherTransferButton = page.getByTestId('another-transfer-btn');
  }

  async goto() {
    await this.page.goto(this.url);
    await this.expectLoaded();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/bank\/transfer$/);
    await expect(this.heading).toBeVisible();
    await expect(this.form).toBeVisible();
    await expect(this.reviewTransferButton).toBeVisible();
  }

  /**
   * Open the From Account combobox and select the matching account option.
   * Base UI keeps closed listbox options mounted in the DOM, so options are scoped via data-testid.
   * @param {string} accountName
   */
  async selectFromAccount(accountName) {
    await this.fromAccountSelect.click();
    const option = this.fromAccountOptions.filter({ hasText: accountName });
    await expect(option).toBeVisible();
    await option.click();
    await expect(this.toAccountSelect).toBeEnabled();
  }

  /**
   * Open the To Account combobox and select the matching account option.
   * @param {string} accountName
   */
  async selectToAccount(accountName) {
    await expect(this.toAccountSelect).toBeEnabled();
    await this.toAccountSelect.click();
    const option = this.toAccountOptions.filter({ hasText: accountName });
    await expect(option).toBeVisible();
    await option.click();
  }

  /**
   * Open the To Account dropdown and verify the currently selected From Account is excluded.
   * Closes the dropdown afterward so subsequent form actions proceed cleanly.
   * @param {string} excludedAccountName
   */
  async expectToAccountExcludes(excludedAccountName) {
    await expect(this.toAccountSelect).toBeEnabled();
    await this.toAccountSelect.click();
    await expect(this.toAccountOptions.first()).toBeVisible();
    await expect(this.toAccountOptions.filter({ hasText: excludedAccountName })).toHaveCount(0);
    await this.page.keyboard.press('Escape');
  }

  /**
   * @param {string | number} amount
   */
  async fillAmount(amount) {
    await this.amountInput.fill(String(amount));
  }

  /**
   * @param {string} memo
   */
  async fillMemo(memo) {
    await this.memoInput.fill(memo);
  }

  async selectTodayDate() {
    await this.todayOptionLabel.click();
    await expect(this.todayRadio).toBeChecked();
  }

  /**
   * Select "Schedule for later" and optionally enter an ISO date (YYYY-MM-DD).
   * @param {string} [isoDate]
   */
  async selectScheduledDate(isoDate) {
    await this.scheduledOptionLabel.click();
    await expect(this.scheduledRadio).toBeChecked();
    await expect(this.scheduledDateInput).toBeVisible();
    if (isoDate !== undefined) {
      await this.scheduledDateInput.fill(isoDate);
    }
  }

  /**
   * Populate only the provided fields on the Transfer form without submitting.
   * @param {{
   *   fromAccount?: string,
   *   toAccount?: string,
   *   amount?: string | number,
   *   memo?: string,
   *   dateType?: 'today' | 'scheduled',
   *   scheduledDate?: string
   * }} transfer
   */
  async fillTransferForm({ fromAccount, toAccount, amount, memo, dateType, scheduledDate }) {
    if (fromAccount !== undefined) {
      await this.selectFromAccount(fromAccount);
    }
    if (toAccount !== undefined) {
      await this.selectToAccount(toAccount);
    }
    if (amount !== undefined) {
      await this.fillAmount(amount);
    }
    if (memo !== undefined) {
      await this.fillMemo(memo);
    }
    if (dateType === 'today') {
      await this.selectTodayDate();
    } else if (dateType === 'scheduled') {
      await this.selectScheduledDate(scheduledDate);
    }
  }

  /**
   * Click Review Transfer without asserting the Review dialog opens (safe for negative tests).
   */
  async clickReviewTransfer() {
    await this.reviewTransferButton.click();
  }

  /**
   * Click Review Transfer and assert the Confirm Transfer dialog opens.
   */
  async openReviewDialog() {
    await this.clickReviewTransfer();
    await this.expectReviewDialogOpen();
  }

  async expectReviewDialogOpen() {
    await expect(this.confirmDialog).toBeVisible();
    await expect(this.confirmDialogTitle).toBeVisible();
    await expect(this.confirmDialogSummary).toBeVisible();
  }

  async expectReviewDialogHidden() {
    await expect(this.confirmDialog).toBeHidden();
  }

  /**
   * Verify key details inside the Confirm Transfer review dialog summary.
   * @param {{ fromAccount: string, toAccount: string, formattedAmount: string, expectedDate?: string, memo?: string }} details
   */
  async expectReviewSummary({ fromAccount, toAccount, formattedAmount, expectedDate, memo }) {
    await this.expectReviewDialogOpen();
    await expect(this.confirmDialogSummary).toContainText(fromAccount);
    await expect(this.confirmDialogSummary).toContainText(toAccount);
    await expect(this.confirmDialogSummary).toContainText(formattedAmount);
    if (expectedDate !== undefined) {
      await expect(this.confirmDialogSummary).toContainText(expectedDate);
    }
    if (memo !== undefined) {
      await expect(this.confirmDialogSummary).toContainText(memo);
    }
  }

  /**
   * Click Cancel inside the Confirm Transfer dialog to return to the form.
   */
  async cancelReviewDialog() {
    await this.confirmDialogCancelButton.click();
    await this.expectReviewDialogHidden();
  }

  /**
   * Click Confirm Transfer inside the dialog without asserting navigation (safe for server/balance errors).
   */
  async clickConfirmTransfer() {
    await this.confirmTransferButton.click();
  }

  /**
   * Confirm the transfer and assert the Confirmation page loads.
   */
  async confirmTransfer() {
    await this.clickConfirmTransfer();
    await this.expectConfirmationLoaded();
  }

  async expectConfirmationLoaded() {
    await expect(this.page).toHaveURL(this.confirmationUrlPattern);
    await expect(this.confirmationPage).toBeVisible();
    await expect(this.successHeading).toHaveText('Transfer Successful');
    await expect(this.referenceNumber).toHaveText(/^TXN-\d{8}-\d+$/);
  }

  /**
   * Verify transfer details rendered on /bank/transfer/confirmation.
   * @param {{
   *   fromAccount: string,
   *   toAccount: string,
   *   formattedAmount: string,
   *   expectedDate?: string | RegExp,
   *   memo?: string
   * }} details
   */
  async expectConfirmationDetails({ fromAccount, toAccount, formattedAmount, expectedDate, memo }) {
    await this.expectConfirmationLoaded();
    await expect(this.confirmFromAccount).toHaveText(fromAccount);
    await expect(this.confirmToAccount).toHaveText(toAccount);
    await expect(this.confirmAmount).toHaveText(formattedAmount);
    if (expectedDate !== undefined) {
      await expect(this.confirmDate).toHaveText(expectedDate);
    }
    if (memo !== undefined) {
      await expect(this.confirmMemo).toHaveText(memo);
    }
  }

  /**
   * Click the form-level Cancel link and verify redirect to /bank/dashboard.
   */
  async cancelTransfer() {
    await this.cancelButton.click();
    await expect(this.page).toHaveURL(/\/bank\/dashboard$/);
  }

  /**
   * Click "Make Another Transfer" on the confirmation screen and verify return to /bank/transfer.
   */
  async startAnotherTransfer() {
    await this.anotherTransferButton.click();
    await this.expectLoaded();
  }

  /**
   * Assert a validation or business-rule alert message is shown on /bank/transfer.
   * @param {string | RegExp} expectedMessage
   */
  async expectError(expectedMessage) {
    await expect(this.page).toHaveURL(/\/bank\/transfer$/);
    await expect(this.errorAlert).toBeVisible();
    await expect(this.errorAlert).toHaveText(expectedMessage);
  }

  /**
   * Assert the frozen-account banners and disabled transfer form state for frozen_user.
   * @param {{ globalBanner: string | RegExp, transferBanner: string | RegExp }} messages
   */
  async expectFrozenRestriction({ globalBanner, transferBanner }) {
    await this.expectLoaded();
    await expect(this.globalFrozenBanner).toBeVisible();
    await expect(this.globalFrozenBanner).toHaveText(globalBanner);
    await expect(this.transferFrozenBanner).toBeVisible();
    await expect(this.transferFrozenBanner).toHaveText(transferBanner);

    await expect(this.fromAccountSelect).toBeDisabled();
    await expect(this.toAccountSelect).toBeDisabled();
    await expect(this.amountInput).toBeDisabled();
    await expect(this.memoInput).toBeDisabled();
    await expect(this.todayRadio).toBeDisabled();
    await expect(this.scheduledRadio).toBeDisabled();
    await expect(this.reviewTransferButton).toBeDisabled();
    await expect(this.cancelButton).toBeVisible();
  }
}

module.exports = { TransferPage };
