#!/usr/bin/env bash
# Build every branch except main as a preview in <out>/<branch>/, with a list at <out>/index.html.
# Usage, from the repository root: scripts/build-previews.sh dist/preview
#
# Previews are served from the same site as the live app, so each one is built
# with VITE_PREVIEW=<branch>, which keeps its data apart (see src/lib/preview.ts).
# A branch whose code predates that, or that fails to build, is skipped with a
# warning: a preview never holds up the live site's deploy.
set -euo pipefail

out=${1:?usage: scripts/build-previews.sh <out-dir>}
mkdir -p "$out"
out=$(cd "$out" && pwd)
src=$(mktemp -d)
trap 'rm -rf "$src"' EXIT

warn() { echo "::warning::$*"; }
built=()

if ! heads=$(git ls-remote --heads origin); then
  warn "Couldn't list branches, so this deploy has no previews."
  heads=''
fi

while read -r _ ref; do
  [ -n "${ref:-}" ] || continue
  branch=${ref#refs/heads/}
  [ "$branch" = main ] && continue
  dir=$(printf '%s' "$branch" | sed 's#[^A-Za-z0-9._/-]#-#g')
  echo "::group::Preview of $branch"
  find "$src" -mindepth 1 -delete
  if ! git fetch --quiet --depth 1 origin "$ref" || ! git archive FETCH_HEAD | tar -x -C "$src"; then
    warn "Skipped the preview of $branch: couldn't fetch it."
  elif ! grep -rqs VITE_PREVIEW "$src/src"; then
    warn "Skipped the preview of $branch: its code doesn't keep preview data apart yet. Merge main into it."
  elif ! (cd "$src" && npm ci --no-audit --no-fund && VITE_PREVIEW=$branch npm run build); then
    warn "Skipped the preview of $branch: its build failed."
  else
    mkdir -p "$out/$dir"
    cp -R "$src/dist/." "$out/$dir/"
    built+=("$dir")
  fi
  echo "::endgroup::"
done <<< "$heads"

# $dir values hold only [A-Za-z0-9._/-], so they're safe in HTML and URLs as they are.
{
  echo '<!doctype html>'
  echo '<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
  echo '<title>Branch previews · Clearhead</title>'
  echo '<style>body{font:16px/1.6 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem}code{overflow-wrap:anywhere}</style>'
  echo '<h1>Branch previews</h1>'
  if [ ${#built[@]} -eq 0 ]; then
    echo '<p>No previews right now.</p>'
  else
    echo '<ul>'
    for d in "${built[@]}"; do echo "<li><a href=\"./$d/\"><code>$d</code></a></li>"; done
    echo '</ul>'
  fi
  echo '<p>Each preview keeps its data separate from the live app. <a href="../">Open the live app</a></p>'
} > "$out/index.html"

echo "Built ${#built[@]} preview(s)."
