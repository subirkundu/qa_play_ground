/**
 * Structured authentication and session test data for QA Playground Bank (QAP-BANK-001).
 * Valid passwords are always loaded via getCredentials() from .env — never hardcoded here.
 */

const AUTH_NEGATIVE_DATA = {
  invalidPassword: 'InvalidPass!999',
  nonExistentUsername: 'nonexistent_user_99',
  lockedUsername: 'locked_user',
};

const LOGIN_ERROR_MESSAGES = {
  missingUsername: 'Please enter your username.',
  missingPassword: 'Please enter your password.',
  invalidCredentials: 'The username or password you entered is incorrect.',
  lockedAccount: 'Your account has been suspended. Please contact support.',
};

const PROTECTED_ROUTES = {
  accounts: '/bank/accounts',
  dashboard: '/bank/dashboard',
};

module.exports = {
  AUTH_NEGATIVE_DATA,
  LOGIN_ERROR_MESSAGES,
  PROTECTED_ROUTES,
};
