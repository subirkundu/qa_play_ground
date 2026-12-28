const base = require('@playwright/test');
const { AppShell } = require('../components/AppShell');
const { AddAccountModal } = require('../components/AddAccountModal');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { AccountsPage } = require('../pages/AccountsPage');
const { TransferPage } = require('../pages/TransferPage');
const { SendMoneyPage } = require('../pages/SendMoneyPage');

const test = base.test.extend({
  appShell: async ({ page }, use) => {await use(new AppShell(page));},

  addAccountModal: async ({ page }, use) => {
    await use(new AddAccountModal(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  accountsPage: async ({ page }, use) => {
    await use(new AccountsPage(page));
  },

  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },

  sendMoneyPage: async ({ page }, use) => {
    await use(new SendMoneyPage(page));
  },
  
});

module.exports = { test, expect: base.expect };
