/**
 * Structured test data for QA Playground Bank — Transfer module (/bank/transfer).
 * Passwords are always loaded via getCredentials() from .env — never hardcoded here.
 */

const SEEDED_ACCOUNTS = {
  checking: {
    name: 'Everyday Checking',
    type: 'Checking',
    initialBalance: '$4,250.00',
    status: 'Active',
  },
  savings: {
    name: 'High-Yield Savings',
    type: 'Savings',
    initialBalance: '$12,800.00',
    status: 'Active',
  },
};

const IMMEDIATE_TRANSFER_DATA = {
  tcId: 'TC-TRF-001',
  fromAccount: SEEDED_ACCOUNTS.checking.name,
  toAccount: SEEDED_ACCOUNTS.savings.name,
  amount: '250.50',
  formattedAmount: '$250.50',
  memo: 'Monthly savings',
  expectedDatePattern: /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/,
  updatedBalances: {
    checking: '$3,999.50',
    savings: '$13,050.50',
  },
};

const SCHEDULED_TRANSFER_DATA = {
  tcId: 'TC-TRF-002',
  fromAccount: SEEDED_ACCOUNTS.savings.name,
  toAccount: SEEDED_ACCOUNTS.checking.name,
  amount: '100',
  formattedAmount: '$100.00',
  scheduledDateIso: '2027-01-15',
  expectedConfirmationDate: 'Jan 15, 2027',
};

const CANCEL_REVIEW_TRANSFER_DATA = {
  tcId: 'TC-TRF-003',
  fromAccount: SEEDED_ACCOUNTS.checking.name,
  toAccount: SEEDED_ACCOUNTS.savings.name,
  amount: '300',
  formattedAmount: '$300.00',
  memo: 'Emergency reserve',
};

const TRANSFER_VALIDATION_DATA = {
  missingAccounts: {
    tcId: 'TC-TRF-004',
    fromAccount: SEEDED_ACCOUNTS.checking.name,
  },
  invalidAmounts: {
    tcId: 'TC-TRF-005',
    fromAccount: SEEDED_ACCOUNTS.checking.name,
    toAccount: SEEDED_ACCOUNTS.savings.name,
    zeroAmount: '0',
    negativeAmount: '-50',
  },
  scheduledDateValidation: {
    tcId: 'TC-TRF-006',
    fromAccount: SEEDED_ACCOUNTS.checking.name,
    toAccount: SEEDED_ACCOUNTS.savings.name,
    amount: '75',
    pastDateIso: '2020-01-01',
  },
  insufficientFunds: {
    tcId: 'TC-TRF-007',
    fromAccount: SEEDED_ACCOUNTS.checking.name,
    toAccount: SEEDED_ACCOUNTS.savings.name,
    amount: '5000',
    formattedAmount: '$5,000.00',
    expectedError: 'Insufficient funds. Available balance: $4,250.00.',
  },
};

const TRANSFER_ERROR_MESSAGES = {
  missingFromAccount: 'Please select a From account.',
  missingToAccount: 'Please select a To account.',
  invalidAmount: 'Please enter a valid amount.',
  missingTransferDate: 'Please select a transfer date.',
  pastTransferDate: 'Transfer date cannot be in the past.',
};

const FROZEN_USER_TRANSFER_DATA = {
  tcId: 'TC-TRF-008',
  username: 'frozen_user',
  // flex gap separates child spans visually without a literal space in textContent
  globalBanner:
    /Account Frozen:\s*Money movement actions are disabled while your account is frozen\. Please contact support\./,
  transferBanner: 'Transfers are disabled while your account is frozen.',
};

module.exports = {
  SEEDED_ACCOUNTS,
  IMMEDIATE_TRANSFER_DATA,
  SCHEDULED_TRANSFER_DATA,
  CANCEL_REVIEW_TRANSFER_DATA,
  TRANSFER_VALIDATION_DATA,
  TRANSFER_ERROR_MESSAGES,
  FROZEN_USER_TRANSFER_DATA,
};
