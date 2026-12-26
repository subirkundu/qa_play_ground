# Automation Triage Report: Login & Savings Flow (`QAP-BANK-001`)

- **Flow ID:** `QAP-BANK-001`
- **Source SRS:** `Login & Savings Flow.md`
- **Manual Test Cases CSV:** `Manual TC/login-savings-flow-manual-tc.csv` (unchanged)
- **Reviewer:** Agent 2 (`automation-triage-lead`)
- **Total Test Cases Audited:** `25` (`TC-BANK-001` through `TC-BANK-025`)

---

## 1. Triage Summary Table

| Metric | Count | Percentage | Notes |
| :--- | :---: | :---: | :--- |
| **Total TCs Reviewed** | **25** | **100.0%** | Complete audit of `TC-BANK-001` – `TC-BANK-025` (zero omissions) |
| **Accepted for Automation** | **17** | **68.0%** | 100% of P0 (3/3) and P1 (12/12) cases + 2 high-value deterministic P2 cases |
| **Manual-Only** | **2** | **8.0%** | P3 UI/UX checks (`TC-BANK-008`, `TC-BANK-025`) — subjective visual / low CI ROI |
| **Deferred** | **6** | **24.0%** | P2 cases blocked on `[Assumption]` / unspecified SRS rules (`TC-BANK-007`, `TC-BANK-011`, `TC-BANK-017`, `TC-BANK-018`, `TC-BANK-020`, `TC-BANK-021`) |
| **Automation Coverage %** | **17 / 25** | **68.0%** | **Smoke:** 3 TCs · **Regression:** 14 TCs |

---

## 2. Accepted for Automation Table

| TC_ID | Title | Priority | Suite (Smoke / Regression) | Target Spec File | Rationale |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `TC-BANK-001` | Complete E2E Login, Create Savings Account (Mr. Kundu), Verify Balance, and Logout | P0 | Smoke | `tests/savings-account.spec.js` | Primary SRS happy-path journey covering authentication, navigation, Savings account creation, formatted balance verification (`$2,000.00`), and logout. Already implemented in `tests/savings-account.spec.js`; update title/tags to include `TC-BANK-001` for traceability. |
| `TC-BANK-002` | Successful Login with Valid Standard User Credentials | P0 | Smoke | `tests/auth.spec.js` | Core authentication entry point. Verifying login and `/bank/dashboard` landing state independently from account creation gives fast, isolated root-cause feedback in CI. |
| `TC-BANK-003` | Login Rejected with Invalid Password | P1 | Regression | `tests/auth.spec.js` | Critical negative authentication check with deterministic rejection behavior (stays on `/bank/login`, displays invalid-credentials error). Stateless and high CI value. |
| `TC-BANK-004` | Login Rejected with Non-Existent Username | P1 | Regression | `tests/auth.spec.js` | Critical negative authentication check ensuring unknown usernames cannot bypass login or reach protected routes. Deterministic and fast. |
| `TC-BANK-005` | Login Validation When Username and Password Are Empty | P1 | Regression | `tests/auth.spec.js` | High-value required-field validation across all empty credential combinations (both blank, username only, password only). Deterministic and prevents form validation regressions. |
| `TC-BANK-006` | Login Blocked for Locked User Account (locked_user) | P1 | Regression | `tests/auth.spec.js` | Important negative access-control check using the provisioned `locked_user` demo account shown on the login page. Deterministic denial behavior with strong security value. |
| `TC-BANK-009` | Create New Checking Account with Valid Details | P1 | Regression | `tests/account-creation.spec.js` | Core account-type coverage (`Checking`) verifying dropdown selection, `$1,500.00` formatting, `Checking` badge, and `Active` status in an isolated browser context. |
| `TC-BANK-010` | Create New Credit Account with Valid Details | P1 | Regression | `tests/account-creation.spec.js` | Core account-type coverage (`Credit`) completing 100% of supported account types alongside Savings and Checking with deterministic row assertions (`$500.00`, `Credit`, `Active`). |
| `TC-BANK-012` | Cancel Add New Account Modal Without Creating an Account | P2 | Regression | `tests/account-creation.spec.js` | High-value deterministic modal behavior check confirming both `Cancel` and Close (`X`) dismiss the dialog without mutating the Accounts table or persisting unsaved input. |
| `TC-BANK-013` | Prevent Account Creation When Terms and Conditions Checkbox Is Unchecked | P1 | Regression | `tests/account-creation-validation.spec.js` | P1 compliance/validation gate directly tied to SRS Step 15. Deterministic check ensuring modal stays open, submission is blocked, and no account row is added. |
| `TC-BANK-014` | Prevent Account Creation When Account Name Is Blank or Whitespace | P1 | Regression | `tests/account-creation-validation.spec.js` | P1 required-field validation preventing blank or whitespace-only account records from corrupting the Accounts table. High regression ROI. |
| `TC-BANK-015` | Prevent Account Creation When Account Type Is Not Selected | P1 | Regression | `tests/account-creation-validation.spec.js` | P1 required-field validation ensuring the `Select type` combobox enforces an explicit account type choice before submission. |
| `TC-BANK-016` | Prevent Account Creation with Negative Starting Balance | P1 | Regression | `tests/account-creation-validation.spec.js` | P1 banking validation gate with a clear negative expectation: a negative starting balance (`-500`) must not create a Savings account. Verify exact validation mechanism on live DOM before finalizing assertions. |
| `TC-BANK-019` | Currency Formatting for Decimal Starting Balance | P2 | Regression | `tests/account-creation.spec.js` | Deterministic financial formatting regression check extending SRS `$2,000.00` verification to non-zero decimals (`1234.56` → `$1,234.56` with currency symbol, thousands comma, and two decimal places). |
| `TC-BANK-022` | Successful Logout from Accounts Page Redirects to Login | P0 | Smoke | `tests/session-management.spec.js` | P0 session termination smoke check confirming `Logout` from `/bank/accounts` immediately ends the session and redirects to `/bank/login`. |
| `TC-BANK-023` | Protected Routes Cannot Be Accessed After Logout | P1 | Regression | `tests/session-management.spec.js` | P1 security regression test verifying browser Back navigation and direct URL access to `/bank/accounts` and `/bank/dashboard` remain blocked after logout. |
| `TC-BANK-024` | Unauthenticated Direct Navigation to Protected Routes Redirects to Login | P1 | Regression | `tests/session-management.spec.js` | P1 route-guard security test in a fresh browser context confirming unauthenticated users are redirected to `/bank/login` when directly requesting `/bank/accounts` or `/bank/dashboard`. |

---

## 3. Manual-Only / Deferred Table

| TC_ID | Title | Priority | Decision (Manual-Only / Deferred) | Rationale |
| :--- | :--- | :---: | :---: | :--- |
| `TC-BANK-007` | Frozen User Account (frozen_user) Login and Account Access Policy | P2 | Deferred | Flagged `[Assumption]` — the SRS does not specify whether `frozen_user` is permitted or restricted from creating new accounts (`Add Account`), only noting "Frozen - no transfers" on the login page. Defer until product/SRS defines expected `/bank/accounts` permissions for frozen accounts. |
| `TC-BANK-008` | Password Field Masking and Visibility Toggle on Login Form | P3 | Manual-Only | Low-priority UI/UX convenience control with minimal business risk. While technically automatable, maintaining a dedicated automated test adds low CI ROI compared to core auth and account workflows; quick to verify during manual exploratory checks. |
| `TC-BANK-011` | Dashboard Net Worth and Account Count Reflect Newly Created Savings Account | P2 | Deferred | Flagged `[Assumption]` — post-creation Dashboard Total Net Worth reconciliation and account-count aggregation are outside `Login & Savings Flow.md`, and cross-route net-worth calculation rules (e.g., how Savings/Credit balances aggregate or persist) are unspecified. Defer until Dashboard reconciliation requirements are formally defined. |
| `TC-BANK-017` | Validation for Empty or Non-Numeric Starting Balance | P2 | Deferred | Expected behavior for an empty Starting Balance is ambiguous in the SRS (either triggers a validation error or defaults to `$0.00`), and native `input[type="number"]` character blocking varies across input handlers. Defer until SRS defines required vs. default-zero behavior for empty Starting Balance. |
| `TC-BANK-018` | Boundary Check for Zero Starting Balance (0) | P2 | Deferred | Flagged `[Assumption]` with mutually exclusive expected outcomes (either creates an account displaying `$0.00` or rejects with a "must be greater than 0" error). Automating without a confirmed business rule would require guessing the expected assertion; defer until minimum-balance policy is confirmed. |
| `TC-BANK-020` | Boundary Check and Formatting for Large Starting Balance | P2 | Deferred | Flagged `[Assumption]` with undefined upper balance limits (either accepts `$1,000,000.00` without UI overflow or enforces an unspecified max-balance error). Defer until SRS defines maximum starting balance rules and overflow expectations. |
| `TC-BANK-021` | Handling Duplicate Account Name Creation | P2 | Deferred | Flagged `[Assumption]` — SRS notes duplicate risk on repeated runs without specifying whether duplicate account names should be rejected with an error or allowed as distinct rows. Defer until uniqueness rules are clarified. |
| `TC-BANK-025` | Visual Layout and Readability of Accounts Table and Add New Account Modal | P3 | Manual-Only | Purely subjective visual polish, spacing, alignment, color contrast, badge aesthetics, and dropdown layering assessment. Unsuitable for functional Playwright DOM assertions; verify manually on desktop viewport (`1280x720`). |

---

## 4. Implementation Notes for Agent 3 (`playwright-sdet`)

### 4.1 Recommended Spec File Organization (`tests/`)
Implement the **17 Accepted** test cases across 5 focused spec files, referencing each `TC_ID` in the `test(...)` title and organizing actions via `await test.step(...)`:
- `tests/savings-account.spec.js` *(existing)* — Update existing test title to include `TC-BANK-001` (preserving existing `QAP-BANK-001` flow coverage without duplicating it).
- `tests/auth.spec.js` — `TC-BANK-002`, `TC-BANK-003`, `TC-BANK-004`, `TC-BANK-005`, `TC-BANK-006`.
- `tests/account-creation.spec.js` — `TC-BANK-009`, `TC-BANK-010`, `TC-BANK-012`, `TC-BANK-019`.
- `tests/account-creation-validation.spec.js` — `TC-BANK-013`, `TC-BANK-014`, `TC-BANK-015`, `TC-BANK-016`.
- `tests/session-management.spec.js` — `TC-BANK-022`, `TC-BANK-023`, `TC-BANK-024`.

### 4.2 Shared POM Components & Required Refactors
Reuse the existing Page Objects, Components, and `fixtures/bankFixtures.js` rather than duplicating selectors:
- **`components/AddAccountModal.js`:**
  - *Action vs. Assertion Refactor:* Currently `submit()` unconditionally invokes `await this.expectClosed()`. Separate the click action (e.g., `clickSubmit()` or `submit({ expectClosed: false })`) from closure verification (`expectClosed()`) so negative/validation tests (`TC-BANK-013` – `TC-BANK-016`) can click submit and assert `expectOpen()`. Keep `createAccount()` convenient for positive flows.
  - Add `cancel()` (clicking `this.cancelButton` and asserting `expectClosed()`), `close()` (for the modal `X` close button in `TC-BANK-012` — inspect live DOM for exact role/accessible name), and validation error assertion helpers.
  - Keep `termsCheckbox` (`getByRole('checkbox')`) and portaled dropdown selection (`page.getByRole('option', { name, exact: true })`) scoped cleanly.
- **`pages/LoginPage.js`:**
  - Reuse `goto()`, `expectLoaded()`, and `login(username, password)`.
  - Inspect live DOM and add explicit locators/assertions for authentication error banners (`TC-BANK-003`, `TC-BANK-004`, `TC-BANK-006`) and required-field validation feedback (`TC-BANK-005`).
- **`pages/AccountsPage.js`:**
  - Reuse `goto()`, `expectLoaded()`, `openAddAccountModal()`, `getAccountRow(name)`, and `expectAccountDetails(...)`.
  - Add `getAccountRowCount()`, `expectAccountRowCount(count)`, and `expectAccountNotPresent(name)` to verify zero table mutation in `TC-BANK-012` and `TC-BANK-013` – `TC-BANK-016`.
- **`pages/DashboardPage.js` & `components/AppShell.js`:**
  - Reuse `dashboardPage.expectLoaded()`, `appShell.goToAccounts()`, and `appShell.logout()`.
  - For `TC-BANK-002`, inspect the live `/bank/dashboard` DOM to add a locator for the Total Net Worth summary card if verifying it alongside `welcomeHeading` and sidebar navigation.

### 4.3 Test Data & Secrets Management
- Always load valid credentials via `getCredentials()` in `test-data/accounts.data.js` (backed by `.env` `BANK_USERNAME` / `BANK_PASSWORD`). Never hardcode secrets in specs or test data files.
- Extend `test-data/accounts.data.js` (or add `test-data/auth.data.js`) with structured datasets for Checking (`Daily Checking QA`, `1500`), Credit (`Rewards Credit QA`, `500`), Decimal (`Decimal Savings QA`, `1234.56`), Cancel (`Unsaved Savings`, `Unsaved Savings 2`), invalid login inputs, and validation payloads.
- For `TC-BANK-006` (`locked_user`), inspect the live `/bank/login` page to confirm whether `locked_user` shares `BANK_PASSWORD` or uses a distinct demo password; if distinct, parameterize it via `.env` and document the placeholder in `.env.example`.

### 4.4 State Isolation & Idempotency
- Each Playwright `test(...)` runs in an isolated `BrowserContext` (fresh cookies/storage), cleanly isolating `TC-BANK-024` (unauthenticated direct navigation) and client-side session state across parallel workers.
- Confirm on the live app whether created accounts are stored client-side (localStorage/in-memory per context) or persisted server-side. If persisted server-side across browser contexts, ensure account names avoid duplicate-row collisions across repeated runs (2 consecutive `npx playwright test` passes are required by Section 5 of `agent.skill.md`).
- In authenticated specs (`account-creation.spec.js`, `account-creation-validation.spec.js`), consider a clean `test.beforeEach` login-and-navigate helper so test steps remain focused and maintainable.

### 4.5 Live-DOM Edge Cases to Verify Before Finalizing Assertions
1. **`TC-BANK-005` (Empty login fields):** Verify whether submitting blank Username/Password triggers custom inline/alert messages, native HTML5 `required` constraint validation (`validationMessage` / `:invalid`), or a disabled Sign In button.
2. **`TC-BANK-006` (`locked_user`):** Verify exact error banner selector (e.g., `role="alert"`) and locked-account messaging on `/bank/login`.
3. **`TC-BANK-012` (Cancel & Close `X`):** Inspect the accessible label/role of the modal `X` button and verify whether reopening the modal clears or retains previously entered draft values.
4. **`TC-BANK-013` (Unchecked Terms):** Verify whether `Add Account` is disabled while unchecked or clickable with an inline/toast validation prompt.
5. **`TC-BANK-014` (Whitespace Account Name `"   "`):** Verify on the live DOM whether whitespace-only input is trimmed and rejected; if the live app unexpectedly allows creating a whitespace-named account, report it as an application defect to the Orchestrator rather than weakening the test.
6. **`TC-BANK-015` (Unselected Account Type):** Verify how validation surfaces when `account-form-type-select` remains at `Select type`.
7. **`TC-BANK-016` (Negative Starting Balance `-500`):** Verify whether `-500` is blocked via HTML5 `min="0"` validation, input sanitization, or custom form validation. Because `TC-BANK-016` carried an `[Assumption]` note in Agent 1's CSV, if the live app actually allows negative balances on Savings accounts, flag it immediately as a potential defect / SRS requirement gap.
8. **`TC-BANK-023` (Browser Back after Logout):** Verify `await page.goBack()` behavior after `appShell.logout()` (SPA history guard vs. cache/redirect) alongside direct `page.goto('/bank/accounts')` and `page.goto('/bank/dashboard')`.
