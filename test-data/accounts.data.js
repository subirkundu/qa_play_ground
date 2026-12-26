/**
 * Structured test data for QA Playground Bank flows.
 */

function getCredentials() {
  const username = process.env.BANK_USERNAME;
  const password = process.env.BANK_PASSWORD;

  if (!username || !password) {
    throw new Error(
      'Missing BANK_USERNAME or BANK_PASSWORD environment variables. Copy .env.example to .env and set valid credentials.'
    );
  }

  return { username, password };
}

const SAVINGS_ACCOUNT_DATA = {
  tcId: 'TC-BANK-001',
  flowId: 'QAP-BANK-001',
  name: 'Mr. Kundu',
  type: 'Savings',
  startingBalance: '2000',
  expectedBalance: '$2,000.00',
  expectedStatus: 'Active',
  acceptTerms: true,
};

const CHECKING_ACCOUNT_DATA = {
  tcId: 'TC-BANK-009',
  name: 'Daily Checking QA',
  type: 'Checking',
  startingBalance: '1500',
  expectedBalance: '$1,500.00',
  expectedStatus: 'Active',
  acceptTerms: true,
};

const CREDIT_ACCOUNT_DATA = {
  tcId: 'TC-BANK-010',
  name: 'Rewards Credit QA',
  type: 'Credit',
  startingBalance: '500',
  expectedBalance: '$500.00',
  expectedStatus: 'Active',
  acceptTerms: true,
};

const DECIMAL_SAVINGS_ACCOUNT_DATA = {
  tcId: 'TC-BANK-019',
  name: 'Decimal Savings QA',
  type: 'Savings',
  startingBalance: '1234.56',
  expectedBalance: '$1,234.56',
  expectedStatus: 'Active',
  acceptTerms: true,
};

const CANCEL_DRAFT_DATA = {
  tcId: 'TC-BANK-012',
  firstDraft: {
    name: 'Unsaved Savings',
    type: 'Savings',
    startingBalance: '1000',
    acceptTerms: true,
  },
  secondDraft: {
    name: 'Unsaved Savings 2',
  },
};

const ACCOUNT_VALIDATION_DATA = {
  uncheckedTerms: {
    tcId: 'TC-BANK-013',
    name: 'Unchecked Terms Savings',
    type: 'Savings',
    startingBalance: '2000',
    acceptTerms: false,
    expectedError: 'Please accept the terms and conditions to continue.',
  },
  blankOrWhitespaceName: {
    tcId: 'TC-BANK-014',
    blankName: '',
    whitespaceName: '   ',
    type: 'Savings',
    startingBalance: '2000',
    acceptTerms: true,
    expectedError: 'Please enter an account name.',
  },
  missingAccountType: {
    tcId: 'TC-BANK-015',
    name: 'Missing Type Account',
    startingBalance: '2000',
    acceptTerms: true,
    expectedError: 'Please select an account type.',
  },
  negativeBalance: {
    tcId: 'TC-BANK-016',
    name: 'Negative Balance Savings',
    type: 'Savings',
    startingBalance: '-500',
    acceptTerms: true,
  },
};

module.exports = {
  getCredentials,
  SAVINGS_ACCOUNT_DATA,
  CHECKING_ACCOUNT_DATA,
  CREDIT_ACCOUNT_DATA,
  DECIMAL_SAVINGS_ACCOUNT_DATA,
  CANCEL_DRAFT_DATA,
  ACCOUNT_VALIDATION_DATA,
};
