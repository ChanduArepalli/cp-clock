#!/usr/bin/env bash
# One-time setup before the first push to GitHub.
#   ./scripts/setup-github.sh your-github-username/cp-clock
# 1. Copies the workflows from github/workflows into .github/workflows
# 2. Points the website's download links at your repository
# 3. Creates the git repo and first commit (does NOT push)
set -euo pipefail
cd "$(dirname "$0")/.."

REPO="${1:-}"
if [[ ! "$REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "Usage: $0 <github-user>/<repo-name>   e.g. $0 chandu/cp-clock" >&2
  exit 1
fi

mkdir -p .github/workflows
cp github/workflows/*.yml .github/workflows/
echo "✓ workflows copied to .github/workflows"

sed -i.bak "s#^export const REPO = .*#export const REPO = '$REPO';#" site/config.js && rm -f site/config.js.bak
sed -i.bak "s#your-github-username/cp-clock#$REPO#g" README.md && rm -f README.md.bak
echo "✓ website and README now point to github.com/$REPO"

[ -d .git ] || git init -q
if ! git rev-parse -q --verify HEAD >/dev/null; then
  git symbolic-ref HEAD refs/heads/main     # first commit goes on "main"
  git add -A
  git commit -qm "CP Clock: first release"
  echo "✓ first commit created on branch main"
else
  echo "• repo already has commits; nothing committed"
fi

cat <<NEXT

Next steps:
  1. Create an empty repo at https://github.com/new named ${REPO#*/}
  2. git remote add origin https://github.com/$REPO.git
     git push -u origin main
  3. Website: app.netlify.com -> Add new site -> Import from GitHub -> pick ${REPO#*/} -> Deploy
     (netlify.toml already has the settings; every push to main updates the site)
     Then Domain management -> add cp-clock.chanduarepalli.com, and at your DNS add:
       CNAME  cp-clock  ->  <your-site-name>.netlify.app   (README has the details)
  4. Release:   git tag v0.1.0 && git push origin v0.1.0
     When the build finishes, open Releases, check the draft and press Publish.
NEXT
