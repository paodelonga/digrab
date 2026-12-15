# Repository rules

Settings of `paodelonga/digrab` that shape how changes land.

| Rule | Effect |
| --- | --- |
| Ruleset on `main` | Every commit must be signed and must have passed the *Checks and tests* check. `main` cannot be force-pushed or deleted. |
| Ruleset on tags | Version tags (`v*`) cannot be moved or deleted. |
| Merge method | Only *Create a merge commit* is enabled. |
| Immutable releases | A published release and its script cannot change. |
| Private vulnerability reporting | On. Reports go through [SECURITY.md](../../SECURITY.md). |
| Dependabot | Monthly updates for GitHub Actions (`ci` commits) and npm (`build` commits). Minor and patch updates are grouped, and major updates arrive in their own pull request. |

## Commits

- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): subject`, lower case, imperative.
- Signed with GPG.
- The message says what changed and why, never only "phase 2" or "move code".

## Pull requests

- One branch per change, a pull request to `main`, CI green.
- The [pull request template](../../.github/PULL_REQUEST_TEMPLATE.md) lists what a reviewer expects.
- The merge steps are in [releasing.md](releasing.md).
