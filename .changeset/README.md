# Changesets

Add a changeset with `pnpm changeset` for any change to a published package (`@edel-finance/sdk` or `@edel-finance/swap-widget`).

Every pull request targeting `main` must include at least one changeset file under `.changeset/` (except the automated `changeset-release/main` PR or PRs labeled `no-changeset` / `skip-changeset` for CI or docs-only changes).

`.github/workflows/changesets-release.yml` turns changesets on `main` into a "Version Packages" pull request. Merging that PR bumps package versions, updates `CHANGELOG.md`, and publishes the updated packages to npm when `NPM_TOKEN` is configured.

`pnpm version-packages` formats the bumped packages with Biome directly (`format` is disabled in `config.json`).
