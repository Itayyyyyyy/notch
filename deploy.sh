#!/bin/zsh
# Push the committed site to GitHub and deploy it to getnotch.pages.dev (site files only).
set -euo pipefail
cd "${0:A:h}"
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
git ls-files | grep -vE '^(README.md|\.gitignore|release.sh|deploy.sh)$' | rsync -a --files-from=- . "$D/"
(cd "$D" && CI=true npx --yes wrangler@3 pages deploy . --project-name getnotch --branch main --commit-dirty=true)
