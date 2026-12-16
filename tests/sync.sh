#!/usr/bin/env bash
set -euo pipefail
script="$PWD/scripts/sync-demo.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export GIT_AUTHOR_NAME=Test GIT_AUTHOR_EMAIL=test@example.org
export GIT_COMMITTER_NAME=Test GIT_COMMITTER_EMAIL=test@example.org
git init -q --bare -b main "$tmp/remote"
git init -q -b main "$tmp/client"
cd "$tmp/client"
git remote add origin "$tmp/remote"
commit() { git add .; git commit -qm "$1"; }
echo initial > index.html
commit base
git switch -qc demo
mkdir demo
echo first > demo/index.html
commit first
echo second >> demo/index.html
commit second
git switch -q main
echo update > index.html
commit update
git push -q origin main demo
check() {
  local before
  before=$(git rev-parse origin/demo:demo)
  bash "$script"
  git merge-base --is-ancestor origin/main origin/demo
  [[ "$before" == "$(git rev-parse origin/demo:demo)" ]]
}
reject() {
  local before
  before=$(git rev-parse origin/demo)
  if bash "$script"; then echo "Unexpected sync success"; exit 1; fi
  [[ "$before" == "$(git --git-dir="$tmp/remote" rev-parse demo)" ]]
}
check
check
# Simulate a fresh template with two independent initial commits.
git switch -q --orphan fresh
git restore --source=demo -- .
commit seed
echo customized > demo/extra
commit customize
git push -qf origin HEAD:demo
check
# A forbidden change must be caught even if later reverted.
git switch -q --detach origin/demo
echo wrong >> index.html
commit illegal
git restore --source=HEAD^ -- index.html
commit undo
git push -q origin HEAD:demo
reject
# Simulate a concurrent edit between fetch and push.
git push -qf origin demo
git switch -q demo
echo race > demo/race
commit race
git push -q origin HEAD:race
git switch -q main
cat > .git/hooks/pre-push <<'HOOK'
#!/bin/sh
git --git-dir="$2" update-ref refs/heads/demo refs/heads/race
HOOK
chmod +x .git/hooks/pre-push
if bash "$script"; then echo "Overwrote concurrent edit"; exit 1; fi
[[ $(git --git-dir="$tmp/remote" rev-parse demo) == $(git rev-parse origin/race) ]]
echo "Sync safety checks passed"
