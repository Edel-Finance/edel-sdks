# Releasing Edel SDKs

This repository uses a three-channel release train powered by `.github/workflows/release.yml` on Blacksmith runners. Every channel builds and verifies all packages across TypeScript (`@edel-finance/sdk`, `@edel-finance/swap-widget`), Python (`edel-finance`), and Rust (`edel-sdk`).

## Release Channels

| Channel  | Trigger                                                                | SemVer (npm and crates.io)                                 | PEP 440 (PyPI)                                     | npm dist-tag |
| -------- | ---------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------- | ------------ |
| `alpha`  | Merge to `main`                                                        | `<major>.<minor>.<run_number>-alpha` (e.g. `0.1.42-alpha`) | `<major>.<minor>.<run_number>a0` (e.g. `0.1.42a0`) | `alpha`      |
| `beta`   | Tag `v<major>.<minor>.<patch>-beta` or GitHub pre-release              | `<major>.<minor>.<patch>-beta` (e.g. `0.1.5-beta`)         | `<major>.<minor>.<patch>b0` (e.g. `0.1.5b0`)       | `beta`       |
| `stable` | GitHub Release (`prerelease: false`) on tag `v<major>.<minor>.<patch>` | `<major>.<minor>.<patch>` (e.g. `0.1.5`)                   | `<major>.<minor>.<patch>` (e.g. `0.1.5`)           | `latest`     |

### Cutting a Beta Pre-Release

```bash
git tag v0.2.0-beta
git push origin v0.2.0-beta
```

### Cutting a Stable Release

Create and publish a GitHub Release (with "Set as a pre-release" unchecked) targeting `main` with a dashless SemVer tag such as `v0.2.0`.

## Safe Dry-Run Behavior Before Registry Setup

If a registry secret is not yet configured in GitHub Actions, the corresponding publish job still compiles, tests, and packages (`pnpm pack`, `uv build`, `cargo package`), prints a clear notice to the workflow summary, and exits `0` cleanly.

## Required Registry Accounts and Secrets

Configure the following three registry accounts and repository secrets under **Settings > Secrets and variables > Actions** in `Edel-Finance/edel-sdks`:

1. **npm (`npmjs.com`)**
   - Create or claim the `@edel-finance` organization on [npmjs.com](https://www.npmjs.com/).
   - Generate a granular access token (or configure npm OIDC trusted publishing) with publish permissions for `@edel-finance/sdk` and `@edel-finance/swap-widget`.
   - Save the token as GitHub Actions secret `NPM_TOKEN`.
   - Publishing always uses `pnpm publish` (never `npm publish`).

2. **PyPI (`pypi.org`)**
   - Create the `edel-finance` project or configure a PyPI Trusted Publisher for `Edel-Finance/edel-sdks` (`.github/workflows/release.yml`) on [pypi.org](https://pypi.org/).
   - Generate a scoped API token (`pypi-...`) and save it as GitHub Actions secret `PYPI_API_TOKEN`.

3. **crates.io (`crates.io`)**
   - Sign in to [crates.io](https://crates.io/) with the Edel Finance GitHub organization account.
   - Create an API token with `publish-new` and `publish-update` scopes for `edel-sdk`.
   - Save the token as GitHub Actions secret `CARGO_REGISTRY_TOKEN`.
