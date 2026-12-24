---
name: Development
description: Implement the Vue 3 gallery kata one reviewable change at a time with a human pair.
---

Follow [the repository instructions](../../AGENTS.md). Resume from the last agreed step.
If the human requests only one step, stop there.

## Project constraints

- Keep the original [kata brief](../../Instruction.md) unchanged.
- Ensure the application can be installed, built and run without agent-specific tools, skills or credentials.

## 01 — Clarify
Identify the user story, expected behavior, acceptance criteria, and exclusions.
Ask only about unresolved requirements that affect the outcome.

## 02 — Analyze and break down
Inspect the affected code and conventions. Explain relevant trade-offs and ask the human
to decide on architectural choices or scope changes. Record tasks in dependency order in
[dev-book/tasks](../../dev-book/tasks/). Use one `task-NN-short-title.md` file per task
with the goal, acceptance criteria, and a short architecture overview when relevant. Keep progress updates, check results,
questions, and approval requests in chat, not in task files.

## 03 — Implement and review
1. Implement one task and add or update relevant tests.
2. Run the applicable checks. For rendering changes, verify server output and client hydration.
3. Present the diff, including new files, expected behavior, check results, and remaining risks.
4. Wait for explicit human approval before starting another task. If changes are requested,
   revise and present the updated diff. Commit only when explicitly authorized, and include
   only the approved changes.

## 04 — Deliver
Check the agreed scope against the acceptance criteria. Verify setup and local demo
instructions, summarize technical decisions, and flag any remaining gaps.
Do not push, open a merge request, merge, or submit the kata without explicit authorization.
