## Linked Issue

Closes #

> Required. Replace with `Closes #<number>`, `Fixes #<number>`, `Resolves #<number>`, or `Refs #<number>`. PRs without a prior approved issue will be closed. See [CONTRIBUTING.md](../CONTRIBUTING.md).

## Summary

Describe what changed and why.

## Unit Tests

- [ ] Every new or modified line of logic is covered by unit tests.
- [ ] All existing and new tests pass locally.

Paste the exact test command(s) and output below:

```text
```

## AI-Assisted Work & Proof of Working

- [ ] This PR used AI tools (if unchecked, this PR was written without AI assistance).
- [ ] I have personally reviewed, understood, and verified every line submitted, and I take 100% responsibility for it.

Required for any AI-assisted PR: paste the exact commands run and verifiable output/logs proving that lint, typecheck, tests, build, and the feature or fix work as claimed.

```text
```

## UI Changes (Screenshots / Recordings)

Required when touching `ui/swap-widget`, Storybook stories, styles, or layouts. Leave "N/A" if no UI files were modified.

| Before | After |
| ------ | ----- |
|        |       |

## Pre-Merge Checklist

- [ ] Linked to a prior approved GitHub issue (`Closes #`, `Fixes #`, `Resolves #`, or `Refs #`)
- [ ] `pnpm lint` passes
- [ ] `pnpm -r typecheck` passes
- [ ] `pnpm -r test` passes
- [ ] `pnpm -r build` passes
- [ ] `pnpm --filter @edel-finance/swap-widget build-storybook` passes (if UI changed)
- [ ] Ready for maintainer review (`@ogarciarevett`)
