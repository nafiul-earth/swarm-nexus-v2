#!/bin/bash
set -euo pipefail

# Publish the Next.js app to the gh-pages branch (same pattern as swarm-nexus).
# Usage:
#   npm run deploy
#   # or from Actions: npm run deploy  (GITHUB_TOKEN + GITHUB_REPOSITORY set)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

if [ ! -f "$PROJECT_DIR/package.json" ]; then
  echo "✗ Could not find package.json in $PROJECT_DIR"
  exit 1
fi

cd "$PROJECT_DIR"

echo "→ Building SwarmNexus v2 app (base=/swarm-nexus-v2/)..."
NODE_ENV=production npm run build

if [ ! -d "$PROJECT_DIR/out" ]; then
  echo "✗ Build did not produce out/"
  exit 1
fi

BUNDLE_DIR="$(mktemp -d)/gh-pages-bundle"
mkdir -p "$BUNDLE_DIR"

echo "→ Preparing deployment bundle..."
touch "$BUNDLE_DIR/.nojekyll"
cp -R "$PROJECT_DIR/out/." "$BUNDLE_DIR/"
# GitHub Pages fallback: unknown routes serve the app shell.
if [ -f "$BUNDLE_DIR/index.html" ]; then
  cp "$BUNDLE_DIR/index.html" "$BUNDLE_DIR/404.html"
fi

if [ -n "${GITHUB_ACTIONS:-}" ]; then
  git config --global user.name "github-actions[bot]"
  git config --global user.email "41898282+github-actions[bot]@users.noreply.github.com"
fi

echo "→ Publishing to gh-pages..."
REPO_ARGS=()
if [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  REPO_ARGS+=(--repo "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git")
fi

npx gh-pages -d "$BUNDLE_DIR" --dotfiles --branch gh-pages \
  --message "Deploy SwarmNexus v2 app $(date -u '+%Y-%m-%d %H:%M UTC')" \
  "${REPO_ARGS[@]+"${REPO_ARGS[@]}"}"

rm -rf "$(dirname "$BUNDLE_DIR")"

echo "✓ Deployed the app."
echo "  https://nafiul-earth.github.io/swarm-nexus-v2/"
