## What changes and why

<!-- What the change does, and the reason for it. Link the issue: "Closes #123". -->

## How it was checked

<!-- The checks you ran and what you saw. For a fix, say that the new test fails without it. -->

## Checklist

- [ ] `npm run verify` passes.
- [ ] A fix has a test that fails without the fix.
- [ ] New interface text is in `STRINGS`, in `en` and `pt`.
- [ ] Interface changes were checked with `npm run screens` in `pt-BR` and `en-US`, in Chromium and Firefox.
- [ ] `CHANGELOG.md` has an entry under `## [Unreleased]`, if users notice the change.
- [ ] New code follows the [code style](https://github.com/paodelonga/digrab/blob/main/CONTRIBUTING.md#code-style): descriptive names, named constants with units, short functions.
- [ ] A refactor changes no behavior, and no test was edited to make it pass.
- [ ] Commits are signed and follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
- [ ] Documentation that the change affects is updated, in English and Portuguese where both exist.
