---
name: qa-automation-pipeline
description: >-
  Orchestrates a 3-agent QA workflow (Manual TC Authoring -> Automation Triage ->
  Playwright JS POM Automation) plus Orchestrator review and final reporting.
  Use when the user asks to run the QA pipeline on an SRS markdown file, generate
  manual test cases in Manual TC/, triage test cases for automation, or automate
  accepted test cases using the project's agent.skill.md instructions.
---

# QA Multi-Agent Automation Pipeline

This workspace skill activates the project's multi-agent QA pipeline.

## Single Source of Truth

All editable role instructions, CSV formats, triage criteria, DOM selector rules,
and Playwright JS + POM coding standards live at the project root in:

- [agent.skill.md](../../../agent.skill.md)

**Always read `agent.skill.md` first** before running any stage so user edits to
role instructions are immediately respected.

## Pipeline Stages (Orchestrator Runbook)

1. **Define/Reuse the 3 Specialized Subagents** (from `agent.skill.md` Sections 3–5):
   - **Agent 1 (`srs-tc-author`)** — Manual QA Analyst (`EnableWriteTools: true`)
   - **Agent 2 (`automation-triage-lead`)** — Automation Triage Reviewer (`EnableWriteTools: true`)
   - **Agent 3 (`playwright-sdet`)** — Playwright Automation Engineer (`EnableWriteTools: true`, `EnableSubagentTools: true`)
2. **Stage 1 — Manual Test Cases:**
   - Invoke `srs-tc-author` with the target Markdown SRS path and instruct it to follow Section 3 of `agent.skill.md`.
   - Review the generated `Manual TC/<flow-slug>-manual-tc.csv` for valid CSV formatting, completeness, and SRS fidelity.
3. **Stage 2 — Automation Triage:**
   - Invoke `automation-triage-lead` with the SRS and Agent 1's CSV path, instructing it to follow Section 4 of `agent.skill.md`.
   - Review `Manual TC/<flow-slug>-automation-triage.md` to confirm every `TC_ID` is triaged and the original CSV remains unmodified.
4. **Stage 3 — Playwright JS + POM Automation:**
   - Invoke `playwright-sdet` with the triage report, CSV, and SRS, instructing it to follow Section 5 of `agent.skill.md`.
   - Review all created/modified POM and spec files, check `git status`, and independently run `npm test`.
5. **Final Report:**
   - Deliver the consolidated Orchestrator report (traceability matrix, review notes, independent test results, and clickable links to every artifact) per Section 6 of `agent.skill.md`.
