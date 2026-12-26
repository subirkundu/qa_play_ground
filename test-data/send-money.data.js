/**
 * Structured test data for QA Playground Bank — Send Money module (/bank/send-money).
 * Valid passwords are always loaded via getCredentials() from .env — never hardcoded here.
 */

const SOURCE_ACCOUNTS = {
  checking: {
    name: 'Everyday Checking',
    type: 'Checking',
    optionPattern: /Everyday Checking/,
    initialBalance: '$4,250.00',
    status: 'Active',
  },
  savings: {
    name: 'High-Yield Savings',
    type: 'Savings',
    optionPattern: /High-Yield Savings/,
    initialBalance: '$12,800.00',
    status: 'Active',
  },
};

const EXISTING_PAYEES = {
  rahul: {
    name: 'Rahul Sharma',
    optionLabel: 'Rahul Sharma — Chase Bank',
    expectedSummary: 'Chase Bank · ****6789',
  },
  priya: {
    name: 'Priya Mehta',
    optionLabel: 'Priya Mehta — Bank of America',
  },
};

const SEND_TO_EXISTING_PAYEE_DATA = {
  tcId: 'TC-SND-001',
  fromAccount: SOURCE_ACCOUNTS.checking,
  payee: EXISTING_PAYEES.rahul,
  amount: '250',
  formattedAmount: '$250.00',
  note: 'Monthly utilities split',
  expectedUpdatedCheckingBalance: '$4,000.00',
};

const ADD_NEW_PAYEE_AND_SEND_DATA = {
  tcId: 'TC-SND-002',
  fromAccount: SOURCE_ACCOUNTS.savings,
  newPayee: {
    name: 'Maya Lin',
    bankName: 'Citibank',
    routingNumber: '021000021',
    accountNumber: '1234567890',
    expectedSummary: 'Citibank · ****7890',
  },
  amount: '125.50',
  formattedAmount: '$125.50',
  note: 'Dinner split',
  expectedUpdatedSavingsBalance: '$12,674.50',
};

const CANCEL_SEND_DATA = {
  tcId: 'TC-SND-003',
  fromAccount: SOURCE_ACCOUNTS.checking,
  payee: EXISTING_PAYEES.priya,
  amount: '300',
  formattedAmount: '$300.00',
  note: 'Cancelled external payment',
};

const SEND_VALIDATION_ERRORS = {
  missingAccount: 'Please select an account.',
  missingPayee: 'Please select a payee.',
  invalidAmount: 'Please enter a valid amount.',
  insufficientFundsChecking: 'Insufficient funds. Available balance: $4,250.00.',
};

const INVALID_AMOUNT_DATA = {
  zero: '0',
  negative: '-50',
  exceedsCheckingBalance: '5000',
  exceedsCheckingFormatted: '$5,000.00',
};

const ADD_PAYEE_VALIDATION_DATA = {
  validName: 'Alex Carter',
  validBank: 'Capital One',
  invalidRouting: '12345',
  validRouting: '021000021',
  invalidAccount: '1234',
  validAccount: '9876543210',
  errors: {
    missingName: 'Please enter the payee name.',
    missingBank: 'Please enter the bank name.',
    invalidRouting: 'Routing number must be exactly 9 digits.',
    invalidAccount: 'Account number must be 8–17 digits.',
  },
};

const FROZEN_SEND_MONEY_DATA = {
  username: 'frozen_user',
  globalMessage: 'Money movement actions are disabled while your account is frozen.',
  pageMessage: 'Sending money is disabled while your account is frozen.',
};

module.exports = {
  SOURCE_ACCOUNTS,
  EXISTING_PAYEES,
  SEND_TO_EXISTING_PAYEE_DATA,
  ADD_NEW_PAYEE_AND_SEND_DATA,
  CANCEL_SEND_DATA,
  SEND_VALIDATION_ERRORS,
  INVALID_AMOUNT_DATA,
  ADD_PAYEE_VALIDATION_DATA,
  FROZEN_SEND_MONEY_DATA,
};
