#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

if [ ! -d dist ]; then
  echo "dist/ not found; run npm run build first." >&2
  exit 1
fi

ASTRO_SHA="$(git rev-parse --short HEAD)"
WT_DIR="$(mktemp -d)"
trap 'git worktree remove --force "$WT_DIR" 2>/dev/null || rm -rf "$WT_DIR"' EXIT

git worktree add "$WT_DIR" main

# Clean existing files in main worktree (except .git) and copy fresh Astro dist
find "$WT_DIR" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
cp -R dist/. "$WT_DIR/"

cat > "$WT_DIR/README.md" << EOF
# liangjing.me

Static production output compiled with **Astro 5** from the [\`astro\`](https://github.com/Jing-Liang/liangjing.me/tree/astro) source branch (commit \`${ASTRO_SHA}\`).

To edit content or layouts, checkout the \`astro\` branch and run \`npm run deploy\`.
EOF

cd "$WT_DIR"
git add -A
if git diff --cached --quiet; then
  echo "No changes to deploy to main."
else
  git commit -m "Deploy Astro 5 build (${ASTRO_SHA})"
  git push origin main
fi
