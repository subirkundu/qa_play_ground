# QA Playground Bank — Multi-Agent QA Pipeline & Playwright JS (POM) Suite

An end-to-end Quality Assurance and browser automation project for **QA Playground Bank (SecureBank)** (`https://qaplayground.com/bank/login`).

This repository combines two layers:
1. **A 4-Role Multi-Agent QA Pipeline** (defined in [`agent.skill.md`](./agent.skill.md) and auto-discovered via [`.agents/skills/qa-automation-pipeline/SKILL.md`](./.agents/skills/qa-automation-pipeline/SKILL.md)) that turns Markdown SRS specifications into Manual Test Cases, Automation Triage Reports, live-DOM verified Playwright tests, and Orchestrator QA reports.
2. **A Playwright JavaScript + Page Object Model (POM) Test Framework** currently covering **33 automated tests across 7 spec files** (Authentication, Account Creation, Validation, Session Management, Transfer Money, and Send Money).

---

## Multi-Agent QA Pipeline

```mermaid
flowchart LR
    SRS["SRS (.md)"] --> A1["Agent 1: srs-tc-author"]
    A1 --> CSV["Manual TC/<flow>-manual-tc.csv"]
    CSV --> A2["Agent 2: automation-triage-lead"]
    A2 --> TRIAGE["Manual TC/<flow>-automation-triage.md"]
    TRIAGE --> A3["Agent 3: playwright-sdet"]
    A3 --> CODE["Playwright JS + POM Tests"]
    CODE --> ORCH["Orchestrator Review & Final Report"]
```

| Role | Agent Name | Responsibility | Primary Output |
| :--- | :--- | :--- | :--- |
| **Agent 1** | `srs-tc-author` (Manual QA Analyst) | Reviews Markdown SRS files (and reference screenshots) and generates RFC-4180 compliant Manual Test Cases | `Manual TC/<flow-slug>-manual-tc.csv` |
| **Agent 2** | `automation-triage-lead` (Automation Triage Reviewer) | Audits 100% of Manual TCs without modifying the CSV and classifies each as `Accepted`, `Manual-Only`, or `Deferred` | `Manual TC/<flow-slug>-automation-triage.md` |
| **Agent 3** | `playwright-sdet` (Playwright Automation Engineer) | Inspects the live DOM for resilient selectors, implements accepted TCs in JS + POM, and verifies 2 consecutive green suite runs | `pages/`, `components/`, `test-data/`, `tests/` |
| **Orchestrator** | Main Agent (QA Lead & Reviewer) | Coordinates handoffs (sequential or parallel per module), enforces quality gates, audits code/hygiene, runs independent `npm test`, and delivers the final report | Final Traceability & QA Report |

> **Customize the pipeline:** Edit [`agent.skill.md`](./agent.skill.md) at the repository root to update Manual TC instructions, CSV columns, triage criteria, DOM selector rules, or Playwright coding conventions. All agents read it as the single source of truth.

---

## Project Structure

```text
qa_play_ground/
├── .agents/
│   └── skills/
│       └── qa-automation-pipeline/
│           └── SKILL.md                          # Antigravity auto-discovered workspace skill
├── Manual TC/
│   ├── login-savings-flow-manual-tc.csv          # 25 Manual Test Cases (TC-BANK-001 – TC-BANK-025)
│   └── login-savings-flow-automation-triage.md   # Triage Report (17 Accepted, 2 Manual-Only, 6 Deferred)
├── components/
│   ├── AppShell.js                               # Shared sidebar navigation & topbar Logout
│   └── AddAccountModal.js                        # Dialog-scoped Add New Account modal component
├── pages/
│   ├── LoginPage.js                              # /bank/login actions, validation & error alerts
│   ├── DashboardPage.js                          # /bank/dashboard landing & Total Net Worth card
│   ├── AccountsPage.js                           # /bank/accounts table queries & row-scoped assertions
│   ├── TransferPage.js                           # /bank/transfer, Confirm dialog & receipt verification
│   └── SendMoneyPage.js                          # /bank/send-money, Add Payee modal, Confirm & receipt
├── fixtures/
│   └── bankFixtures.js                           # Custom Playwright test.extend injecting POM instances
├── test-data/
│   ├── accounts.data.js                          # Credentials reader (.env) + account payloads
│   ├── auth.data.js                              # Negative auth inputs, error messages & protected routes
│   ├── transfer.data.js                          # Immediate, scheduled, validation & frozen transfer data
│   └── send-money.data.js                        # Existing/new payee, validation & frozen send-money data
├── tests/
│   ├── savings-account.spec.js                   # TC-BANK-001 (QAP-BANK-001 primary E2E smoke)
│   ├── auth.spec.js                              # TC-BANK-002 – TC-BANK-006
│   ├── account-creation.spec.js                  # TC-BANK-009, 010, 012, 019
│   ├── account-creation-validation.spec.js       # TC-BANK-013 – TC-BANK-016
│   ├── session-management.spec.js                # TC-BANK-022 – TC-BANK-024
│   ├── transfer.spec.js                          # TC-TRF-001 – TC-TRF-008
│   └── send-money.spec.js                        # TC-SND-001 – TC-SND-008
├── docx_images/media/                            # Reference screenshots from step-recorder export
├── Login & Savings Flow.md                       # Cleaned Markdown SRS (QAP-BANK-001)
├── Login & Savings Flow.docx                     # Original step-recorder DOCX export
├── agent.skill.md                                # Single source of truth for all agent roles & rules
├── playwright.config.js                          # Playwright configuration (baseURL, traces, HTML report)
├── package.json                                  # Dependencies and npm test scripts
└── .env.example                                  # Template for local credentials (.env is git-ignored)
```

---

## Automated Test Suites & Coverage (`33` Tests)

| Spec File | Module | Test IDs | Count | Key Coverage |
| :--- | :--- | :--- | :---: | :--- |
| [`tests/savings-account.spec.js`](./tests/savings-account.spec.js) | End-to-End (Smoke) | `TC-BANK-001` (`QAP-BANK-001`) | 1 | Login → Accounts → Create `Mr. Kundu` Savings (`$2,000.00`) → Verify row → Logout |
| [`tests/auth.spec.js`](./tests/auth.spec.js) | Authentication | `TC-BANK-002` – `TC-BANK-006` | 5 | Valid login + Dashboard summary card, invalid password, non-existent user, empty field validation, `locked_user` denial |
| [`tests/account-creation.spec.js`](./tests/account-creation.spec.js) | Account Creation | `TC-BANK-009`, `010`, `012`, `019` | 4 | Checking & Credit creation, modal Cancel & Close (`X`) draft reset, decimal currency formatting (`$1,234.56`) |
| [`tests/account-creation-validation.spec.js`](./tests/account-creation-validation.spec.js) | Account Validation | `TC-BANK-013` – `TC-BANK-016` | 4 | Unchecked Terms, blank/whitespace name, missing account type, negative balance (`-500`) |
| [`tests/session-management.spec.js`](./tests/session-management.spec.js) | Session & Security | `TC-BANK-022` – `TC-BANK-024` | 3 | Logout redirect, browser Back & direct route guard post-logout, unauthenticated direct route blocking |
| [`tests/transfer.spec.js`](./tests/transfer.spec.js) | Transfer Money | `TC-TRF-001` – `TC-TRF-008` | 8 | Immediate & scheduled transfers, balance updates, review cancel/preserve, required/amount/date validation, insufficient funds, `frozen_user` restriction |
| [`tests/send-money.spec.js`](./tests/send-money.spec.js) | Send Money | `TC-SND-001` – `TC-SND-008` | 8 | Existing payee & newly added external payee payments, receipt (`SND-*`) & balance deduction, confirm/form cancel, field/amount/payee modal validation, insufficient funds, `frozen_user` restriction |

### Tracked Live Application Defect
- **`TC-BANK-016` ([`tests/account-creation-validation.spec.js`](./tests/account-creation-validation.spec.js)):** The live Add New Account modal accepts a negative Starting Balance (`-500`) for a Savings account and creates an `Overdrawn` row (`-$500.00`) instead of blocking submission with a validation error. The test preserves all strict assertions and is annotated with `test.fail(...)` so CI confirms the defect reproduces reliably and alerts immediately if fixed.

---

## Design & Quality Standards

- **Page Object Model + Custom Fixtures:** Every spec receives Page Objects and Components cleanly via [`fixtures/bankFixtures.js`](./fixtures/bankFixtures.js).
- **Live-DOM Verified Selectors:** Prioritizes accessible roles (`getByRole`), exact labels (`getByLabel(..., { exact: true })`), placeholders, and stable `data-testid` attributes; handles Base UI portaled dropdowns/dialogs and Next.js `#__next-route-announcer__` alert collisions safely.
- **Zero Hardcoded Waits or Secrets:** `0` uses of `waitForTimeout()` (relies strictly on Playwright auto-waiting and web-first assertions) and `0` committed credentials (`.env` is git-ignored).
- **Isolated & Repeatable Runs:** Every test runs in a fresh Playwright `BrowserContext`, guaranteeing parallel execution and idempotent consecutive runs.

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**

### Installation & Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Install Playwright Chromium browser:
   ```bash
   npx playwright install chromium
   ```
3. Configure local credentials:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*  
   Update `BANK_USERNAME` and `BANK_PASSWORD` in `.env` with the demo credentials shown on `https://qaplayground.com/bank/login`.

### Running Tests

| Command | Description |
| :--- | :--- |
| `npm test` | Run the entire suite (all 7 spec files / 33 tests) headless in Chromium |
| `npm run test:headed` | Run the full suite with visible browser windows |
| `npm run test:ui` | Open Playwright Interactive UI Mode |
| `npm run test:debug` | Run tests in Playwright Inspector debug mode |
| `npm run report` | Open the generated HTML test report |
| `npx playwright test tests/transfer.spec.js` | Run only the Transfer Money suite |
| `npx playwright test tests/send-money.spec.js` | Run only the Send Money suite |

---

## Extending the Suite for New Modules

1. Add a new Markdown SRS file (e.g., `Bill Pay Flow.md`) to the project root.
2. Run the multi-agent QA pipeline (following [`agent.skill.md`](./agent.skill.md)) to generate:
   - Manual Test Cases CSV in `Manual TC/`
   - Automation Triage Report in `Manual TC/`
   - Live-DOM verified Page Objects, Test Data, and Playwright Specs under `pages/`, `test-data/`, and `tests/`.
