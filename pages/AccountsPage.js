const { expect } = require('@playwright/test');

class AccountsPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = '/bank/accounts';
    this.heading = page.getByRole('heading', { name: 'My Accounts' });
    this.addAccountButton = page.getByTestId('add-account-btn');
    this.accountsTable = page.locator('table');
    this.accountRows = this.accountsTable.locator('tbody tr');
  }

  async goto() {
    await this.page.goto(this.url);
    await this.expectLoaded();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/bank\/accounts$/);
    await expect(this.heading).toBeVisible();
    await expect(this.addAccountButton).toBeVisible();
  }

  async openAddAccountModal() {
    await this.addAccountButton.click();
  }

  /**
   * Locate a single account row scoped by account name.
   * @param {string} accountName
   */
  getAccountRow(accountName) {
    return this.accountRows.filter({ hasText: accountName });
  }

  /**
   * Return the current number of rows rendered in the Accounts table.
   * @returns {Promise<number>}
   */
  async getAccountRowCount() {
    return this.accountRows.count();
  }

  /**
   * Assert the Accounts table contains the expected number of rows.
   * @param {number} expectedCount
   */
  async expectAccountRowCount(expectedCount) {
    await expect(this.accountRows).toHaveCount(expectedCount);
  }

  /**
   * Assert no account row matches the given account name.
   * @param {string} accountName
   */
  async expectAccountNotPresent(accountName) {
    await expect(this.getAccountRow(accountName)).toHaveCount(0);
  }

  /**
   * Verify Account Name, Type, Balance, and Status within the specific account row.
   * Table columns: [0] Account (Name + masked number), [1] Type, [2] Balance, [3] Status, [4] Actions.
   * @param {{ name: string, type: string, expectedBalance: string, expectedStatus: string }} expected
   */
  async expectAccountDetails({ name, type, expectedBalance, expectedStatus }) {
    const row = this.getAccountRow(name);
    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();

    const cells = row.locator('td');
    await expect(cells.nth(0)).toContainText(name);
    await expect(cells.nth(1)).toHaveText(type);
    await expect(cells.nth(2)).toHaveText(expectedBalance);
    await expect(cells.nth(3)).toHaveText(expectedStatus);
  }
}

module.exports = { AccountsPage };
