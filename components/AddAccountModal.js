const { expect } = require('@playwright/test');

class AddAccountModal {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    // Scope all modal controls strictly to the Add New Account dialog
    this.dialog = page.getByRole('dialog', { name: 'Add new account' });
    this.title = this.dialog.getByRole('heading', { name: 'Add New Account' });
    this.accountNameInput = this.dialog.getByLabel('Account Name', { exact: true });
    this.accountTypeDropdown = this.dialog.getByTestId('account-form-type-select');
    // Starting Balance has a dynamic Base UI id without a linked <label for> or data-testid
    this.startingBalanceInput = this.dialog.getByPlaceholder('0.00');
    // Base UI renders a visible <span role="checkbox"> paired with a visually hidden native input
    this.termsCheckbox = this.dialog.getByRole('checkbox');
    this.submitButton = this.dialog.getByRole('button', { name: 'Add Account', exact: true });
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
    this.closeButton = this.dialog.getByRole('button', { name: 'Close', exact: true });
    this.errorAlert = this.dialog.getByRole('alert');
  }

  async expectOpen() {
    await expect(this.dialog).toBeVisible();
    await expect(this.title).toBeVisible();
  }

  async expectClosed() {
    await expect(this.dialog).toBeHidden();
  }

  /**
   * @param {string} name
   */
  async fillAccountName(name) {
    await this.accountNameInput.fill(name);
  }

  /**
   * @param {'Checking' | 'Savings' | 'Credit'} accountType
   */
  async selectAccountType(accountType) {
    await this.accountTypeDropdown.click();
    // Base UI portals the listbox options outside the dialog container
    const option = this.page.getByRole('option', { name: accountType, exact: true });
    await expect(option).toBeVisible();
    await option.click();
    await expect(this.accountTypeDropdown).toContainText(accountType);
  }

  /**
   * @param {string | number} balance
   */
  async fillStartingBalance(balance) {
    await this.startingBalanceInput.fill(String(balance));
  }

  async acceptTerms() {
    await this.termsCheckbox.check();
    await expect(this.termsCheckbox).toBeChecked();
  }

  /**
   * Click the Add Account submit button without asserting modal closure.
   * Use this in negative/validation flows where the modal is expected to stay open.
   */
  async clickSubmit() {
    await this.submitButton.click();
  }

  /**
   * Submit the form and assert the modal closes (happy-path convenience helper).
   */
  async submit() {
    await this.clickSubmit();
    await this.expectClosed();
  }

  /**
   * Click Cancel and assert the modal closes.
   */
  async cancel() {
    await this.cancelButton.click();
    await this.expectClosed();
  }

  /**
   * Click the modal Close (X) button and assert the modal closes.
   */
  async close() {
    await this.closeButton.click();
    await this.expectClosed();
  }

  /**
   * Populate only the provided fields in the Add New Account form without submitting.
   * @param {{ name?: string, type?: 'Checking' | 'Savings' | 'Credit', startingBalance?: string | number, acceptTerms?: boolean }} account
   */
  async fillForm({ name, type, startingBalance, acceptTerms = false }) {
    await this.expectOpen();
    if (name !== undefined) {
      await this.fillAccountName(name);
    }
    if (type !== undefined) {
      await this.selectAccountType(type);
    }
    if (startingBalance !== undefined) {
      await this.fillStartingBalance(startingBalance);
    }
    if (acceptTerms) {
      await this.acceptTerms();
    }
  }

  /**
   * Fill and submit the Add New Account modal form and verify it closes.
   * @param {{ name: string, type: 'Checking' | 'Savings' | 'Credit', startingBalance: string | number, acceptTerms?: boolean }} account
   */
  async createAccount({ name, type, startingBalance, acceptTerms = true }) {
    await this.fillForm({ name, type, startingBalance, acceptTerms });
    await this.submit();
  }

  /**
   * Assert all form fields are reset to their initial blank/default state.
   */
  async expectEmptyForm() {
    await expect(this.accountNameInput).toHaveValue('');
    await expect(this.accountTypeDropdown).toContainText('Select type');
    await expect(this.startingBalanceInput).toHaveValue('');
    await expect(this.termsCheckbox).not.toBeChecked();
  }

  /**
   * Assert a validation alert is visible inside the open modal.
   * @param {string | RegExp} [expectedMessage]
   */
  async expectValidationError(expectedMessage) {
    await expect(this.errorAlert).toBeVisible();
    if (expectedMessage !== undefined) {
      await expect(this.errorAlert).toHaveText(expectedMessage);
    }
  }
}

module.exports = { AddAccountModal };
