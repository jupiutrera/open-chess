#!/bin/sh
# Deploys the production build to the gh-pages branch (Actions are billing-blocked on this
# account, so publishing runs locally). Usage: npm run build && sh scripts/deploy-pages.sh
set -e
cd "$(dirname "$0")/.."
[ -d dist ] || { echo "no dist: run npm run build first"; exit 1; }
WT=/tmp/oc-pages-deploy
rm -rf "$WT"
mkdir -p "$WT"
cp -r dist/* "$WT"/
cd "$WT"
[ -d .git ] || { git init -q; git checkout -q -b gh-pages; git remote add origin git@github.com:demetre19/open-chess.git 2>/dev/null || true; }
git add -A
git -c user.email=chess@local -c user.name=open-chess commit -qm "deploy $(date +%Y%m%d-%H%M%S)"
git push -qf origin gh-pages
echo "deployed; verify https://demetre19.github.io/open-chess/"
