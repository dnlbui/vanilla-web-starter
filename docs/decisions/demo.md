# Isolating the explorer

The demo branch adds demo/ so shipping main excludes all sample data and preview tools. Sharing all other files lets the explorer consume the actual app and keeps rebases predictable.

The sync script uses a detached temporary worktree. It checks every demo commit against its parent and the final tree against main. It compares the old and new demo tree IDs and leases the push against the original remote tip. Rewritten commit IDs are expected. Changes to demo/ on main, non-linear history or an unexpected remote tip require inspection.

## First sync in a new project

1. Before copying the template, check that demo includes main and differs only under `demo/`. Choose **Use this template → Create a new repository → Include all branches** or use the [CLI example](../../README.md#create-a-project). For an app-only project, omit the explorer and its sync workflow.
2. In the new clone, check `git remote -v` and `git ls-remote --symref origin HEAD refs/heads/main refs/heads/demo`. Confirm the intended owner and repository, main as the default branch and both remote branches. If demo is missing, check how the repository was created. A new branch pointing at main would lack the explorer.
3. Expect [unrelated branch histories](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) until the first sync. The script checks that the initial trees match outside `demo/`, attaches the original demo tree to the first main commit and replays later demo changes. If the check fails, inspect the mismatch and preserve both branches.
4. Check **Actions → Sync demo** in the new repository. [Template creation can trigger a push workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push). If the initial run started before both branches were available, check the next normal push to main, merged PR or scheduled run. Do not toggle Actions as a setup step.
5. On the first authorized shared change, record `git rev-parse origin/demo:demo` after fetching. Use the project's normal push or merge path. Follow the [verification steps](#check-demo-after-a-merge) and confirm the demo tree ID stayed the same unless someone independently edited demo. Report the run URL, trigger and branch counts. If no real change is ready, report which paths remain unverified.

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

Check the run history in **Actions → Sync demo** or use the following read-only command from the new clone.

```sh
gh run list --workflow sync-demo.yml --limit 10 --json event,headSha,status,conclusion,url
```

Match a `push` to the main commit or a `pull_request` to the merged PR. A second job may say **Already current**. A `workflow_dispatch` run only verifies manual execution.

For a `schedule` event, check the job result. All repositories run the 00:12 UTC backup. Public repositories also run the other quarter-hour checks. In private copies those extra events appear as **Skipped** because [GitHub evaluates the job condition before assigning a runner](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#determining-when-to-use-contexts). Only eligible jobs enter the sync queue.

## If automatic sync is missing

- **A run failed.** Inspect the job logs. Check for missing branches, mismatched initial trees, edits outside `demo/`, concurrent changes or rules blocking the workflow token's write to demo. Preserve the lease and tree checks. Never force-push main.
- **No run appeared.** Check the [workflow on main](../../.github/workflows/sync-demo.yml), event filters, skip annotations, Actions policy and workflow status. Compare the separate **Check** workflow for the same push. A scheduled job can be delayed. Avoid manual dispatch while testing automatic delivery.
- **Both workflows repeatedly miss ordinary events despite being enabled.** In the original starter, automatic delivery resumed after disabling and re-enabling Actions for that repository. GitHub did not identify the cause. Only try this as a last resort with authorization. Wait until no jobs are queued or running, save the existing Actions and token policies, then restore those exact settings immediately after disabling Actions. Verify permissions are unchanged and check the next ordinary push and PR merge. Leave organization-wide policy untouched.
