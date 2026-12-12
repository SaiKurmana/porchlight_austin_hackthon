#!/usr/bin/env bash
# Run from the extracted project on a Mac with Git and GitHub CLI installed.
set -euo pipefail
cd "$(dirname "$0")"
export GH_HOST=github.com
command -v git >/dev/null || { echo "Install Git first with xcode-select --install"; exit 1; }
command -v gh >/dev/null || { echo "Install GitHub CLI with brew install gh or visit https://cli.github.com/ and run this script again."; exit 1; }
if git rev-parse --is-inside-work-tree >/dev/null 2>&1 && [ ! -d .git ]; then
  echo "Extract this folder outside an existing Git repository first."
  exit 1
fi
if [ -d .git ] && [ -n "$(git remote)" ]; then
  echo "This project already has a Git remote. Check git remote -v before pushing."
  exit 1
fi
if ! gh auth status --hostname github.com >/dev/null 2>&1; then
  gh auth login --hostname github.com --git-protocol https --web
fi
owner=$(gh api user --jq .login)
uid=$(gh api user --jq .id)
repo="$owner/porchlight-austin"
if [ -z "$owner" ] || [ -z "$uid" ]; then echo "No GitHub account found."; exit 1; fi
if [ ! -d .git ]; then git init -b main; fi
git add -- .gitignore .env.example README.md RESEARCH.md app lib scripts public tests package.json package-lock.json tsconfig.json publish-github.sh
if git ls-files | grep -Ev '^\.env\.example$' | grep -Eq '(^|/)\.env($|\.)|\.(key|pem)$'; then
  echo "A private configuration file is tracked. Remove it from the Git index before publishing."
  exit 1
fi
if git grep --cached -qE 'tvly-[[:alnum:]_-]{16,}' -- .; then
  echo "Possible Tavily secret detected. Remove it before publishing."
  exit 1
fi
git ls-files
printf '\nCreate the PRIVATE GitHub repository %s with these files? Type yes to proceed. ' "$repo"
read -r answer
if [ "$answer" != yes ]; then echo "No GitHub changes made."; exit 0; fi
if ! git diff --cached --quiet; then
  git -c user.name="$owner" -c user.email="$uid+$owner@users.noreply.github.com" commit -m "Add Porchlight Austin housing assistance guide"
fi
gh repo create "$repo" --private --source=. --remote=origin --push
echo "Published at https://github.com/$repo"
