# Contributing to `Edel-Finance/edel-sdks`

Thank you for your interest in contributing to Edel SDKs. To keep quality high and review turnaround fast, every contribution must follow the rules below.

## 1. Prior Issue Required

Every pull request **must** reference an existing, approved GitHub issue in the PR description using one of the following keywords:

- `Closes #<number>`
- `Fixes #<number>`
- `Resolves #<number>`
- `Refs #<number>`

Open an issue and wait for maintainer alignment before writing code. Unsolicited pull requests without a linked issue will be closed automatically or by a maintainer.

## 2. Mandatory Unit Tests for Every Line Added

Every new or modified line of logic **must** be covered by unit tests:

- Bug fixes must include a regression test that fails before the fix and passes after it.
- New features, helpers, hooks, and API methods must include unit tests covering both normal and edge cases.
- Pull requests that add or change code without corresponding unit tests will not be merged.

## 3. AI-Assisted Contributions (Accountability and Proof of Working)

AI coding tools are allowed, subject to strict accountability:

- **100% personal responsibility:** You own every single line in your pull request. "The AI wrote it" is never an acceptable excuse for bugs, security issues, hallucinated APIs, or style violations.
- **Full comprehension:** You must read, understand, and verify every line yourself before opening a pull request.
- **Mandatory Proof of Working:** Any AI-assisted pull request must include a **Proof of Working** section in the PR description containing the exact commands you ran and the verifiable output or logs proving that lint, typechecks, unit tests, builds, and the actual feature or fix work as claimed.

## 4. UI Changes Require Visual Evidence

Any pull request touching UI components (`ui/swap-widget`, Storybook stories, styles, or layouts) **must** include **screenshots or screen recordings** in the pull request description.

- When modifying existing UI, include **Before** and **After** visual evidence.
- When adding new UI or states, include screenshots or a short recording covering the new states.

## 5. Review and Merge Policy

- Direct pushes to `main` are blocked. All changes must go through a pull request.
- Every pull request requires:
  - All required CI checks passing (including the linked-issue governance check).
  - All review conversations resolved.
  - Approval from a repository maintainer (`@ogarciarevett`).

## 6. Local Verification Commands

Run these commands locally before opening or updating a pull request:

```bash
pnpm lint
pnpm -r test
pnpm -r typecheck
pnpm -r build
pnpm --filter @edel-finance/swap-widget build-storybook
```
