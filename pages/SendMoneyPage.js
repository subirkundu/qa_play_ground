const { expect } = require('@playwright/test');

class SendMoneyPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = '/bank/send-money';
    this.confirmationUrlPattern = /\/bank\/send-money\/confirmation$/;

    // Main Send Money page & form controls
    this.heading = page.getByRole('heading', { name: 'Send Money', exact: true });
    this.form = page.getByTestId('send-money-form');
    this.fromAccountSelect = page.getByTestId('send-from-account-select');
    this.addPayeeButton = page.getByTestId('add-payee-btn');
    this.payeeSelect = page.getByTestId('payee-select');
    this.payeeSelectedSummary = page.getByTestId('payee-selected-summary');
    this.amountInput = page.getByLabel('Amount', { exact: true });
    this.noteInput = page.getByLabel('Note (optional)', { exact: true });
    this.reviewAndSendButton = page.getByTestId('review-send-btn');
    this.cancelButton = page.getByTestId('cancel-send-btn');

    // Use data-testid because Next.js injects a second role="alert" (#__next-route-announcer__)
    this.errorBanner = page.getByTestId('send-money-error');
    this.globalFrozenBanner = page.getByTestId('frozen-account-banner');
    this.frozenBanner = page.getByTestId('send-money-frozen-banner');

    // Add New Payee dialog (scoped strictly to dialog)
    this.addPayeeDialog = page.getByRole('dialog', { name: 'Add new payee' });
    this.addPayeeDialogTitle = this.addPayeeDialog.getByRole('heading', {
      name: 'Add New Payee',
      exact: true,
    });
    this.addPayeeError = this.addPayeeDialog.getByTestId('add-payee-error-message');
    this.addPayeeNameInput = this.addPayeeDialog.getByLabel('Payee Name', { exact: true });
    this.addPayeeBankInput = this.addPayeeDialog.getByLabel('Bank Name', { exact: true });
    // Routing Number uses a dynamic Base UI id without a stable <label for>
    this.addPayeeRoutingInput = this.addPayeeDialog.getByTestId('add-payee-routing-input');
    this.addPayeeAccountInput = this.addPayeeDialog.getByLabel('Account Number', { exact: true });
    this.addPayeeCancelButton = this.addPayeeDialog.getByTestId('cancel-add-payee-btn');
    this.addPayeeSaveButton = this.addPayeeDialog.getByTestId('save-add-payee-btn');

    // Confirm Send Money dialog (scoped strictly to dialog)
    this.confirmDialog = page.getByTestId('send-money-confirm-dialog');
    this.confirmDialogTitle = this.confirmDialog.getByRole('heading', {
      name: 'Confirm Send Money',
      exact: true,
    });
    this.confirmSummary = this.confirmDialog.getByTestId('send-confirm-summary');
    this.cancelConfirmButton = this.confirmDialog.getByTestId('cancel-confirm-send-btn');
    this.confirmSendButton = this.confirmDialog.getByTestId('confirm-send-btn');

    // Confirmation receipt page (/bank/send-money/confirmation)
    this.confirmationPage = page.getByTestId('send-money-confirmation-page');
    this.successHeading = page.getByTestId('send-success-heading');
    this.referenceId = page.getByTestId('send-ref-id');
    this.confirmationSummary = page.getByTestId('send-confirmation-summary');
    this.confirmFromAccount = page.getByTestId('confirm-from-account');
    this.confirmToPayee = page.getByTestId('confirm-to-payee');
    this.confirmAmount = page.getByTestId('confirm-amount');
    this.confirmDate = page.getByTestId('confirm-date');
    this.confirmNote = page.getByTestId('confirm-note');
    this.backToDashboardButton = page.getByTestId('back-to-dashboard-btn');
    this.sendAgainButton = page.getByTestId('send-again-btn');
  }

  async goto() {
    await this.page.goto(this.url);
    await this.expectLoaded();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/bank\/send-money$/);
    await expect(this.heading).toBeVisible();
    await expect(this.form).toBeVisible();
  }

  /**
   * Select a source account from the portaled Base UI From Account combobox.
   * Note: Base UI displays the internal account id (e.g., "acc-checking-1") in the trigger
   * after selection, so we assert the placeholder "Select account" is replaced.
   * @param {string | RegExp} accountLabel
   */
  async selectFromAccount(accountLabel) {
    await this.fromAccountSelect.click();
    const option = this.page.getByRole('option', { name: accountLabel });
    await expect(option).toBeVisible();
    await option.click();
    await expect(option).toBeHidden();
    await expect(this.fromAccountSelect).not.toHaveText('Select account');
  }

  /**
   * Select an existing payee from the portaled Base UI Payee combobox.
   * @param {string | RegExp} payeeLabel
   */
  async selectPayee(payeeLabel) {
    await this.payeeSelect.click();
    const option = this.page.getByRole('option', { name: payeeLabel });
    await expect(option).toBeVisible();
    await option.click();
    await expect(option).toBeHidden();
    await expect(this.payeeSelectedSummary).toBeVisible();
  }

  /**
   * @param {string | number} amount
   */
  async fillAmount(amount) {
    await this.amountInput.fill(String(amount));
  }

  /**
   * @param {string} note
   */
  async fillNote(note) {
    await this.noteInput.fill(note);
  }

  /**
   * Fill only the provided Send Money form fields without submitting.
   * @param {{ fromAccount?: string | RegExp, payee?: string | RegExp, amount?: string | number, note?: string }} data
   */
  async fillSendForm({ fromAccount, payee, amount, note }) {
    if (fromAccount !== undefined) {
      await this.selectFromAccount(fromAccount);
    }
    if (payee !== undefined) {
      await this.selectPayee(payee);
    }
    if (amount !== undefined) {
      await this.fillAmount(amount);
    }
    if (note !== undefined) {
      await this.fillNote(note);
    }
  }

  /**
   * Click Review & Send without assuming the confirm dialog opens (usable for validation tests).
   */
  async clickReviewAndSend() {
    await this.reviewAndSendButton.click();
  }

  /**
   * Click the form-level Cancel button (navigates back to /bank/dashboard).
   */
  async cancelForm() {
    await this.cancelButton.click();
  }

  /**
   * Assert the Confirm Send Money dialog is open and shows the expected payment summary.
   * @param {{ fromAccount: string, toPayee: string, formattedAmount: string, note?: string }} expected
   */
  async expectConfirmDialogOpen({ fromAccount, toPayee, formattedAmount, note }) {
    await expect(this.confirmDialog).toBeVisible();
    await expect(this.confirmDialogTitle).toBeVisible();
    await expect(this.confirmSummary).toContainText(fromAccount);
    await expect(this.confirmSummary).toContainText(toPayee);
    await expect(this.confirmSummary).toContainText(formattedAmount);
    if (note) {
      await expect(this.confirmSummary).toContainText(note);
    }
  }

  async expectConfirmDialogHidden() {
    await expect(this.confirmDialog).toBeHidden();
  }

  /**
   * Dismiss the Confirm Send Money dialog without executing the payment.
   */
  async cancelConfirmation() {
    await this.cancelConfirmButton.click();
    await this.expectConfirmDialogHidden();
  }

  /**
   * Click Confirm & Send inside the confirmation dialog without assuming navigation
   * (usable for server-side rejection tests such as insufficient funds).
   */
  async clickConfirmSend() {
    await this.confirmSendButton.click();
  }

  /**
   * Assert an inline Send Money validation/rejection error banner is displayed.
   * @param {string | RegExp} expectedMessage
   */
  async expectError(expectedMessage) {
    await expect(this.errorBanner).toBeVisible();
    await expect(this.errorBanner).toHaveText(expectedMessage);
  }

  /**
   * Assert the selected payee summary below the Payee dropdown matches the expected text.
   * @param {string | RegExp} expectedSummary
   */
  async expectSelectedPayeeSummary(expectedSummary) {
    await expect(this.payeeSelectedSummary).toBeVisible();
    await expect(this.payeeSelectedSummary).toHaveText(expectedSummary);
  }

  // --- Add New Payee modal actions & assertions ---

  async openAddPayeeModal() {
    await this.addPayeeButton.click();
    await expect(this.addPayeeDialog).toBeVisible();
    await expect(this.addPayeeDialogTitle).toBeVisible();
  }

  /**
   * Fill only the provided fields inside the Add New Payee modal.
   * @param {{ name?: string, bankName?: string, routingNumber?: string, accountNumber?: string }} payee
   */
  async fillAddPayeeForm({ name, bankName, routingNumber, accountNumber }) {
    if (name !== undefined) {
      await this.addPayeeNameInput.fill(name);
    }
    if (bankName !== undefined) {
      await this.addPayeeBankInput.fill(bankName);
    }
    if (routingNumber !== undefined) {
      await this.addPayeeRoutingInput.fill(routingNumber);
    }
    if (accountNumber !== undefined) {
      await this.addPayeeAccountInput.fill(accountNumber);
    }
  }

  /**
   * Click Add Payee inside the modal without assuming modal closure (usable for negative tests).
   */
  async clickSavePayee() {
    await this.addPayeeSaveButton.click();
  }

  /**
   * Add a valid new payee and assert the modal closes.
   * @param {{ name: string, bankName: string, routingNumber: string, accountNumber: string }} payee
   */
  async addPayee(payee) {
    await this.openAddPayeeModal();
    await this.fillAddPayeeForm(payee);
    await this.clickSavePayee();
    await expect(this.addPayeeDialog).toBeHidden();
  }

  async cancelAddPayeeModal() {
    await this.addPayeeCancelButton.click();
    await expect(this.addPayeeDialog).toBeHidden();
  }

  /**
   * Assert a validation error alert is visible inside the open Add New Payee modal.
   * @param {string | RegExp} expectedMessage
   */
  async expectAddPayeeError(expectedMessage) {
    await expect(this.addPayeeDialog).toBeVisible();
    await expect(this.addPayeeError).toBeVisible();
    await expect(this.addPayeeError).toHaveText(expectedMessage);
  }

  // --- Confirmation receipt page assertions ---

  /**
   * Assert the Send Money confirmation receipt page is displayed with accurate payment details.
   * @param {{ fromAccount: string, toPayee: string, formattedAmount: string, note?: string }} expected
   */
  async expectConfirmationReceipt({ fromAccount, toPayee, formattedAmount, note }) {
    await expect(this.page).toHaveURL(this.confirmationUrlPattern);
    await expect(this.confirmationPage).toBeVisible();
    await expect(this.successHeading).toHaveText('Money Sent Successfully');
    await expect(this.referenceId).toHaveText(/^SND-\d{8}-\d+$/);
    await expect(this.confirmFromAccount).toHaveText(fromAccount);
    await expect(this.confirmToPayee).toHaveText(toPayee);
    await expect(this.confirmAmount).toHaveText(formattedAmount);
    await expect(this.confirmDate).toBeVisible();
    if (note) {
      await expect(this.confirmNote).toHaveText(note);
    }
    await expect(this.backToDashboardButton).toBeVisible();
    await expect(this.sendAgainButton).toBeVisible();
  }

  // --- Frozen account restriction assertions ---

  /**
   * Assert both frozen banners are visible and all Send Money form inputs/actions are disabled.
   * @param {{ globalMessage: string | RegExp, pageMessage: string | RegExp }} messages
   */
  async expectFrozenRestriction({ globalMessage, pageMessage }) {
    await expect(this.globalFrozenBanner).toBeVisible();
    await expect(this.globalFrozenBanner).toContainText(globalMessage);
    await expect(this.frozenBanner).toBeVisible();
    await expect(this.frozenBanner).toHaveText(pageMessage);

    await expect(this.fromAccountSelect).toBeDisabled();
    await expect(this.addPayeeButton).toBeDisabled();
    await expect(this.payeeSelect).toBeDisabled();
    await expect(this.amountInput).toBeDisabled();
    await expect(this.noteInput).toBeDisabled();
    await expect(this.reviewAndSendButton).toBeDisabled();
  }
}

module.exports = { SendMoneyPage };
