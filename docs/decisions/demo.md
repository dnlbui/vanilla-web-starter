# Isolating the explorer

The demo branch adds demo/ so shipping main excludes all sample data and preview tools. Sharing all other files lets the explorer consume the actual app and keeps rebases predictable.

The sync script uses a detached temporary worktree. It checks every demo commit against its parent and the final tree against main. It compares the old and new demo tree IDs and leases the push against the original remote tip. Rewritten commit IDs are expected. Changes to demo/ on main, non-linear history or an unexpected remote tip require inspection.

For GitHub template copies with unrelated histories, the script first checks that the two root commits match outside demo/. It attaches the initial demo tree to the initial main commit, then replays later demo work. Missing branches cause a visible failure. Select Include all branches at creation.

## Publishing shared changes

The default sync reads both remote tips and can update only demo. Pushes to main and pull requests merged into main can each start the job. Closing a PR without merging skips the job. The checkout always uses main. Each run fetches the latest remote tips, so a duplicate event or a delayed scheduled check can safely exit when demo is current.

For direct publication, `npm run push:main` runs the same script with `--publish-main`. It requires the current commit to include origin/main. It validates the demo stack against the published history, rebases it onto that commit and uses an atomic push. Only demo has a force-with-lease. A rejected main update also blocks the demo update, and vice versa. If either branch is protected or the server lacks atomic push support, the transaction can fail safely.

Run `npm run test:sync` with Git and Bash to exercise ordinary rebases, atomic publication, unrelated template histories, invalid changes and competing pushes against disposable repositories.

## Check demo after a merge

From a full clone, check the remote branches without switching branches or starting a workflow.

```sh
git fetch origin
git rev-list --left-right --count origin/main...origin/demo
git diff --name-only origin/main origin/demo
```

The first count is how many commits demo is missing from main. It should be zero. The second counts demo's own commits. Every changed path should start with `demo/`.

If demo is behind, open **Actions → Sync demo**. Look for a push, merged pull request or scheduled run after the merge. A manual run only confirms that the job can execute. If no automatic run appears, check the [workflow triggers](../../.github/workflows/sync-demo.yml) and the repository's Actions settings. If a run failed, inspect its logs before changing either branch.
