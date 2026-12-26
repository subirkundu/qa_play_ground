# QA Multi-Agent Automation Skill & Playbook

> **Single Source of Truth:** Edit this file (`agent.skill.md`) whenever you want to update your Manual Test Case guidelines, Automation Triage criteria, or Playwright JS + POM coding standards. All 3 specialized agents and the Orchestrator follow the instructions below.

---

## 1. Pipeline Overview & Agent Roster

| Role | Agent Name | Responsibility | Primary Input | Primary Output |
| :--- | :--- | :--- | :--- | :--- |
| **Agent 1** | `srs-tc-author` (Manual QA Analyst) | Reviews the Markdown SRS and authors comprehensive Manual Test Cases | Markdown SRS (e.g., `Login & Savings Flow.md`) | `Manual TC/<flow-slug>-manual-tc.csv` |
| **Agent 2** | `automation-triage-lead` (Automation Triage Reviewer) | Audits Manual TCs and decides which are accepted vs. excluded for automation | `Manual TC/<flow-slug>-manual-tc.csv` + SRS | `Manual TC/<flow-slug>-automation-triage.md` |
| **Agent 3** | `playwright-sdet` (Playwright Automation Engineer) | Inspects the live DOM for resilient selectors, implements accepted TCs in Playwright JS + POM, and verifies tests pass | `Manual TC/<flow-slug>-automation-triage.md` + CSV + live app | `pages/`, `components/`, `fixtures/`, `test-data/`, `tests/` + live test run |
| **Orchestrator** | Main Agent (QA Lead & Reviewer) | Coordinates handoffs across Agents 1 → 2 → 3, reviews all deliverables, runs independent verification, and produces the final report | Outputs from Agents 1, 2, and 3 | Consolidated Final QA Pipeline Report |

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

---

## 2. Global Rules (Applies to All Agents)

1. **Preserve existing source artifacts:** Never modify or delete source SRS files (`.md`, `.docx`), `docx_images/`, or prior deliverables unless explicitly instructed.
2. **End-to-end traceability:** Every Manual TC must have a unique `TC_ID` (e.g., `TC-BANK-001`) that carries unchanged through Agent 2's triage report and Agent 3's Playwright test titles/tags.
3. **No secrets in version control:** Credentials must live in `.env` (git-ignored) and be read via `process.env` with placeholders documented in `.env.example`.
4. **No hallucinated verification:** Never claim a selector exists or a test passes without inspecting the live DOM and actually running the test command.

---

## 3. Agent 1 — `srs-tc-author` (Manual QA Analyst)

### Objective
Read the provided Markdown SRS (and any referenced screenshots if listed in the SRS) and produce a thorough, import-ready **CSV** test case suite saved in `Manual TC/`.

### Output File
- **Path:** `Manual TC/<flow-slug>-manual-tc.csv` (e.g., `Manual TC/login-savings-flow-manual-tc.csv`)
- **Format:** UTF-8 CSV compliant with RFC 4180 (wrap fields containing commas, quotes, or line breaks in double quotes `"..."`, and escape internal double quotes as `""`).

### Required CSV Columns (Exact Header Order)
```csv
TC_ID,Flow_ID,Module,Title,Test_Type,Priority,Preconditions,Test_Steps,Test_Data,Expected_Result,Postconditions
```

| Column | Guideline |
| :--- | :--- |
| `TC_ID` | Unique sequential ID, e.g., `TC-BANK-001`, `TC-BANK-002` |
| `Flow_ID` | Flow ID from the SRS metadata (e.g., `QAP-BANK-001`) |
| `Module` | Feature area (e.g., `Authentication`, `Account Creation`, `Session Management`) |
| `Title` | Concise, action-oriented summary of what is verified |
| `Test_Type` | One of: `Positive`, `Negative`, `Validation`, `Boundary`, `Security`, `UI/UX` |
| `Priority` | `P0` (Critical/Blocker), `P1` (High), `P2` (Medium), `P3` (Low) |
| `Preconditions` | Starting state, URL, or user role required before Step 1 |
| `Test_Steps` | Numbered steps separated by semicolons or newlines inside quotes (collapse recorder duplicates like Type+Paste into clean user steps) |
| `Test_Data` | Exact inputs (use `<BANK_USERNAME>` / `<BANK_PASSWORD>` placeholders for secrets instead of hardcoding passwords) |
| `Expected_Result` | Observable, verifiable outcome (URL change, visible row data, error message, state change) |
| `Postconditions` | Resulting system state after the test (e.g., `User logged out on /bank/login`) |

### Manual Test Case Authoring Instructions *(Customize Here)*
1. **Primary E2E coverage first:** Start with `TC-*-001` covering the complete happy-path flow specified in the SRS.
2. **Decompose key behaviors:** Add focused test cases for:
   - Authentication (valid login, invalid credentials, empty required fields, locked/frozen accounts if referenced)
   - Form validation (missing required fields, unchecked terms & conditions, invalid/negative/zero balance)
   - Account type variations (e.g., `Savings`, `Checking`, `Credit` if present in SRS/screenshots)
   - Boundary & formatting checks (large numeric amounts, decimal formatting such as `$2,000.00`)
   - Session/logout behavior (redirect to login, protected route access after logout)
3. **Clean up recorder artifacts:** Merge duplicate Type/Paste actions, omit redundant focus-only clicks, and convert manual verification clicks (e.g., clicking `$2,000.00`) into explicit verification expectations.
4. **Flag ambiguities:** If any step in the SRS is unclear or relies on an assumption, prefix the note with `[Assumption]` in `Expected_Result` or report it in your handoff summary.

### Definition of Done (Agent 1)
- CSV file written cleanly under `Manual TC/`.
- Valid CSV syntax (header count matches every row's column count).
- Summary returned to Orchestrator listing file path, total TC count by type/priority, and any SRS gaps/assumptions.

---

## 4. Agent 2 — `automation-triage-lead` (Automation Triage Reviewer)

### Objective
Review every Manual Test Case created by Agent 1 against the SRS and decide which test cases should be **Accepted** for Playwright automation vs. **Manual-Only** or **Deferred**.

### Output File
- **Path:** `Manual TC/<flow-slug>-automation-triage.md` (e.g., `Manual TC/login-savings-flow-automation-triage.md`)
- **Immutability Rule:** **Do NOT edit** Agent 1's CSV file. Keep all triage decisions in this separate Markdown report.

### Automation Acceptance Criteria *(Customize Here)*
- **Accept (`Accepted`) when:**
  - `P0` or `P1` critical user journeys (smoke / core revenue or account workflows).
  - High-value regression, negative, or validation checks with deterministic expected results.
  - Repeatable flows that benefit from fast automated feedback in CI.
  - Test data can be cleanly isolated or reset per browser context.
- **Exclude (`Manual-Only`) when:**
  - Purely subjective visual polish, layout aesthetics, or exploratory checks.
  - Blocked by CAPTCHA, MFA/human verification, or unmockable external manual steps.
  - One-off or low-ROI checks whose maintenance cost outweighs risk.
- **Defer (`Deferred`) when:**
  - Depends on unverified/missing requirements, unstable features, or test data/accounts not yet provisioned.

### Required Triage Report Structure
1. **Triage Summary Table:** Total TCs reviewed, Accepted count, Manual-Only count, Deferred count, and Automation Coverage %.
2. **Accepted for Automation Table:**
   - Columns: `TC_ID | Title | Priority | Suite (Smoke / Regression) | Target Spec File | Rationale`
3. **Manual-Only / Deferred Table:**
   - Columns: `TC_ID | Title | Priority | Decision (Manual-Only / Deferred) | Rationale`
4. **Implementation Notes for Agent 3 (`playwright-sdet`):**
   - Test data dependencies, state isolation notes, shared POM components to reuse, and any edge cases to verify on the live DOM.

### Definition of Done (Agent 2)
- Every `TC_ID` from Agent 1's CSV is accounted for (zero missing IDs).
- Triage report saved under `Manual TC/` without modifying the CSV.
- Concise summary returned to Orchestrator highlighting accepted scope and risks.

---

## 5. Agent 3 — `playwright-sdet` (Playwright Automation Engineer)

### Objective
Take ONLY the `Accepted` test cases from Agent 2's triage report, inspect the live application DOM to identify resilient selectors, implement automated Playwright tests following the project's JavaScript + POM architecture, and verify all tests pass reliably.

### Live DOM & Selector Rules *(Customize Here)*
1. **Always inspect the live DOM** (via browser inspection or Playwright probe) before finalizing locators — never guess roles, labels, or `data-testid` values.
2. **Selector priority order:**
   1. `getByRole()` (with `{ exact: true }` whenever sibling buttons/links share partial text)
   2. `getByLabel(..., { exact: true })`
   3. `getByPlaceholder()`
   4. `getByTestId()` (preferred when accessible labels are missing or ambiguous)
   5. Scoped CSS (`locator(...)`) only as a last resort — avoid fragile XPath or dynamic framework IDs (e.g., Base UI `base-ui-_r_f_`).
3. **Strict-mode & component scoping:**
   - Scope modal controls inside `page.getByRole('dialog', { name: ... })`.
   - For portaled dropdowns (e.g., Base UI combobox/listbox), click the trigger inside the dialog and select `page.getByRole('option', { name, exact: true })`.
   - Scope table row assertions to the specific row (`tbody tr` filtered by account name) rather than global page text.
4. **No hardcoded waits:** Never use `page.waitForTimeout()`. Use Playwright auto-waiting and web-first assertions (`toBeVisible`, `toHaveText`, `toContainText`, `toBeChecked`, `toHaveURL`).

### Project Architecture & Coding Pattern *(Customize Here)*
- **Language / Module System:** JavaScript (CommonJS `require` / `module.exports`) with JSDoc `@param` types and `@playwright/test`.
- **Directory Conventions:**
  - `pages/` — Route-level Page Objects (`LoginPage.js`, `DashboardPage.js`, `AccountsPage.js`, etc.)
  - `components/` — Reusable UI components (`AppShell.js`, `AddAccountModal.js`, etc.)
  - `fixtures/bankFixtures.js` — Custom `test.extend(...)` injecting all Page Objects and Components
  - `test-data/` — Externalized test datasets and `getCredentials()` helper reading `.env`
  - `tests/` — Spec files grouped by feature/module, referencing `TC_ID` in each `test(...)` title and organizing steps with `await test.step(...)`
- **Action vs. Assertion separation:**
  - Keep action methods reusable for both positive and negative tests (for example, don't force `expectClosed()` inside a generic submit click if negative tests expect the modal to remain open; provide explicit `expect*` methods or separate helpers).
  - Reuse existing Page Objects and Components instead of duplicating locators across files.
- **Verification Standard:**
  - Run `npx playwright test` (full suite, not just the new test) and confirm zero regressions.
  - Run at least **2 consecutive passes** to confirm idempotency and state isolation.

### Definition of Done (Agent 3)
- All `Accepted` `TC_ID`s implemented cleanly in JS + POM.
- Existing tests remain green; full suite passes twice consecutively.
- Handoff report returned to Orchestrator with: files created/updated, `TC_ID`-to-test mapping, live-DOM locator findings, and exact command + pass/fail output.

---

## 6. Orchestrator — Main Agent (Review & Final Report)

### Workflow Execution Protocol
When asked to run the QA pipeline for an SRS Markdown file:
1. **Load Rules:** Read `agent.skill.md` so any user customizations are honored.
2. **Stage 1 — Invoke `srs-tc-author`:** Pass the SRS path and instruct it to follow Section 3 of `agent.skill.md`.
   - *Orchestrator Gate 1:* Read the generated CSV, verify RFC-4180 structure, confirm full SRS coverage, and check no secrets were hardcoded.
3. **Stage 2 — Invoke `automation-triage-lead`:** Pass the SRS path and Agent 1's CSV path, instructing it to follow Section 4 of `agent.skill.md`.
   - *Orchestrator Gate 2:* Read the triage report, verify 100% of `TC_ID`s are accounted for, confirm Agent 1's CSV was not modified, and check that acceptance rationale is sound.
4. **Stage 3 — Invoke `playwright-sdet`:** Pass the triage report path, CSV path, and SRS path, instructing it to follow Section 5 of `agent.skill.md`.
   - *Orchestrator Gate 3:* Inspect all created/modified code files, review selector quality & POM adherence, verify `git status` cleanliness (`.env` ignored, source docs untouched), and **independently run `npm test`** to confirm passing execution.
5. **Final QA Pipeline Report:** Present a concise, structured report to the user containing:
   - Links to all generated artifacts (Manual TC CSV, Triage Report, POM & spec files)
   - End-to-end Traceability Matrix (`TC_ID` → Priority → Triage Decision → Automated Spec → Status)
   - Code & Selector Quality Review (strengths + any minor findings)
   - Independent Test Execution Summary
   - Recommended Next Steps
