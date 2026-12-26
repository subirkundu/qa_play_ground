const { expect } = require('@playwright/test');

class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = '/bank/login';
    this.heading = page.getByRole('heading', { name: 'SecureBank' });
    // Use exact: true so getByLabel does not match "Copy username ..." / "Copy password ..." / "Show password" buttons
    this.usernameInput = page.getByLabel('Username', { exact: true });
    this.passwordInput = page.getByLabel('Password', { exact: true });
    // Visible text is "Sign In", while accessible aria-label is "Sign in to SecureBank"
    this.signInButton = page.getByRole('button', { name: 'Sign in to SecureBank' });
    // Use data-testid because Next.js injects a second role="alert" (#__next-route-announcer__)
    this.errorBanner = page.getByTestId('login-error-banner');
    this.errorMessage = page.getByTestId('login-error-message');
    this.dismissErrorButton = this.errorBanner.getByRole('button', { name: 'Dismiss error', exact: true });
  }

  async goto() {
    await this.page.goto(this.url);
    await this.expectLoaded();
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/bank\/login$/);
    await expect(this.heading).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeVisible();
  }

  /**
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /**
   * Assert login was rejected and the expected alert message is displayed on /bank/login.
   * @param {string | RegExp} expectedMessage
   */
  async expectError(expectedMessage) {
    await expect(this.page).toHaveURL(/\/bank\/login$/);
    await expect(this.errorBanner).toBeVisible();
    await expect(this.errorMessage).toHaveText(expectedMessage);
  }
}

module.exports = { LoginPage };
