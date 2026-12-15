# Continuous integration

CI is one GitHub Actions job, **Checks and tests** (`.github/workflows/ci.yml`). It is the only check `main` requires. Before it runs anything, `scripts/ci-changes.mjs` decides how much the commit needs, and the job runs only that, cheapest steps first.

## Modes

| Mode | When | Runs | Typical time |
| --- | --- | --- | --- |
| `verified` | A push to `main` of a commit that already has a successful *Checks and tests* from GitHub Actions. | Nothing again. | About 10 s |
| `docs` | Every changed file is `*.md`, under `docs/` or `assets/`, `LICENSE`, an issue template or a PR template. | Header, translation and token checks, lint, types, unit tests. | About 30 s |
| `full` | Any other file. Also every tag, the weekly run, manual runs and any doubt. | All of the above, then Playwright in Chromium and Firefox. | 2.5 to 3 min |

```mermaid
flowchart TD
  E[event] --> D{ci-changes.mjs}
  D -->|tag, schedule, manual, unknown event| F[full]
  D -->|push to main, commit already passed| V[verified]
  D -->|only docs or images| S[docs]
  S --> C2[checks, lint, types, unit]
  D -->|any other file, no base commit, git error| F
  F --> C[checks, lint, types, unit] -->|passed| B[install browsers, Playwright]
```

The docs mode takes these paths (`DOCS_ONLY` in `scripts/ci-changes.mjs`): any `*.md` file, `docs/`, `assets/`, `LICENSE`, `.github/ISSUE_TEMPLATE/` and `.github/PULL_REQUEST_TEMPLATE*`. A new kind of file runs everything until it is added to that list.

## Why it is built this way

- **An allow list of documentation files.** The fast path is taken only when every changed file is on it.
- **Skips happen inside the job.** A workflow skipped by `paths:` filters leaves a required check pending forever. Steps skipped with `if:` do not.
- **No commit is tested twice.** `main` only accepts commits that already passed *Checks and tests* (the repository ruleset). The push that fast-forwards `main` to the tested merge commit finds that check and stops. A merge made with GitHub's button creates a new commit with no check, so it runs normally.
- **Releases always run everything.** They are immutable, so the tag gets its own run even though its commit already passed.
- **One job.** GitHub rounds each job up to a whole minute. One job for both browsers costs about half the minutes of one job per browser, for about 40 s more of waiting.
- **Cheap steps first.** A lint or translation error stops the job before the browsers are installed.
- **No browser cache.** Restoring takes about as long as downloading, and the system libraries are installed either way. A stuck download once held a run for 15 minutes, so each attempt gets 4 minutes and there are two.
- **A weekly full run** (Mondays, 06:17 UTC) catches changes in the runner image or the system libraries that no commit would trigger.
- **Superseded runs are canceled** on pull requests only. Runs on `main`, tags and the schedule always finish.

## Not used

- `--only-changed` from Playwright: the tests read the userscript with `fs.readFileSync`, so a change to the script selects zero tests.
- Sharding and per-browser jobs: one suite of about a minute per engine, and one product file used by both.
- A merge queue: GitHub would author the merge commits, and this repository merges locally with signed merge commits.

## Running the decision locally

```bash
node scripts/ci-changes.mjs origin/main HEAD
npm run test:unit
```
