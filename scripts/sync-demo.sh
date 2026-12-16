#!/usr/bin/env bash
# Default to syncing demo against the published main. Direct publishes opt in.
set -euo pipefail
fail() { echo "$*" >&2; exit 1; }
if (( $# > 1 )) || [[ $# == 1 && $1 != --publish-main ]]; then
  fail "Usage: bash scripts/sync-demo.sh [--publish-main]"
fi

git fetch --no-tags origin +refs/heads/main:refs/remotes/origin/main +refs/heads/demo:refs/remotes/origin/demo
published=$(git rev-parse origin/main)
main=$published
old=$(git rev-parse origin/demo)
if [[ ${1:-} == --publish-main ]]; then
  main=$(git rev-parse HEAD)
  git merge-base --is-ancestor "$published" "$main" || fail "Update your branch from origin/main before publishing"
fi
[[ $(git cat-file -t "$old:demo") == tree ]] || fail "Missing demo directory"
if git cat-file -e "$main:demo" 2>/dev/null; then fail "main must leave demo/ free"; fi

only_demo() {
  git diff --quiet "$1" "$2" -- . ':(exclude)demo/**' || fail "Changes outside demo/ at $2"
}

if base=$(git merge-base "$published" "$old"); then
  start=$base
else
  # GitHub's “Include all branches” template creates independent root commits.
  base=$(git rev-list --max-parents=0 "$published")
  start=$(git rev-list --max-parents=0 "$old")
  only_demo "$base" "$start"
fi
[[ -z $(git rev-list --merges "$start..$old") ]] || fail "Inspect merge commits manually"
while read -r commit; do
  only_demo "$commit^" "$commit"
done < <(git rev-list "$start..$old")
if [[ "$main" == "$start" ]]; then echo "Already current"; exit 0; fi

work=$(mktemp -d)
trap 'git worktree remove --force "$work" >/dev/null 2>&1 || true' EXIT
git worktree add --quiet --detach "$work" "$old"
if [[ "$base" != "$start" ]]; then
  seed=$(git commit-tree "$start^{tree}" -p "$base" -m "Attach template demo to initial main")
  git -C "$work" -c rebase.updateRefs=false rebase --onto "$seed" "$start"
fi
git -C "$work" -c rebase.updateRefs=false rebase --onto "$main" "$base"
new=$(git -C "$work" rev-parse HEAD)
git merge-base --is-ancestor "$main" "$new"
only_demo "$main" "$new"
[[ $(git rev-parse "$old:demo") == $(git rev-parse "$new:demo") ]] || fail "Demo content changed"

if [[ "$main" != "$published" ]]; then
  # Only demo may be rewritten. If either ref races, publish neither.
  git push --atomic --force-with-lease="refs/heads/demo:$old" origin \
    "$main:refs/heads/main" "$new:refs/heads/demo"
else
  git push --force-with-lease="refs/heads/demo:$old" origin "$new:refs/heads/demo"
fi
