const { expect } = require('@playwright/test');

class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = '/bank/dashboard';
    this.welcomeHeading = page.getByTestId('dashboard-welcome-message');
    this.quickActionsHeading = page.getByRole('heading', { name: 'Quick Actions' });
    this.netWorthLabel = page.getByTestId('stat-card-net-worth-label');
    this.netWorthValue = page.getByTestId('stat-card-net-worth-value');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/bank\/dashboard$/);
    await expect(this.welcomeHeading).toBeVisible();
    await expect(this.quickActionsHeading).toBeVisible();
  }

  async expectSummaryCardVisible() {
    await expect(this.netWorthLabel).toHaveText('Total Net Worth');
    await expect(this.netWorthValue).toBeVisible();
    await expect(this.netWorthValue).toHaveText(/^\$[\d,]+\.\d{2}$/);
  }
}

module.exports = { DashboardPage };
