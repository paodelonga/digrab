# Releasing

Changes go through a branch and a pull request. Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and are signed. The rules that apply to `main` are in [repository-rules.md](repository-rules.md).

## Merging a pull request

Pull requests land with a merge commit ("Merge branch …"), so `main` shows which commits came in together and each commit keeps its author's signature. On GitHub the only enabled method is *Create a merge commit*. Locally, so the merge commit carries your own signature, let CI check that exact commit first:

```bash
git fetch origin && git switch -c merge/my-branch origin/main
git merge --no-ff -S my-branch -m "Merge branch 'my-branch'"
git push origin merge/my-branch:my-branch   # the PR branch moves to the merge commit; CI runs on it
# when CI is green:
git switch main && git merge --ff-only merge/my-branch && git push origin main
```

## Cutting a release

1. Write what changed under `## [Unreleased]` in `CHANGELOG.md`.
2. `npm run bump -- X.Y.Z` sets the version in the script header, `package.json`, `package-lock.json` and the changelog. It refuses an empty "Unreleased", a version that is not newer, or one already in the changelog.
3. `npm run verify`.
4. Commit on a release branch, open a pull request and let CI pass:

   ```bash
   git commit -am "chore(release): vX.Y.Z"
   ```

5. Merge it into `main` as above (merge commit, CI green on it), then tag that commit, signed, and push the tag:

   ```bash
   git tag -s vX.Y.Z -m "vX.Y.Z" main
   git push origin vX.Y.Z
   ```

6. Check that the [Greasy Fork page](https://greasyfork.org/en/scripts/610198-digrab) shows the new version. It follows the release asset, and a GitHub release webhook asks it to sync right away. If the version is still old after a few minutes, check the sync settings in the Admin tab of the script.

## What the Release workflow does

It runs the checks again, makes sure the tag matches `@version` and sits on `main`, and publishes the GitHub release with the changelog section as notes and `digrab.user.js` attached. Only the highest version is marked Latest.

Tampermonkey and Violentmonkey users who installed from the release get the update from the script attached to the latest release (`@updateURL`). Users who installed from Greasy Fork get it from Greasy Fork. Nothing reaches either group before a release has passed CI and the tag checks.

Releases are immutable. Once published, a release and its script cannot change, so a fix always ships as a new version.
