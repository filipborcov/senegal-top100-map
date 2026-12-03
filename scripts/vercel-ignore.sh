#!/usr/bin/env bash
# Exit 0 = skip this Vercel build, 1 = proceed.
# Skip only when the commit changes nothing but data/erased.json
# (list updates should not rebuild the site; GET /api/erased reads GitHub directly).
set -e
prev="${VERCEL_GIT_PREVIOUS_SHA-}"
curr="${VERCEL_GIT_COMMIT_SHA-}"
if [ -n "$prev" ] && [ -n "$curr" ]; then
  files=$(git diff --name-only "$prev" "$curr" 2>/dev/null || true)
else
  files=$(git diff --name-only HEAD^ HEAD 2>/dev/null || true)
fi
if [ -z "$files" ]; then
  exit 1
fi
if echo "$files" | grep -qv '^data/erased.json$'; then
  exit 1
fi
exit 0
