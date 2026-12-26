const { expect } = require('@playwright/test');

class AppShell {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.accountsNavLink = page.getByTestId('sidebar-link-accounts');
    this.dashboardNavLink = page.getByTestId('sidebar-link-dashboard');
    this.transferNavLink = page.getByTestId('sidebar-link-transfer');
    this.sendMoneyNavLink = page.getByTestId('sidebar-link-send-money');
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
  }

  async goToAccounts() {
    await expect(this.accountsNavLink).toBeVisible();
    await this.accountsNavLink.click();
    await expect(this.page).toHaveURL(/\/bank\/accounts$/);
  }

  async goToDashboard() {
    await expect(this.dashboardNavLink).toBeVisible();
    await this.dashboardNavLink.click();
    await expect(this.page).toHaveURL(/\/bank\/dashboard$/);
  }

  async goToTransfer() {
    await expect(this.transferNavLink).toBeVisible();
    await this.transferNavLink.click();
    await expect(this.page).toHaveURL(/\/bank\/transfer$/);
  }

  async goToSendMoney() {
    await expect(this.sendMoneyNavLink).toBeVisible();
    await this.sendMoneyNavLink.click();
    await expect(this.page).toHaveURL(/\/bank\/send-money$/);
  }

  async logout() {
    await expect(this.logoutButton).toBeVisible();
    await this.logoutButton.click();
    await expect(this.page).toHaveURL(/\/bank\/login$/);
  }
}

module.exports = { AppShell };
